import { INDUSTRIES, isReason, type Reason } from "./reasons";

export type StartupInput = {
  slug: string;
  name: string;
  founded_year: number | null;
  shutdown_year: number | null;
  country: string | null;
  industry: string;
  funding_usd: number | null;
  what_it_did: string;
  why_it_failed: string;
  reasons: Reason[];
  opportunity: string;
  sources: string[];
  why_now: string | null;
  successors: string[];
  founders: string[];
  investors: string[];
  verified: boolean;
};

export const slugify = (s: string) =>
  s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);

// Drops Next's internal $ACTION_ fields and the honeypot.
export const formToRaw = (fd: FormData): Record<string, unknown> => ({
  ...Object.fromEntries([...fd].filter(([k, v]) => !k.startsWith("$") && k !== "website" && typeof v === "string")),
  reasons: fd.getAll("reasons"),
});

const isUrl =(s: string) => {
  try {
    const u = new URL(s);
    return u.protocol === "https:" || u.protocol === "http:";
  } catch {
    return false;
  }
};

const thisYear = new Date().getFullYear();
const year = (v: unknown) => {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isInteger(n) ? n : NaN;
};

/** Validates raw input (seed JSON or form). Returns the clean record or a list of errors. */
export function validateStartup(raw: Record<string, unknown>): { ok: true; value: StartupInput } | { ok: false; errors: string[] } {
  const errors: string[] = [];
  const str = (k: string, max: number, required = true) => {
    const v = typeof raw[k] === "string" ? (raw[k] as string).trim() : "";
    if (required && !v) errors.push(`${k} is required`);
    if (v.length > max) errors.push(`${k} is too long (max ${max})`);
    return v;
  };

  const name = str("name", 100);
  const industry = str("industry", 50);
  if (industry && !(INDUSTRIES as readonly string[]).includes(industry)) errors.push(`unknown industry: ${industry}`);
  const what_it_did = str("what_it_did", 300);
  const why_it_failed = str("why_it_failed", 2000);
  const opportunity = str("opportunity", 1000);
  const country = str("country", 60, false) || null;

  const founded_year = year(raw.founded_year);
  const shutdown_year = year(raw.shutdown_year);
  for (const [k, y] of [["founded_year", founded_year], ["shutdown_year", shutdown_year]] as const) {
    if (y !== null && (Number.isNaN(y) || y < 1950 || y > thisYear)) errors.push(`${k} must be a year between 1950 and ${thisYear}`);
  }
  if (founded_year && shutdown_year && shutdown_year < founded_year) errors.push("shutdown_year is before founded_year");

  let funding_usd: number | null = null;
  if (raw.funding_usd !== null && raw.funding_usd !== undefined && raw.funding_usd !== "") {
    funding_usd = Number(raw.funding_usd);
    if (!Number.isFinite(funding_usd) || funding_usd < 0) errors.push("funding_usd must be a positive number");
  }

  const toList = (v: unknown, sep = /[\n,]/) =>
    (Array.isArray(v) ? v : typeof v === "string" ? v.split(sep) : []).map((x) => String(x).trim()).filter(Boolean);
  const reasons = [...new Set(toList(raw.reasons))];
  if (reasons.length === 0) errors.push("pick at least one failure reason");
  for (const r of reasons) if (!isReason(r)) errors.push(`unknown reason: ${r}`);
  const sources = [...new Set(toList(raw.sources))];
  if (sources.length === 0) errors.push("add at least one source URL");
  if (sources.length > 10) errors.push("at most 10 sources");
  for (const s of sources) if (!isUrl(s) || s.length > 500) errors.push(`not a valid URL: ${s.slice(0, 80)}`);

  const why_now = str("why_now", 1000, false) || null;
  const list = (k: string, maxItems: number, maxLen: number, sep?: RegExp) => {
    const items = [...new Set(toList(raw[k], sep))];
    if (items.length > maxItems) errors.push(`${k}: at most ${maxItems}`);
    for (const x of items) if (x.length > maxLen) errors.push(`${k}: "${x.slice(0, 40)}…" is too long (max ${maxLen})`);
    return items;
  };
  // Successors are one per line ("Name: what they did differently"), so commas inside are kept.
  const successors = list("successors", 5, 300, /\n/);
  const founders = list("founders", 10, 100);
  const investors = list("investors", 10, 100);
  // Only the seed data (a real JSON boolean) can mark a record verified; form values are strings.
  const verified = raw.verified === true;

  const slug = slugify(typeof raw.slug === "string" && raw.slug ? raw.slug : name);
  if (name && !slug) errors.push("name must contain letters or numbers");

  if (errors.length) return { ok: false, errors };
  return {
    ok: true,
    value: { slug, name, founded_year, shutdown_year, country, industry, funding_usd, what_it_did, why_it_failed, reasons: reasons as Reason[], opportunity, sources, why_now, successors, founders, investors, verified },
  };
}
