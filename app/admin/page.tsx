import Link from "next/link";
import { isAdmin } from "@/lib/auth";
import { listPending } from "@/lib/db";
import { ReasonChip, years } from "../ui";
import { logout, review } from "./actions";
import { LoginForm } from "./login-form";

export const metadata = { title: "Moderation | Startup Graveyard", robots: { index: false } };

export default async function AdminPage() {
  if (!(await isAdmin())) return <LoginForm />;
  const pending = await listPending();

  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Review queue ({pending.length})</h1>
        <form action={logout}>
          <button className="text-sm text-stone-600 underline">Log out</button>
        </form>
      </div>
      {pending.length === 0 && <p className="mt-6 text-stone-600">Nothing waiting. 🎉</p>}
      <ul className="mt-6 space-y-4">
        {pending.map((s) => (
          <li key={s.id} className="rounded-lg border border-stone-200 bg-white p-5">
            <h2 className="text-lg font-semibold">{s.name}</h2>
            <p className="text-xs text-stone-500">
              {years(s.founded_year, s.shutdown_year)} · {s.industry} · {s.country ?? "?"} · submitted{" "}
              {s.created_at.toISOString().slice(0, 10)}
              {s.submitter_email && ` by ${s.submitter_email}`}
            </p>
            <p className="mt-2 text-sm">{s.what_it_did}</p>
            <div className="mt-2 flex flex-wrap gap-1">
              {s.reasons.map((r) => (
                <ReasonChip key={r} r={r} />
              ))}
            </div>
            <p className="mt-3 whitespace-pre-line text-sm text-stone-700">{s.why_it_failed}</p>
            <p className="mt-2 whitespace-pre-line text-sm text-emerald-800">💡 {s.opportunity}</p>
            <ul className="mt-2 text-xs">
              {s.sources.map((u) => (
                <li key={u}>
                  <a href={u} target="_blank" rel="noopener noreferrer nofollow" className="break-all text-blue-700 underline">
                    {u}
                  </a>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex gap-2">
              <form action={review}>
                <input type="hidden" name="id" value={s.id} />
                <button name="decision" value="approved" className="rounded-md bg-emerald-700 px-3 py-1.5 text-sm text-white">
                  Approve
                </button>
              </form>
              <form action={review}>
                <input type="hidden" name="id" value={s.id} />
                <button name="decision" value="rejected" className="rounded-md bg-red-700 px-3 py-1.5 text-sm text-white">
                  Reject
                </button>
              </form>
              <Link href={`/admin/edit/${s.id}`} className="rounded-md border border-stone-300 px-3 py-1.5 text-sm">
                Edit
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
