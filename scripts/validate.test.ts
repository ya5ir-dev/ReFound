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

test("new research fields", () => {
  const base = {
    name: "Test Co", industry: "Fintech", what_it_did: "x", why_it_failed: "y", opportunity: "z",
    reasons: ["fraud"], sources: ["https://example.com"],
  };
  const v = validateStartup({ ...base, successors: "Instacart: no warehouses, gig shoppers\nOcado: robots", founders: "A, B", verified: true });
  assert.ok(v.ok);
  assert.deepEqual(v.value.successors, ["Instacart: no warehouses, gig shoppers", "Ocado: robots"]);
  assert.deepEqual(v.value.founders, ["A", "B"]);
  assert.equal(v.value.verified, true);
  // A form can only send strings, so it can never mark a record verified.
  const f = validateStartup({ ...base, verified: "true" });
  assert.ok(f.ok && f.value.verified === false && f.value.why_now === null);
  assert.ok(!validateStartup({ ...base, founders: Array(11).fill(0).map((_, i) => `F${i}`) }).ok);
});

test("wikitext helpers", async () => {
  const { infobox, names, years } = await import("./wiki");
  const text = `{{Infobox company
| name = Quibi
| founded = {{start date|2018|8}}<ref>x</ref>
| defunct = December 1, 2020
| founders = {{ubl|[[Jeffrey Katzenberg]]|[[Meg Whitman]]}}
| website = {{URL|quibi.com}}
}}
'''Quibi''' was...`;
  const b = infobox(text);
  assert.deepEqual(years(b.founded), [2018]);
  assert.deepEqual(years(b.defunct), [2020]);
  assert.deepEqual(names(b.founders), ["Jeffrey Katzenberg", "Meg Whitman"]);
  assert.deepEqual(names("* [[A Person]]\n* B Person and C Person"), ["A Person", "B Person", "C Person"]);
  assert.deepEqual(infobox("no box here"), {});
});
