// Usage: npm run factcheck
// Checks each startup's founding/shutdown years against its English Wikipedia infobox.
// Sets `verified` (never clears a manual mark unless Wikipedia disagrees), fills empty `founders` from the infobox, adds the Wikipedia URL to sources,
// and writes mismatches to data/factcheck-report.json for a human to review.
import { readFileSync, writeFileSync } from "node:fs";
import { infobox, names, years } from "./wiki";

type Rec = Record<string, unknown> & { name: string; sources: string[]; founders?: string[] };
const FILE = "data/startups.json";
const data = JSON.parse(readFileSync(FILE, "utf8")) as Rec[];

const API = "https://en.wikipedia.org/w/api.php";
const UA = "StartupGraveyard-factcheck/1.0 (open-source research script)";

/** Fetches lead-section wikitext for up to 50 titles; returns a map from each asked title to its text. */
async function lead(titles: string[]) {
  const url = `${API}?action=query&format=json&formatversion=2&redirects=1&prop=revisions&rvprop=content&rvslots=main&rvsection=0&titles=${encodeURIComponent(titles.join("|"))}`;
  let res = await fetch(url, { headers: { "User-Agent": UA } });
  // Wikipedia rate-limits bursts with 429: wait and retry a few times, longer each time.
  for (let wait = 5; res.status === 429 && wait <= 40; wait *= 2) {
    await new Promise((r) => setTimeout(r, (Number(res.headers.get("retry-after")) || wait) * 1000));
    res = await fetch(url, { headers: { "User-Agent": UA } });
  }
  if (!res.ok) throw new Error(`Wikipedia ${res.status}`);
  const j = await res.json();
  const alias = new Map<string, string>();
  for (const x of [...(j.query.normalized ?? []), ...(j.query.redirects ?? [])]) alias.set(x.from, x.to);
  const text = new Map<string, string>();
  for (const p of j.query.pages ?? []) if (p.revisions) text.set(p.title, p.revisions[0].slots.main.content);
  const out = new Map<string, { title: string; text: string }>();
  for (const t of titles) {
    let r = t;
    for (let i = 0; i < 3 && alias.has(r); i++) r = alias.get(r)!;
    if (text.has(r)) out.set(t, { title: r, text: text.get(r)! });
  }
  return out;
}

const wikiTitle = (r: Rec) => {
  const u = r.sources.find((s) => /en\.wikipedia\.org\/wiki\//.test(s));
  return u ? decodeURIComponent(u.split("/wiki/")[1].split("#")[0]).replace(/_/g, " ") : null;
};
const candidates = (r: Rec) => {
  const base = r.name.replace(/\s*\(.*\)\s*/, "").trim();
  return [...new Set([wikiTitle(r), r.name, base, `${base} (company)`].filter(Boolean) as string[])];
};

const pages = new Map<string, { title: string; text: string }>();
const all = [...new Set(data.flatMap(candidates))];
for (let i = 0; i < all.length; i += 50) {
  for (const [k, v] of await lead(all.slice(i, i + 50))) pages.set(k, v);
  await new Promise((r) => setTimeout(r, 300)); // be polite to the API
}

const report: { name: string; page: string; problem: string }[] = [];
let verified = 0, foundersFilled = 0, linked = 0;
for (const r of data) {
  r.verified ??= false; // keep marks from manual checks against non-Wikipedia sources
  const fy = r.founded_year as number | null, sy = r.shutdown_year as number | null;
  for (const c of candidates(r)) {
    const p = pages.get(c);
    if (!p) continue;
    const box = infobox(p.text);
    const founded = years(box.founded ?? box.foundation ?? box.formation ?? "");
    const ended = years([box.defunct, box.dissolved, box.fate, box.ceased_operations].join(" "));
    const isSource = c === wikiTitle(r);
    // A page found only by name must confirm the founding year, or it may be a different subject.
    if (!isSource && !(fy && founded.includes(fy))) continue;
    const url = `https://en.wikipedia.org/wiki/${encodeURIComponent(p.title.replace(/ /g, "_"))}`;
    const problems = [];
    if (fy && founded.length && !founded.includes(fy)) problems.push(`founded ${fy}, Wikipedia says ${founded.join("/")}`);
    if (sy && ended.length && !ended.includes(sy)) problems.push(`shut down ${sy}, Wikipedia says ${ended.join("/")}`);
    if (problems.length) {
      report.push({ name: r.name, page: url, problem: problems.join("; ") });
      r.verified = false;
    }
    else if (fy && founded.includes(fy) && (!sy || ended.includes(sy))) {
      r.verified = true;
      verified++;
    }
    const f = names(box.founders ?? box.founder ?? "");
    if (!r.founders?.length && f.length) {
      r.founders = f;
      foundersFilled++;
    }
    if (!r.sources.some((s) => s.includes("en.wikipedia.org/wiki/")) && r.sources.length < 10) {
      r.sources.push(url);
      linked++;
    }
    break;
  }
}

writeFileSync(FILE, JSON.stringify(data, null, 1));
writeFileSync("data/factcheck-report.json", JSON.stringify(report, null, 1));
console.log(`${verified}/${data.length} verified, ${foundersFilled} founders filled, ${linked} Wikipedia links added, ${report.length} mismatches`);
