import { notFound, redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { getById } from "@/lib/db";
import { StartupForm } from "../../../startup-form";
import { saveEdit } from "../../actions";

export default async function EditPage({ params }: PageProps<"/admin/edit/[id]">) {
  if (!(await isAdmin())) redirect("/admin");
  const id = Number((await params).id);
  const s = Number.isInteger(id) ? await getById(id) : null;
  if (!s) notFound();

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-6 text-2xl font-bold">Edit: {s.name}</h1>
      <StartupForm action={saveEdit.bind(null, id)} initial={s} submitLabel="Save changes" />
    </div>
  );
}
