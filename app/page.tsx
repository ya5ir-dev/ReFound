import Link from "next/link";
import { listStartups } from "@/lib/db";
import { INDUSTRIES, REASONS, REASON_KEYS, isReason } from "@/lib/reasons";
import { ReasonChip, money, years } from "./ui";

const DECADES = [1990, 2000, 2010, 2020];
const one = (v: string | string[] | undefined) => (typeof v === "string" ? v.trim() : "");

export default async function Home({ searchParams }: PageProps<"/">) {
  const sp = await searchParams;
  const q = one(sp.q).slice(0, 100);
  const industry = (INDUSTRIES as readonly string[]).includes(one(sp.industry)) ? one(sp.industry) : "";
  const reason = isReason(one(sp.reason)) ? one(sp.reason) : "";
  const decade = DECADES.includes(Number(one(sp.decade))) ? Number(one(sp.decade)) : undefined;

  const startups = await listStartups({ q, industry, reason, decade });
  const filtered = q || industry || reason || decade;
  const select = "rounded-md border border-stone-300 bg-white px-2 py-2 text-sm";

  return (
    <>
      <section className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Learn from startups that didn&apos;t make it</h1>
        <p className="mt-2 max-w-2xl text-stone-600">
          Looking for a startup idea? Start with the graveyard. Every entry explains why it failed and the opportunity it left
          behind — maybe the timing is finally right, or the mistake is avoidable.
        </p>
      </section>

      <form className="mb-6 flex flex-wrap gap-2" role="search">
        <input
          name="q"
          defaultValue={q}
          placeholder="Search e.g. delivery, scooters, social…"
          aria-label="Search"
          className="min-w-60 flex-1 rounded-md border border-stone-300 bg-white px-3 py-2 text-sm"
        />
        <select name="industry" defaultValue={industry} aria-label="Industry" className={select}>
          <option value="">All industries</option>
          {INDUSTRIES.map((i) => (
            <option key={i}>{i}</option>
          ))}
        </select>
        <select name="reason" defaultValue={reason} aria-label="Failure reason" className={select}>
          <option value="">All failure reasons</option>
          {REASON_KEYS.map((r) => (
            <option key={r} value={r}>
              {REASONS[r]}
            </option>
          ))}
        </select>
        <select name="decade" defaultValue={decade ?? ""} aria-label="Shut down in" className={select}>
          <option value="">Any decade</option>
          {DECADES.map((d) => (
            <option key={d} value={d}>
              Died in the {d}s
            </option>
          ))}
        </select>
        <button className="rounded-md bg-stone-900 px-4 py-2 text-sm text-white hover:bg-stone-700">Filter</button>
        {filtered && (
          <Link href="/" className="self-center px-2 text-sm text-stone-600 underline">
            Clear
          </Link>
        )}
      </form>

      <p className="mb-4 text-sm text-stone-500">{startups.length} startups</p>

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {startups.map((s) => (
          <li key={s.id} className="flex flex-col rounded-lg border border-stone-200 bg-white p-4 shadow-sm hover:shadow-md">
            <Link href={`/startup/${s.slug}`} className="font-semibold hover:underline">
              {s.name}
            </Link>
            <p className="text-xs text-stone-500">
              {years(s.founded_year, s.shutdown_year)} · {s.industry}
              {s.funding_usd !== null && ` · raised ${money(s.funding_usd)}`}
            </p>
            <p className="mt-2 flex-1 text-sm text-stone-700">{s.what_it_did}</p>
            <div className="mt-3 flex flex-wrap gap-1">
              {s.reasons.map((r) => (
                <ReasonChip key={r} r={r} />
              ))}
            </div>
          </li>
        ))}
      </ul>
      {startups.length === 0 && <p className="text-stone-600">No startups match. Try fewer filters.</p>}
    </>
  );
}
