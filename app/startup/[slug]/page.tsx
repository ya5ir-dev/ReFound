import Link from "next/link";
import { notFound } from "next/navigation";
import { getStartup, relatedStartups } from "@/lib/db";
import { ReasonChip, money, years } from "../../ui";

export async function generateMetadata({ params }: PageProps<"/startup/[slug]">) {
  const s = await getStartup((await params).slug);
  return { title: s ? `${s.name} — why it failed | Startup Graveyard` : "Not found" };
}

export default async function StartupPage({ params }: PageProps<"/startup/[slug]">) {
  const s = await getStartup((await params).slug);
  if (!s) notFound();
  const related = await relatedStartups(s);

  const facts = [
    ["Years", years(s.founded_year, s.shutdown_year)],
    ["Industry", s.industry],
    ["Country", s.country],
    ["Raised", money(s.funding_usd)],
    ["Founders", s.founders.join(", ")],
    ["Investors", s.investors.join(", ")],
  ].filter(([, v]) => v);

  return (
    <article className="mx-auto max-w-3xl">
      <Link href="/" className="text-sm text-stone-600 hover:underline">
        ← All startups
      </Link>
      <h1 className="mt-3 text-3xl font-bold">{s.name}</h1>
      {s.verified && (
        <p className="mt-1 text-xs text-emerald-700" title="Founding and shutdown years were checked against the linked Wikipedia article.">
          ✓ Dates checked against source
        </p>
      )}
      <p className="mt-1 text-lg text-stone-700">{s.what_it_did}</p>

      <dl className="mt-4 flex flex-wrap gap-x-8 gap-y-2 text-sm">
        {facts.map(([k, v]) => (
          <div key={k}>
            <dt className="text-stone-500">{k}</dt>
            <dd className="font-medium">{v}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-4 flex flex-wrap gap-1">
        {s.reasons.map((r) => (
          <ReasonChip key={r} r={r} />
        ))}
      </div>

      <h2 className="mt-8 text-xl font-semibold">Why it failed</h2>
      <p className="mt-2 whitespace-pre-line leading-relaxed text-stone-800">{s.why_it_failed}</p>

      <section className="mt-8 rounded-lg border border-emerald-200 bg-emerald-50 p-5">
        <h2 className="text-xl font-semibold text-emerald-900">💡 Opportunity left behind</h2>
        <p className="mt-2 whitespace-pre-line leading-relaxed text-emerald-950">{s.opportunity}</p>
      </section>

      {s.why_now && (
        <>
          <h2 className="mt-8 text-xl font-semibold">Why it might work now</h2>
          <p className="mt-2 whitespace-pre-line leading-relaxed text-stone-800">{s.why_now}</p>
        </>
      )}

      {s.successors.length > 0 && (
        <>
          <h2 className="mt-8 text-xl font-semibold">Who later succeeded</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-stone-800">
            {s.successors.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </>
      )}

      <h2 className="mt-8 text-sm font-semibold uppercase tracking-wide text-stone-500">Sources</h2>
      <ul className="mt-2 list-disc pl-5 text-sm">
        {s.sources.map((u) => (
          <li key={u}>
            <a href={u} target="_blank" rel="noopener noreferrer nofollow" className="break-all text-blue-700 hover:underline">
              {u}
            </a>
          </li>
        ))}
      </ul>

      {related.length > 0 && (
        <section className="mt-10 border-t border-stone-200 pt-6">
          <h2 className="text-xl font-semibold">Startups like this one</h2>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2">
            {related.map((r) => (
              <li key={r.id} className="rounded-lg border border-stone-200 bg-white p-3">
                <Link href={`/startup/${r.slug}`} className="font-medium hover:underline">
                  {r.name}
                </Link>
                <p className="text-xs text-stone-500">
                  {years(r.founded_year, r.shutdown_year)} · {r.industry}
                </p>
                <p className="mt-1 text-sm text-stone-700">{r.what_it_did}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
