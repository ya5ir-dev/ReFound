import type { Metadata } from "next";
import Link from "next/link";
import { listStartups } from "@/lib/db";
import { FilterForm, parseFilters } from "../filters";
import { ReasonChip, years } from "../ui";

export const metadata: Metadata = {
  title: "Startup ideas from failed startups — Startup Graveyard",
  description: "Opportunities left behind by startups that failed, filterable by industry and failure reason.",
};

export default async function Ideas({ searchParams }: PageProps<"/ideas">) {
  const f = parseFilters(await searchParams);
  const startups = await listStartups(f);

  return (
    <>
      <section className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">💡 Ideas left behind</h1>
        <p className="mt-2 max-w-2xl text-stone-600">
          Each failed startup left a gap. Here is what a founder could try today, and the mistake to avoid.
        </p>
      </section>

      <FilterForm f={f} action="/ideas" />
      <p className="mb-4 text-sm text-stone-500">{startups.length} ideas</p>

      <ul className="grid gap-4 md:grid-cols-2">
        {startups.map((s) => (
          <li key={s.id} className="flex flex-col rounded-lg border border-amber-200 bg-amber-50 p-4">
            <p className="flex-1 text-stone-800">{s.opportunity}</p>
            {s.why_now && <p className="mt-2 text-sm text-stone-600"><span className="font-medium">Why now:</span> {s.why_now}</p>}
            <p className="mt-3 text-xs text-stone-500">
              Left behind by{" "}
              <Link href={`/startup/${s.slug}`} className="font-medium text-stone-700 underline">
                {s.name}
              </Link>{" "}
              ({years(s.founded_year, s.shutdown_year)} · {s.industry})
            </p>
            <div className="mt-2 flex flex-wrap gap-1">
              {s.reasons.map((r) => (
                <ReasonChip key={r} r={r} />
              ))}
            </div>
          </li>
        ))}
      </ul>
      {startups.length === 0 && <p className="text-stone-600">No ideas match. Try fewer filters.</p>}
    </>
  );
}
