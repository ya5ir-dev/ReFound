"use client";

import { useActionState } from "react";
import { INDUSTRIES, REASONS, REASON_KEYS } from "@/lib/reasons";
import type { Startup } from "@/lib/db";

export type FormState = { errors?: string[]; values?: Record<string, unknown>; done?: string } | null;

const input = "w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm";

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-sm font-medium">{label}</span>
      {hint && <span className="block text-xs text-stone-500">{hint}</span>}
      <div className="mt-1">{children}</div>
    </label>
  );
}

/** Shared by the public submit page and the admin edit view. */
export function StartupForm({
  action,
  initial,
  askEmail,
  submitLabel,
}: {
  action: (prev: FormState, fd: FormData) => Promise<FormState>;
  initial?: Partial<Startup>;
  askEmail?: boolean;
  submitLabel: string;
}) {
  const [state, formAction, pending] = useActionState(action, null);
  if (state?.done) return <p className="rounded-md bg-emerald-50 p-4 text-emerald-900">{state.done}</p>;

  // After a failed submit, refill from what the user sent (React resets forms after an action).
  const v: Record<string, unknown> = state?.values ?? (initial ? {
          ...initial,
          sources: initial.sources?.join("\n"),
          successors: initial.successors?.join("\n"),
          founders: initial.founders?.join(", "),
          investors: initial.investors?.join(", "),
        } : {});
  const val = (k: string) => (v[k] == null ? "" : String(v[k]));
  const reasons = Array.isArray(v.reasons) ? (v.reasons as string[]) : [];

  return (
    <form action={formAction} className="space-y-5">
      {state?.errors && (
        <ul role="alert" className="list-disc rounded-md bg-red-50 p-4 pl-8 text-sm text-red-800">
          {state.errors.map((e) => (
            <li key={e}>{e}</li>
          ))}
        </ul>
      )}
      {/* Honeypot: hidden from people, bots fill it in. */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Startup name *">
          <input name="name" required maxLength={100} defaultValue={val("name")} className={input} />
        </Field>
        <Field label="Industry *">
          <select key={val("industry")} name="industry" required defaultValue={val("industry")} className={input}>
            <option value="" disabled>
              Choose…
            </option>
            {INDUSTRIES.map((i) => (
              <option key={i}>{i}</option>
            ))}
          </select>
        </Field>
      </div>

      <Field label="What did it do? *" hint="One sentence.">
        <input name="what_it_did" required maxLength={300} defaultValue={val("what_it_did")} className={input} />
      </Field>

      <div className="grid gap-4 sm:grid-cols-4">
        <Field label="Founded">
          <input name="founded_year" type="number" min={1950} defaultValue={val("founded_year")} className={input} />
        </Field>
        <Field label="Shut down">
          <input name="shutdown_year" type="number" min={1950} defaultValue={val("shutdown_year")} className={input} />
        </Field>
        <Field label="Country">
          <input name="country" maxLength={60} defaultValue={val("country")} className={input} />
        </Field>
        <Field label="Raised (USD)">
          <input name="funding_usd" type="number" min={0} defaultValue={val("funding_usd")} className={input} />
        </Field>
      </div>

      <fieldset>
        <legend className="text-sm font-medium">Why did it fail? * (pick all that apply)</legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-3">
          {REASON_KEYS.map((r) => (
            <label key={r} className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="reasons" value={r} defaultChecked={reasons.includes(r)} />
              {REASONS[r]}
            </label>
          ))}
        </div>
      </fieldset>

      <Field label="The story *" hint="2–4 sentences, in your own words.">
        <textarea name="why_it_failed" required maxLength={2000} rows={5} defaultValue={val("why_it_failed")} className={input} />
      </Field>
      <Field label="Opportunity left behind *" hint="What could a founder try today that avoids this failure?">
        <textarea name="opportunity" required maxLength={1000} rows={3} defaultValue={val("opportunity")} className={input} />
      </Field>
      <Field label="Why it might work now" hint="What has changed since (cheaper tech, new rules, new habits)?">
        <textarea name="why_now" maxLength={1000} rows={3} defaultValue={val("why_now")} className={input} />
      </Field>
      <Field label="Who later succeeded" hint="One per line, e.g. “Instacart: used gig shoppers instead of warehouses”.">
        <textarea name="successors" rows={2} defaultValue={val("successors")} className={input} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Founders" hint="Comma-separated.">
          <input name="founders" maxLength={1000} defaultValue={val("founders")} className={input} />
        </Field>
        <Field label="Main investors" hint="Comma-separated.">
          <input name="investors" maxLength={1000} defaultValue={val("investors")} className={input} />
        </Field>
      </div>
      <Field label="Sources *" hint="One URL per line (news article, founder post-mortem…).">
        <textarea name="sources" required rows={3} defaultValue={val("sources")} className={input} />
      </Field>
      {askEmail && (
        <Field label="Your email (optional)" hint="Only visible to the moderator, in case we have questions.">
          <input name="email" type="email" maxLength={200} defaultValue={val("email")} className={input} />
        </Field>
      )}

      <button disabled={pending} className="rounded-md bg-stone-900 px-5 py-2 text-white hover:bg-stone-700 disabled:opacity-50">
        {pending ? "Saving…" : submitLabel}
      </button>
    </form>
  );
}
