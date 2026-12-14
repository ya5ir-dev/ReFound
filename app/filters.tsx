import Link from "next/link";
import { INDUSTRIES, REASONS, REASON_KEYS, isReason } from "@/lib/reasons";

const DECADES = [1990, 2000, 2010, 2020];
const one = (v: string | string[] | undefined) => (typeof v === "string" ? v.trim() : "");

export type Filters = { q: string; industry: string; reason: string; decade?: number };

/** Whitelists search params so only known values reach the query. */
export function parseFilters(sp: Record<string, string | string[] | undefined>): Filters {
  const industry = one(sp.industry);
  const reason = one(sp.reason);
  const decade = Number(one(sp.decade));
  return {
    q: one(sp.q).slice(0, 100),
    industry: (INDUSTRIES as readonly string[]).includes(industry) ? industry : "",
    reason: isReason(reason) ? reason : "",
    decade: DECADES.includes(decade) ? decade : undefined,
  };
}

export function FilterForm({ f, action }: { f: Filters; action: string }) {
  const select = "rounded-md border border-stone-300 bg-white px-2 py-2 text-sm";
  const filtered = f.q || f.industry || f.reason || f.decade;
  return (
    <form action={action} className="mb-6 flex flex-wrap gap-2" role="search">
      <input
        name="q"
        defaultValue={f.q}
        placeholder="Search e.g. delivery, scooters, social…"
        aria-label="Search"
        className="min-w-60 flex-1 rounded-md border border-stone-300 bg-white px-3 py-2 text-sm"
      />
      <select name="industry" defaultValue={f.industry} aria-label="Industry" className={select}>
        <option value="">All industries</option>
        {INDUSTRIES.map((i) => (
          <option key={i}>{i}</option>
        ))}
      </select>
      <select name="reason" defaultValue={f.reason} aria-label="Failure reason" className={select}>
        <option value="">All failure reasons</option>
        {REASON_KEYS.map((r) => (
          <option key={r} value={r}>
            {REASONS[r]}
          </option>
        ))}
      </select>
      <select name="decade" defaultValue={f.decade ?? ""} aria-label="Shut down in" className={select}>
        <option value="">Any decade</option>
        {DECADES.map((d) => (
          <option key={d} value={d}>
            Died in the {d}s
          </option>
        ))}
      </select>
      <button className="rounded-md bg-stone-900 px-4 py-2 text-sm text-white hover:bg-stone-700">Filter</button>
      {filtered && (
        <Link href={action} className="self-center px-2 text-sm text-stone-600 underline">
          Clear
        </Link>
      )}
    </form>
  );
}
