"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { endSession, passwordMatches, requireAdmin, startSession } from "@/lib/auth";
import { setStatus, updateStartup } from "@/lib/db";
import { formToRaw, validateStartup } from "@/lib/validate";
import type { FormState } from "../startup-form";

export async function login(_prev: string | null, fd: FormData): Promise<string | null> {
  if (!passwordMatches(String(fd.get("password") ?? ""))) {
    await new Promise((r) => setTimeout(r, 1000)); // slow down guessing
    return "Wrong password";
  }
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
