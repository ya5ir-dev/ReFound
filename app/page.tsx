import Link from "next/link";
import { listStartups } from "@/lib/db";
import { FilterForm, parseFilters } from "./filters";
import { ReasonChip, money, years } from "./ui";

export default async function Home({ searchParams }: PageProps<"/">) {
  const f = parseFilters(await searchParams);
  const startups = await listStartups(f);

  return (
    <>
      <section className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Learn from startups that didn&apos;t make it</h1>
        <p className="mt-2 max-w-2xl text-stone-600">
          Looking for a startup idea? Start with the graveyard. Every entry explains why it failed and the opportunity it left
          behind — maybe the timing is finally right, or the mistake is avoidable.
        </p>
      </section>

      <FilterForm f={f} action="/" />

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
