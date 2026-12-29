"use client";

import { useState } from "react";
import { Check, Copy, ExternalLink, AlertCircle } from "@/components/Icons";
import {
  CAUSES_OF_DEATH,
  COMPANY_CATEGORIES,
  COMPANY_STATUSES,
  type CauseOfDeath,
  type CompanyCategory,
  type CompanyStatus,
} from "@/types/company";
import { CATEGORY_LABELS, CAUSE_LABELS, STATUS_LABELS } from "@/lib/format";
import { SITE_CONFIG } from "@/lib/site";

interface SubmissionFormState {
  name: string;
  founded: string;
  died: string;
  status: CompanyStatus;
  category: CompanyCategory;
  cause_of_death: CauseOfDeath;
  total_raised_usd: string;
  total_raised_source: string;
  last_valuation_usd: string;
  epitaph: string;
  promise_summary: string;
  promise_quote: string;
  promise_source: string;
  cause_detail: string;
  founders: string;
  additional_sources: string;
}

const INITIAL_STATE: SubmissionFormState = {
  name: "",
  founded: "",
  died: "",
  status: "dead",
  category: "agents-automation",
  cause_of_death: "ran_out_of_money",
  total_raised_usd: "",
  total_raised_source: "",
  last_valuation_usd: "",
  epitaph: "",
  promise_summary: "",
  promise_quote: "",
  promise_source: "",
  cause_detail: "",
  founders: "",
  additional_sources: "",
};

function slugify(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function SubmitForm() {
  const [form, setForm] = useState<SubmissionFormState>(INITIAL_STATE);
  const [errors, setErrors] = useState<string[]>([]);
  const [generated, setGenerated] = useState<{
    issueUrl: string;
    jsonSnippet: string;
    markdown: string;
  } | null>(null);
  const [copiedType, setCopiedType] = useState<"json" | "md" | null>(null);

  function updateField<K extends keyof SubmissionFormState>(
    key: K,
    value: SubmissionFormState[K]
  ) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const validationErrors: string[] = [];

    if (form.name.trim().length < 2) {
      validationErrors.push("Company name is required.");
    }
    if (!/^\d{4}(-\d{2})?$/.test(form.founded.trim())) {
      validationErrors.push("Founded date must use YYYY or YYYY-MM format.");
    }
    if (form.died.trim() && !/^\d{4}(-\d{2})?$/.test(form.died.trim())) {
      validationErrors.push("Shutdown / pivot date must use YYYY or YYYY-MM format.");
    }
    if (form.epitaph.trim().length < 15 || form.epitaph.trim().length > 150) {
      validationErrors.push("One-line epitaph must be between 15 and 150 characters.");
    }
    if (form.cause_detail.trim().length < 20) {
      validationErrors.push("Cause of death summary must be at least 20 characters.");
    }

    const raisedAmount = form.total_raised_usd.trim()
      ? Number(form.total_raised_usd.replace(/[,$\s_]/g, ""))
      : null;

    if (form.total_raised_usd.trim() && (raisedAmount === null || Number.isNaN(raisedAmount) || raisedAmount < 0)) {
      validationErrors.push("Total raised must be a valid USD number (e.g. 230000000).");
    }
    if (raisedAmount !== null && !isValidHttpUrl(form.total_raised_source)) {
      validationErrors.push(
        "Editorial rule: No number without a source. Provide a valid source URL for the funding figure."
      );
    }

    if (form.promise_source.trim() && !isValidHttpUrl(form.promise_source)) {
      validationErrors.push("Promise source must be a valid http(s) URL.");
    }

    const extraUrls = form.additional_sources
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    for (const url of extraUrls) {
      if (!isValidHttpUrl(url)) {
        validationErrors.push(`Invalid source URL: ${url}`);
      }
    }

    const allSourceUrls = [
      form.total_raised_source.trim(),
      form.promise_source.trim(),
      ...extraUrls,
    ].filter(Boolean);

    if (allSourceUrls.length === 0) {
      validationErrors.push("At least one verifiable source URL is required.");
    }

    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      setGenerated(null);
      return;
    }

    setErrors([]);

    const valuationAmount = form.last_valuation_usd.trim()
      ? Number(form.last_valuation_usd.replace(/[,$\s_]/g, ""))
      : null;

    const today = new Date().toISOString().slice(0, 10);
    const slug = slugify(form.name);

    const parsedFounders = form.founders
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [namePart, wherePart] = line.split("—").map((s) => s.trim());
        return {
          name: namePart || line,
          role: "Co-founder",
          where_now: wherePart || "Unverified — needs source",
        };
      });

    const draftRecord = {
      name: form.name.trim(),
      slug,
      epitaph: form.epitaph.trim(),
      founded: form.founded.trim(),
      died: form.died.trim() || null,
      status: form.status,
      category: form.category,
      total_raised_usd: raisedAmount,
      total_raised_verified: Boolean(raisedAmount !== null && form.total_raised_source.trim()),
      last_valuation_usd:
        valuationAmount !== null && !Number.isNaN(valuationAmount)
          ? valuationAmount
          : null,
      last_valuation_verified: false,
      investors: [],
      founders:
        parsedFounders.length > 0
          ? parsedFounders
          : [{ name: "TBD", role: "Founder", where_now: "Pending verification" }],
      promise: {
        summary: form.promise_summary.trim() || "Pending editorial summary.",
        quote: form.promise_quote.trim() || "Pending verified verbatim quote.",
        quote_author: parsedFounders[0]?.name || "Founder",
        quote_date: form.founded.trim(),
        source_url: form.promise_source.trim() || allSourceUrls[0],
      },
      cause_of_death: form.cause_of_death,
      cause_detail: form.cause_detail.trim(),
      timeline: [
        {
          date: form.founded.trim(),
          type: "founded",
          title: `${form.name.trim()} founded`,
          detail: "Initial company founding (pending editorial expansion).",
          source_url: allSourceUrls[0],
        },
        {
          date: form.died.trim() || today.slice(0, 7),
          type: form.status === "pivoted" ? "pivot" : form.status === "acquired" ? "acquisition" : "shutdown",
          title: `${form.name.trim()} ${STATUS_LABELS[form.status].toLowerCase()}`,
          detail: form.cause_detail.trim(),
          source_url: allSourceUrls[0],
        },
      ],
      quotes: [
        {
          text: form.promise_quote.trim() || "Pending verified quote.",
          author: parsedFounders[0]?.name || "Founder",
          date: form.founded.trim(),
          context: "Submitted record",
          source_url: form.promise_source.trim() || allSourceUrls[0],
        },
      ],
      sources: allSourceUrls.map((url) => ({
        url,
        title: "Submitted source",
        publisher: new URL(url).hostname.replace(/^www\./, ""),
        date: today,
        verifies: "Submitted claim — pending moderation",
      })),
      verified: false,
      added_at: today,
    };

    const jsonSnippet = JSON.stringify(draftRecord, null, 2);

    const markdown = [
      `### Archive Submission: ${form.name.trim()}`,
      "",
      `- **Years:** ${form.founded.trim()} — ${form.died.trim() || "Present"}`,
      `- **Status:** ${STATUS_LABELS[form.status]}`,
      `- **Category:** ${CATEGORY_LABELS[form.category]}`,
      `- **Cause of death:** ${CAUSE_LABELS[form.cause_of_death]}`,
      `- **Total raised (USD):** ${raisedAmount !== null ? `$${raisedAmount.toLocaleString("en-US")}` : "Undisclosed"}`,
      `- **Epitaph:** ${form.epitaph.trim()}`,
      "",
      "### Postmortem Notes",
      form.cause_detail.trim(),
      "",
      "### Sources",
      ...allSourceUrls.map((u) => `- ${u}`),
      "",
      "### Draft JSON (for `data/companies.json`)",
      "```json",
      jsonSnippet,
      "```",
    ].join("\n");

    const issueTitle = `[Submission] ${form.name.trim()} (${form.founded.trim()}–${form.died.trim() || "Present"})`;
    const issueUrl = `https://github.com/${SITE_CONFIG.githubRepo}/issues/new?title=${encodeURIComponent(issueTitle)}&labels=submission&body=${encodeURIComponent(markdown)}`;

    setGenerated({ issueUrl, jsonSnippet, markdown });
  }

  async function copyContent(type: "json" | "md") {
    if (!generated) return;
    const text = type === "json" ? generated.jsonSnippet : generated.markdown;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedType(type);
      setTimeout(() => setCopiedType(null), 2000);
    } catch {
      // Ignore clipboard failures
    }
  }

  return (
    <div className="space-y-10">
      <form onSubmit={handleSubmit} className="space-y-8">
        {errors.length > 0 && (
          <div className="border border-red-900/80 bg-red-950/30 p-4 space-y-2">
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-red-300">
              <AlertCircle className="h-4 w-4" />
              <span>Validation failed ({errors.length})</span>
            </div>
            <ul className="list-disc pl-5 text-sm text-red-200/90 space-y-1">
              {errors.map((err) => (
                <li key={err}>{err}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Section 1: Identity */}
        <fieldset className="border border-archive-border bg-archive-surface p-6 space-y-5">
          <legend className="px-2 font-mono text-xs uppercase tracking-[0.16em] text-archive-subtle">
            01 / Company Identity
          </legend>

          <div className="grid gap-4 sm:grid-cols-3">
            <label className="space-y-1.5 sm:col-span-1">
              <span className="block font-mono text-[11px] uppercase tracking-wider text-archive-muted">
                Company Name *
              </span>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => updateField("name", e.target.value)}
                placeholder="e.g. Humane"
                className="w-full border border-archive-border bg-archive-bg px-3 py-2 text-sm text-archive-text placeholder:text-archive-subtle focus:border-archive-border-strong focus:outline-none"
              />
            </label>

            <label className="space-y-1.5">
              <span className="block font-mono text-[11px] uppercase tracking-wider text-archive-muted">
                Founded (YYYY or YYYY-MM) *
              </span>
              <input
                type="text"
                required
                value={form.founded}
                onChange={(e) => updateField("founded", e.target.value)}
                placeholder="2018-06"
                className="w-full border border-archive-border bg-archive-bg px-3 py-2 font-mono text-sm text-archive-text placeholder:text-archive-subtle focus:border-archive-border-strong focus:outline-none"
              />
            </label>

            <label className="space-y-1.5">
              <span className="block font-mono text-[11px] uppercase tracking-wider text-archive-muted">
                Died / Pivoted (YYYY-MM)
              </span>
              <input
                type="text"
                value={form.died}
                onChange={(e) => updateField("died", e.target.value)}
                placeholder="2025-02 (empty if zombie)"
                className="w-full border border-archive-border bg-archive-bg px-3 py-2 font-mono text-sm text-archive-text placeholder:text-archive-subtle focus:border-archive-border-strong focus:outline-none"
              />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <label className="space-y-1.5">
              <span className="block font-mono text-[11px] uppercase tracking-wider text-archive-muted">
                Status *
              </span>
              <select
                value={form.status}
                onChange={(e) => updateField("status", e.target.value as CompanyStatus)}
                className="w-full border border-archive-border bg-archive-bg px-3 py-2 text-sm text-archive-text focus:border-archive-border-strong focus:outline-none"
              >
                {COMPANY_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {STATUS_LABELS[s]}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1.5">
              <span className="block font-mono text-[11px] uppercase tracking-wider text-archive-muted">
                Category *
              </span>
              <select
                value={form.category}
                onChange={(e) => updateField("category", e.target.value as CompanyCategory)}
                className="w-full border border-archive-border bg-archive-bg px-3 py-2 text-sm text-archive-text focus:border-archive-border-strong focus:outline-none"
              >
                {COMPANY_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {CATEGORY_LABELS[cat]}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1.5">
              <span className="block font-mono text-[11px] uppercase tracking-wider text-archive-muted">
                Cause of Death *
              </span>
              <select
                value={form.cause_of_death}
                onChange={(e) => updateField("cause_of_death", e.target.value as CauseOfDeath)}
                className="w-full border border-archive-border bg-archive-bg px-3 py-2 text-sm text-archive-text focus:border-archive-border-strong focus:outline-none"
              >
                {CAUSES_OF_DEATH.map((c) => (
                  <option key={c} value={c}>
                    {CAUSE_LABELS[c]}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="block space-y-1.5">
            <span className="block font-mono text-[11px] uppercase tracking-wider text-archive-muted">
              One-Line Epitaph (dry archival tone, max 150 chars) *
            </span>
            <input
              type="text"
              required
              maxLength={150}
              value={form.epitaph}
              onChange={(e) => updateField("epitaph", e.target.value)}
              placeholder="Raised $230M for a screenless AI pin; sold assets to HP for $116M and shut down servers."
              className="w-full border border-archive-border bg-archive-bg px-3 py-2 text-sm text-archive-text placeholder:text-archive-subtle focus:border-archive-border-strong focus:outline-none"
            />
          </label>
        </fieldset>

        {/* Section 2: Capital & Sources */}
        <fieldset className="border border-archive-border bg-archive-surface p-6 space-y-5">
          <legend className="px-2 font-mono text-xs uppercase tracking-[0.16em] text-archive-subtle">
            02 / Capital & Primary Evidence
          </legend>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-1.5">
              <span className="block font-mono text-[11px] uppercase tracking-wider text-archive-muted">
                Total Raised (USD, raw number)
              </span>
              <input
                type="text"
                value={form.total_raised_usd}
                onChange={(e) => updateField("total_raised_usd", e.target.value)}
                placeholder="230000000"
                className="w-full border border-archive-border bg-archive-bg px-3 py-2 font-mono text-sm text-archive-text placeholder:text-archive-subtle focus:border-archive-border-strong focus:outline-none"
              />
            </label>

            <label className="space-y-1.5">
              <span className="block font-mono text-[11px] uppercase tracking-wider text-archive-muted">
                Funding Source URL (required if amount entered)
              </span>
              <input
                type="url"
                value={form.total_raised_source}
                onChange={(e) => updateField("total_raised_source", e.target.value)}
                placeholder="https://techcrunch.com/..."
                className="w-full border border-archive-border bg-archive-bg px-3 py-2 font-mono text-sm text-archive-text placeholder:text-archive-subtle focus:border-archive-border-strong focus:outline-none"
              />
            </label>
          </div>

          <label className="block space-y-1.5">
            <span className="block font-mono text-[11px] uppercase tracking-wider text-archive-muted">
              Peak Valuation (USD, optional)
            </span>
            <input
              type="text"
              value={form.last_valuation_usd}
              onChange={(e) => updateField("last_valuation_usd", e.target.value)}
              placeholder="850000000"
              className="w-full border border-archive-border bg-archive-bg px-3 py-2 font-mono text-sm text-archive-text placeholder:text-archive-subtle focus:border-archive-border-strong focus:outline-none"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="block font-mono text-[11px] uppercase tracking-wider text-archive-muted">
              What Happened (Postmortem Summary) *
            </span>
            <textarea
              required
              rows={3}
              value={form.cause_detail}
              onChange={(e) => updateField("cause_detail", e.target.value)}
              placeholder="Factual 2–3 sentence summary of why the company shut down, pivoted, or was acqui-hired."
              className="w-full border border-archive-border bg-archive-bg px-3 py-2 text-sm text-archive-text placeholder:text-archive-subtle focus:border-archive-border-strong focus:outline-none"
            />
          </label>
        </fieldset>

        {/* Section 3: Promise, Founders & Additional Sources */}
        <fieldset className="border border-archive-border bg-archive-surface p-6 space-y-5">
          <legend className="px-2 font-mono text-xs uppercase tracking-[0.16em] text-archive-subtle">
            03 / Promise, Founders & Citations
          </legend>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-1.5">
              <span className="block font-mono text-[11px] uppercase tracking-wider text-archive-muted">
                Core Promise
              </span>
              <input
                type="text"
                value={form.promise_summary}
                onChange={(e) => updateField("promise_summary", e.target.value)}
                placeholder="Replace the smartphone with a screenless wearable AI."
                className="w-full border border-archive-border bg-archive-bg px-3 py-2 text-sm text-archive-text placeholder:text-archive-subtle focus:border-archive-border-strong focus:outline-none"
              />
            </label>

            <label className="space-y-1.5">
              <span className="block font-mono text-[11px] uppercase tracking-wider text-archive-muted">
                Promise / Quote Source URL
              </span>
              <input
                type="url"
                value={form.promise_source}
                onChange={(e) => updateField("promise_source", e.target.value)}
                placeholder="https://..."
                className="w-full border border-archive-border bg-archive-bg px-3 py-2 font-mono text-sm text-archive-text placeholder:text-archive-subtle focus:border-archive-border-strong focus:outline-none"
              />
            </label>
          </div>

          <label className="block space-y-1.5">
            <span className="block font-mono text-[11px] uppercase tracking-wider text-archive-muted">
              Verbatim Founder Quote (optional)
            </span>
            <input
              type="text"
              value={form.promise_quote}
              onChange={(e) => updateField("promise_quote", e.target.value)}
              placeholder="Exact quote from launch post or interview."
              className="w-full border border-archive-border bg-archive-bg px-3 py-2 text-sm text-archive-text placeholder:text-archive-subtle focus:border-archive-border-strong focus:outline-none"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="block font-mono text-[11px] uppercase tracking-wider text-archive-muted">
              Founders & Where They Went (one per line: Name — Current Role)
            </span>
            <textarea
              rows={2}
              value={form.founders}
              onChange={(e) => updateField("founders", e.target.value)}
              placeholder={"Imran Chaudhri — Joined HP IQ\nBethany Bongiorno — Joined HP IQ"}
              className="w-full border border-archive-border bg-archive-bg px-3 py-2 font-mono text-xs text-archive-text placeholder:text-archive-subtle focus:border-archive-border-strong focus:outline-none"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="block font-mono text-[11px] uppercase tracking-wider text-archive-muted">
              Additional Source URLs (one URL per line)
            </span>
            <textarea
              rows={3}
              value={form.additional_sources}
              onChange={(e) => updateField("additional_sources", e.target.value)}
              placeholder={"https://www.theverge.com/...\nhttps://www.bloomberg.com/..."}
              className="w-full border border-archive-border bg-archive-bg px-3 py-2 font-mono text-xs text-archive-text placeholder:text-archive-subtle focus:border-archive-border-strong focus:outline-none"
            />
          </label>
        </fieldset>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="font-mono text-xs text-archive-subtle">
            Submissions are reviewed via GitHub Issues / PRs before publication.
          </p>
          <button
            type="submit"
            className="border border-archive-text bg-archive-text px-6 py-2.5 font-mono text-xs font-semibold uppercase tracking-widest text-archive-bg transition-colors hover:bg-white"
          >
            Validate & Prepare Submission
          </button>
        </div>
      </form>

      {/* Output panel after client-side validation */}
      {generated && (
        <section className="border border-archive-border-strong bg-archive-surface p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-archive-border pb-4">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-archive-text">
                Submission Ready for Moderation
              </p>
              <p className="mt-1 text-sm text-archive-muted">
                Open a pre-filled GitHub Issue for moderator review, or copy the
                validated JSON record to open a direct Pull Request against{" "}
                <code className="font-mono text-xs text-archive-text">
                  data/companies.json
                </code>
                .
              </p>
            </div>
            <a
              href={generated.issueUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 border border-archive-text bg-archive-text px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-archive-bg hover:bg-white"
            >
              <span>Open GitHub Issue</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => copyContent("json")}
              className="inline-flex items-center gap-1.5 border border-archive-border px-3.5 py-2 font-mono text-xs uppercase tracking-wider text-archive-text hover:border-archive-border-strong"
            >
              {copiedType === "json" ? (
                <Check className="h-3.5 w-3.5" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span>{copiedType === "json" ? "JSON Copied" : "Copy Draft JSON"}</span>
            </button>
            <button
              type="button"
              onClick={() => copyContent("md")}
              className="inline-flex items-center gap-1.5 border border-archive-border px-3.5 py-2 font-mono text-xs uppercase tracking-wider text-archive-muted hover:border-archive-border-strong hover:text-archive-text"
            >
              {copiedType === "md" ? (
                <Check className="h-3.5 w-3.5" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span>
                {copiedType === "md" ? "Markdown Copied" : "Copy Markdown"}
              </span>
            </button>
          </div>

          <pre className="max-h-80 overflow-auto border border-archive-border bg-archive-bg p-4 font-mono text-xs text-archive-muted">
            {generated.jsonSnippet}
          </pre>
        </section>
      )}
    </div>
  );
}
