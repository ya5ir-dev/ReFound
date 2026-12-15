import { StartupForm } from "../startup-form";
import { submitStartup } from "./actions";

export const metadata = { title: "Submit a failed startup | Startup Graveyard" };

export default function SubmitPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-3xl font-bold">Submit a failed startup</h1>
      <p className="mt-2 mb-6 text-stone-600">
        Know a startup that shut down? Add it so others can learn. Every submission is reviewed before it goes live — please
        stick to publicly reported facts and link your sources.
      </p>
      <StartupForm action={submitStartup} askEmail submitLabel="Submit for review" />
    </div>
  );
}
