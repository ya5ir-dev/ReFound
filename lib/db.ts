import { Pool } from "pg";
import type { StartupInput } from "./validate";

export type Startup = StartupInput & { id: number; status: "approved" | "pending" | "rejected"; submitter_email: string | null; created_at: Date };

// Reuse one pool across hot reloads / warm serverless invocations.
const g = globalThis as unknown as { pgPool?: Pool };
export const pool = (g.pgPool ??= new Pool({ connectionString: process.env.DATABASE_URL, max: 5 }));

// pg returns bigint as string; funding fits safely in a JS number.
const row = (r: Record<string, unknown>) => ({ ...r, funding_usd: r.funding_usd === null ? null : Number(r.funding_usd) }) as Startup;

export async function listStartups(f: { q?: string; industry?: string; reason?: string; decade?: number }) {
  const where = ["status = 'approved'"];
  const args: unknown[] = [];
  if (f.q) {
    args.push(`%${f.q}%`);
    where.push(`(name ILIKE $${args.length} OR what_it_did ILIKE $${args.length} OR why_it_failed ILIKE $${args.length} OR opportunity ILIKE $${args.length} OR why_now ILIKE $${args.length} OR array_to_string(founders || investors || successors, ' ') ILIKE $${args.length})`);
  }
  if (f.industry) {
    args.push(f.industry);
    where.push(`industry = $${args.length}`);
  }
  if (f.reason) {
    args.push(f.reason);
    where.push(`$${args.length} = ANY(reasons)`);
  }
  if (f.decade) {
    args.push(f.decade);
    where.push(`shutdown_year >= $${args.length} AND shutdown_year < $${args.length} + 10`);
  }
  const { rows } = await pool.query(`SELECT * FROM startups WHERE ${where.join(" AND ")} ORDER BY shutdown_year DESC NULLS LAST, name`, args);
  return rows.map(row);
}

export async function getStartup(slug: string) {
  const { rows } = await pool.query("SELECT * FROM startups WHERE slug = $1 AND status = 'approved'", [slug]);
  return rows[0] ? row(rows[0]) : null;
}

export async function reasonCounts() {
  const { rows } = await pool.query<{ key: string; n: number }>(
    "SELECT unnest(reasons) AS key, count(*)::int AS n FROM startups WHERE status = 'approved' GROUP BY 1 ORDER BY 2 DESC",
  );
  return rows;
}

export async function industryCounts() {
  const { rows } = await pool.query<{ key: string; n: number }>(
    "SELECT industry AS key, count(*)::int AS n FROM startups WHERE status = 'approved' GROUP BY 1 ORDER BY 2 DESC",
  );
  return rows;
}

const COLS = ["slug", "name", "founded_year", "shutdown_year", "country", "industry", "funding_usd", "what_it_did", "why_it_failed", "reasons", "opportunity", "sources", "why_now", "successors", "founders", "investors", "verified"] as const;
const vals = (s: StartupInput) => COLS.map((c) => s[c]);
const ph = COLS.map((_, i) => `$${i + 1}`).join(", ");

/** Inserts a visitor submission as pending. Slug clash gets a numeric suffix. */
export async function insertPending(s: StartupInput, email: string | null) {
  for (let i = 0; i < 20; i++) {
    const slug = i ? `${s.slug}-${i + 1}` : s.slug;
    const { rowCount } = await pool.query(
      `INSERT INTO startups (${COLS.join(", ")}, status, submitter_email) VALUES (${ph}, 'pending', $${COLS.length + 1}) ON CONFLICT (slug) DO NOTHING`,
      [...vals({ ...s, slug }), email],
    );
    if (rowCount) return slug;
  }
  throw new Error("Could not find a free slug");
}

/** Seed: insert or overwrite by slug, always approved. */
export async function upsertApproved(s: StartupInput) {
  const set = COLS.filter((c) => c !== "slug").map((c) => `${c} = EXCLUDED.${c}`).join(", ");
  await pool.query(`INSERT INTO startups (${COLS.join(", ")}, status) VALUES (${ph}, 'approved') ON CONFLICT (slug) DO UPDATE SET ${set}, status = 'approved'`, vals(s));
}

export async function listPending() {
  const { rows } = await pool.query("SELECT * FROM startups WHERE status = 'pending' ORDER BY created_at");
  return rows.map(row);
}

export async function getById(id: number) {
  const { rows } = await pool.query("SELECT * FROM startups WHERE id = $1", [id]);
  return rows[0] ? row(rows[0]) : null;
}

export async function setStatus(id: number, status: "approved" | "rejected") {
  await pool.query("UPDATE startups SET status = $2 WHERE id = $1", [id, status]);
}

/** Admin edit. Keeps the existing slug so links don't break, and the verified mark, which only the seed sets. */
export async function updateStartup(id: number, s: StartupInput) {
  const cols = COLS.filter((c) => c !== "slug" && c !== "verified");
  await pool.query(`UPDATE startups SET ${cols.map((c, i) => `${c} = $${i + 2}`).join(", ")} WHERE id = $1`, [id, ...cols.map((c) => s[c])]);
}

/** Startups most like this one: same industry counts 2, each shared failure reason counts 1. */
export async function relatedStartups(s: Startup, limit = 4) {
  const { rows } = await pool.query(
    `SELECT *, (CASE WHEN industry = $2 THEN 2 ELSE 0 END)
              + cardinality(ARRAY(SELECT unnest(reasons) INTERSECT SELECT unnest($3::text[]))) AS score
     FROM startups WHERE status = 'approved' AND id <> $1
     ORDER BY score DESC, shutdown_year DESC NULLS LAST, name LIMIT $4`,
    [s.id, s.industry, s.reasons, limit],
  );
  return rows.filter((r) => r.score > 0).map(row);
}

export const LOCKOUT = { maxFailures: 5, minutes: 15 };

/** True when this IP has used up its failed logins for the current window. */
export async function isLockedOut(ip: string) {
  const { rows } = await pool.query<{ n: number }>(
    "SELECT count(*)::int AS n FROM login_failures WHERE ip = $1 AND at > now() - make_interval(mins => $2)",
    [ip, LOCKOUT.minutes],
  );
  return rows[0].n >= LOCKOUT.maxFailures;
}

export async function recordLoginFailure(ip: string) {
  await pool.query("DELETE FROM login_failures WHERE at < now() - make_interval(mins => $1)", [LOCKOUT.minutes]);
  await pool.query("INSERT INTO login_failures (ip) VALUES ($1)", [ip]);
}

export async function clearLoginFailures(ip: string) {
  await pool.query("DELETE FROM login_failures WHERE ip = $1", [ip]);
}
