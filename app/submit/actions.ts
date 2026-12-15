"use server";

import { insertPending } from "@/lib/db";
import { formToRaw, validateStartup } from "@/lib/validate";
import type { FormState } from "../startup-form";

export async function submitStartup(_prev: FormState, fd: FormData): Promise<FormState> {
  // Honeypot filled → pretend success so bots don't retry.
  if (fd.get("website")) return { done: "Thanks! Your submission is waiting for review." };

  const raw = formToRaw(fd);
  const v = validateStartup(raw);
  if (!v.ok) return { errors: v.errors, values: raw };

  const email = String(fd.get("email") ?? "").trim().slice(0, 200);
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { errors: ["email looks invalid"], values: raw };

  await insertPending(v.value, email || null);
  return { done: `Thanks! "${v.value.name}" is waiting for review and will appear once approved.` };
}
