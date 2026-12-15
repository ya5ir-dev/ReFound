// Usage: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { validateStartup } from "../lib/validate";

const data = JSON.parse(readFileSync("data/startups.json", "utf8")) as Record<string, unknown>[];

test("seed data: every record valid, unique slugs, 150+", () => {
  const slugs = new Set<string>();
  for (const raw of data) {
    const v = validateStartup(raw);
    assert.ok(v.ok, `${raw.name}: ${!v.ok && v.errors.join("; ")}`);
    assert.ok(!slugs.has(v.value.slug), `duplicate slug ${v.value.slug}`);
    slugs.add(v.value.slug);
  }
  assert.ok(data.length >= 150, `only ${data.length} records`);
});

test("validator rejects bad input", () => {
  const good = {
    name: "Test Co", industry: "Fintech", what_it_did: "x", why_it_failed: "y", opportunity: "z",
    reasons: ["fraud"], sources: ["https://example.com"], founded_year: 2010, shutdown_year: 2012,
  };
  assert.ok(validateStartup(good).ok);
  assert.ok(!validateStartup({ ...good, reasons: ["made-up"] }).ok);
  assert.ok(!validateStartup({ ...good, sources: ["javascript:alert(1)"] }).ok);
  assert.ok(!validateStartup({ ...good, shutdown_year: 2005 }).ok);
  assert.ok(!validateStartup({ ...good, industry: "Nope" }).ok);
  assert.ok(!validateStartup({ ...good, name: "" }).ok);
});
