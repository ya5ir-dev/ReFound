"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { endSession, passwordMatches, requireAdmin, startSession } from "@/lib/auth";
import { headers } from "next/headers";
import { LOCKOUT, clearLoginFailures, isLockedOut, recordLoginFailure, setStatus, updateStartup } from "@/lib/db";
import { formToRaw, validateStartup } from "@/lib/validate";
import type { FormState } from "../startup-form";

export async function login(_prev: string | null, fd: FormData): Promise<string | null> {
  // Vercel sets x-forwarded-for itself, so the first entry is the real client IP there.
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  const locked = `Too many wrong passwords. Try again in ${LOCKOUT.minutes} minutes.`;
  if (await isLockedOut(ip)) return locked;
  if (!passwordMatches(String(fd.get("password") ?? ""))) {
    await recordLoginFailure(ip);
    await new Promise((r) => setTimeout(r, 1000)); // slow down guessing
    return (await isLockedOut(ip)) ? locked : "Wrong password";
  }
  await clearLoginFailures(ip);
  await startSession();
  redirect("/admin");
}

export async function logout() {
  await endSession();
  redirect("/admin");
}

export async function review(fd: FormData) {
  await requireAdmin();
  const id = Number(fd.get("id"));
  const decision = fd.get("decision");
  if (!Number.isInteger(id) || (decision !== "approved" && decision !== "rejected")) throw new Error("Bad request");
  await setStatus(id, decision);
  revalidatePath("/", "layout");
}

export async function saveEdit(id: number, _prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const raw = formToRaw(fd);
  const v = validateStartup(raw);
  if (!v.ok) return { errors: v.errors, values: raw };
  await updateStartup(id, v.value);
  redirect("/admin");
}
