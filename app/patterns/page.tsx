import Link from "next/link";
import { connection } from "next/server";
import { industryCounts, reasonCounts } from "@/lib/db";
import { REASONS, isReason } from "@/lib/reasons";

export const metadata = { title: "Failure patterns | Startup Graveyard" };

function Bars({ title, rows, href, label }: { title: string; rows: { key: string; n: number }[]; href: (k: string) => string; label: (k: string) => string }) {
  const max = Math.max(1, ...rows.map((r) => r.n));
  return (
    <section>
      <h2 className="mb-3 text-xl font-semibold">{title}</h2>
      <ul className="space-y-2">
        {rows.map((r) => (
          <li key={r.key}>
            <Link href={href(r.key)} className="group grid grid-cols-[11rem_1fr_2.5rem] items-center gap-3 text-sm">
              <span className="truncate group-hover:underline">{label(r.key)}</span>
              <span className="h-4 rounded bg-stone-200">
                <span className="block h-4 rounded bg-red-400 group-hover:bg-red-500" style={{ width: `${(r.n / max) * 100}%` }} />
              </span>
              <span className="text-right tabular-nums text-stone-600">{r.n}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default async function Patterns() {
  await connection(); // render per request, not at build time
  const [reasons, industries] = await Promise.all([reasonCounts(), industryCounts()]);
  return (
    <>
      <h1 className="text-3xl font-bold">Failure patterns</h1>
      <p className="mt-2 mb-8 max-w-2xl text-stone-600">
        Most startups die of more than one cause. Click a bar to see every startup behind it — a crowded bar is a warning, a
        sparse one might be an opening.
      </p>
      <div className="grid gap-10 md:grid-cols-2">
        <Bars title="Why they failed" rows={reasons} href={(k) => `/?reason=${k}`} label={(k) => (isReason(k) ? REASONS[k] : k)} />
        <Bars title="By industry" rows={industries} href={(k) => `/?industry=${encodeURIComponent(k)}`} label={(k) => k} />
      </div>
    </>
  );
}
