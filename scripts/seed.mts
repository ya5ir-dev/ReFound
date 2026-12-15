// Usage: npm run seed   (applies db/schema.sql, then upserts data/startups.json as approved)
import { readFileSync } from "node:fs";
import { pool, upsertApproved } from "../lib/db";
import { validateStartup } from "../lib/validate";

const data = JSON.parse(readFileSync("data/startups.json", "utf8")) as Record<string, unknown>[];
const clean = data.map((raw, i) => {
  const v = validateStartup(raw);
  if (!v.ok) throw new Error(`Record ${i} (${raw.name}): ${v.errors.join("; ")}`);
  return v.value;
});

await pool.query(readFileSync("db/schema.sql", "utf8"));
for (const s of clean) await upsertApproved(s);
console.log(`Seeded ${clean.length} startups`);
await pool.end();
