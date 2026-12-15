"use client";

import { useActionState } from "react";
import { login } from "./actions";

export function LoginForm() {
  const [error, action, pending] = useActionState(login, null);
  return (
    <form action={action} className="mx-auto mt-10 max-w-sm space-y-3">
      <h1 className="text-2xl font-bold">Moderator login</h1>
      <input
        name="password"
        type="password"
        required
        autoComplete="current-password"
        aria-label="Password"
        placeholder="Password"
        className="w-full rounded-md border border-stone-300 bg-white px-3 py-2"
      />
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <button disabled={pending} className="w-full rounded-md bg-stone-900 py-2 text-white disabled:opacity-50">
        {pending ? "Checking…" : "Log in"}
      </button>
    </form>
  );
}
