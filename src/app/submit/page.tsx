import type { Metadata } from "next";
import { SubmitForm } from "@/components/SubmitForm";

export const metadata: Metadata = {
  title: "Submit a Company",
  description:
    "Propose a defunct, acqui-hired, pivoted, or zombie AI company for the AI Graveyard archive. Primary or reputable secondary sources required.",
};

export default function SubmitPage() {
  return (
    <div className="mx-auto max-w-4xl px-6 py-14 space-y-10">
      <header className="space-y-4 border-b border-archive-border pb-8">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-archive-subtle">
          Moderation Queue · GitHub Workflow
        </p>
        <h1 className="text-4xl font-semibold tracking-tight text-archive-text sm:text-5xl">
          Submit a Company
        </h1>
        <p className="max-w-2xl text-base leading-relaxed text-archive-muted">
          Nominate a shut-down, acqui-hired, pivoted, or zombie AI startup for
          inclusion in the ledger. Every financial figure requires a verifiable
          source URL. Entries without primary verification are flagged as{" "}
          <span className="font-mono text-xs text-archive-text">unverified</span>{" "}
          and excluded from rankings until confirmed.
        </p>
      </header>

      <SubmitForm />
    </div>
  );
}
