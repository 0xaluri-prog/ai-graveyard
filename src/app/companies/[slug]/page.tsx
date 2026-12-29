import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink, AlertTriangle } from "@/components/Icons";
import { getAllSlugs, getCompanyBySlug } from "@/lib/companies";
import {
  CATEGORY_LABELS,
  CAUSE_LABELS,
  STATUS_LABELS,
  TIMELINE_TYPE_LABELS,
  formatArchiveDate,
  formatLifespan,
  formatUsd,
  formatYearsSpan,
  getLifespanMonths,
} from "@/lib/format";
import { SITE_CONFIG } from "@/lib/site";
import { StatusBadge } from "@/components/StatusBadge";
import { ShareActions } from "@/components/ShareActions";

export function generateStaticParams() {
  return getAllSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const company = getCompanyBySlug(slug);
  if (!company) {
    return { title: "Record Not Found" };
  }

  const raised = company.total_raised_verified
    ? formatUsd(company.total_raised_usd)
    : "Undisclosed";
  const years = formatYearsSpan(company.founded, company.died);
  const title = `${company.name} (${years}) — ${raised} Raised`;
  const description = company.epitaph;
  const url = `${SITE_CONFIG.url}/companies/${company.slug}`;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function CompanyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const company = getCompanyBySlug(slug);

  if (!company) {
    notFound();
  }

  const years = formatYearsSpan(company.founded, company.died);
  const lifespanMonths = getLifespanMonths(company);
  const pageUrl = `${SITE_CONFIG.url}/companies/${company.slug}`;
  const raisedText =
    company.total_raised_verified && company.total_raised_usd !== null
      ? `Raised ${formatUsd(company.total_raised_usd)}.`
      : "";
  const shareText = `${company.name} (${years}) — ${raisedText} ${company.epitaph}`;

  return (
    <article className="mx-auto max-w-4xl px-6 py-12 space-y-14">
      {/* Breadcrumb */}
      <div className="flex items-center justify-between gap-4">
        <Link
          href="/"
          className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-archive-muted transition-colors hover:text-archive-text"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Archive</span>
        </Link>
        <span className="font-mono text-[11px] uppercase tracking-wider text-archive-subtle">
          RECORD #{company.slug}
        </span>
      </div>

      {/* Unverified banner */}
      {!company.verified && (
        <div className="flex items-start gap-3 border border-amber-900/70 bg-amber-950/25 p-4 text-sm text-amber-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <p className="font-mono text-xs uppercase tracking-wider">
              Unverified Entry
            </p>
            <p className="mt-1 text-amber-200/80">
              One or more key figures on this record lack sufficient primary
              verification. This entry is excluded from aggregate totals and
              rankings.
            </p>
          </div>
        </div>
      )}

      {/* Tombstone Header */}
      <header className="space-y-6 border-b border-archive-border pb-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <span className="font-mono text-sm tracking-[0.14em] text-archive-muted tabular-nums">
            {years}
          </span>
          <StatusBadge status={company.status} verified={company.verified} />
        </div>

        <div className="space-y-4">
          <h1 className="text-4xl font-semibold tracking-tight text-archive-text sm:text-6xl">
            {company.name}
          </h1>
          <p className="text-lg sm:text-xl leading-relaxed text-archive-muted max-w-3xl">
            {company.epitaph}
          </p>
        </div>

        <ShareActions shareText={shareText} url={pageUrl} />
      </header>

      {/* Core Figures Grid */}
      <section aria-label="Key figures">
        <dl className="grid grid-cols-2 gap-px border border-archive-border bg-archive-border sm:grid-cols-3">
          <div className="bg-archive-surface p-5">
            <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-archive-subtle">
              Total Raised
            </dt>
            <dd className="mt-2 font-mono text-2xl font-medium text-archive-text tabular-nums">
              {company.total_raised_usd !== null
                ? formatUsd(company.total_raised_usd)
                : "Undisclosed"}
            </dd>
            <p className="mt-1 font-mono text-[10px] text-archive-subtle">
              {company.total_raised_verified ? "Sourced" : "Unverified"}
            </p>
          </div>

          <div className="bg-archive-surface p-5">
            <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-archive-subtle">
              Peak Valuation
            </dt>
            <dd className="mt-2 font-mono text-2xl font-medium text-archive-text tabular-nums">
              {company.last_valuation_usd !== null
                ? formatUsd(company.last_valuation_usd)
                : "Undisclosed"}
            </dd>
            <p className="mt-1 font-mono text-[10px] text-archive-subtle">
              {company.last_valuation_verified
                ? "Sourced"
                : company.last_valuation_usd === null
                  ? "Not publicly disclosed"
                  : "Unverified"}
            </p>
          </div>

          <div className="bg-archive-surface p-5">
            <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-archive-subtle">
              Lifespan
            </dt>
            <dd className="mt-2 font-mono text-2xl font-medium text-archive-text tabular-nums">
              {formatLifespan(lifespanMonths)}
            </dd>
            <p className="mt-1 font-mono text-[10px] text-archive-subtle">
              {formatArchiveDate(company.founded)} → {formatArchiveDate(company.died)}
            </p>
          </div>

          <div className="bg-archive-surface p-5">
            <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-archive-subtle">
              Cause of Death
            </dt>
            <dd className="mt-2 text-sm font-medium text-archive-text">
              {CAUSE_LABELS[company.cause_of_death]}
            </dd>
          </div>

          <div className="bg-archive-surface p-5">
            <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-archive-subtle">
              Category
            </dt>
            <dd className="mt-2 text-sm font-medium text-archive-text">
              {CATEGORY_LABELS[company.category]}
            </dd>
          </div>

          <div className="bg-archive-surface p-5">
            <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-archive-subtle">
              Status
            </dt>
            <dd className="mt-2 text-sm font-medium text-archive-text">
              {STATUS_LABELS[company.status]}
            </dd>
          </div>
        </dl>

        {company.investors.length > 0 && (
          <div className="mt-4 border border-archive-border bg-archive-surface px-5 py-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-archive-subtle">
              Notable Investors
            </p>
            <p className="mt-1.5 text-sm text-archive-muted">
              {company.investors.join(" · ")}
            </p>
          </div>
        )}
      </section>

      {/* The Promise */}
      <section className="space-y-4">
        <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-archive-subtle">
          01 / The Promise
        </h2>
        <div className="border border-archive-border bg-archive-surface p-6 space-y-4">
          <p className="text-base leading-relaxed text-archive-text">
            {company.promise.summary}
          </p>
          <blockquote className="border-l-2 border-archive-border-strong pl-4 space-y-2">
            <p className="font-serif text-xl italic leading-relaxed text-archive-text">
              “{company.promise.quote}”
            </p>
            <footer className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-archive-subtle">
              <span>— {company.promise.quote_author}</span>
              <span>·</span>
              <span>{formatArchiveDate(company.promise.quote_date)}</span>
              <span>·</span>
              <a
                href={company.promise.source_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-archive-muted underline underline-offset-4 hover:text-archive-text"
              >
                <span>Source</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </footer>
          </blockquote>
        </div>
      </section>

      {/* Cause of Death */}
      <section className="space-y-4">
        <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-archive-subtle">
          02 / Postmortem — {CAUSE_LABELS[company.cause_of_death]}
        </h2>
        <div className="border border-archive-border bg-archive-surface p-6">
          <p className="text-base leading-relaxed text-archive-muted">
            {company.cause_detail}
          </p>
        </div>
      </section>

      {/* Chronology / Timeline */}
      <section className="space-y-5">
        <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-archive-subtle">
          03 / Chronology
        </h2>
        <ol className="relative border-l border-archive-border ml-2 space-y-8 pl-7">
          {company.timeline.map((event, idx) => (
            <li key={`${event.date}-${idx}`} className="relative">
              <span
                className="absolute -left-[33px] top-1.5 h-2.5 w-2.5 border border-archive-border-strong bg-archive-bg"
                aria-hidden="true"
              />
              <div className="flex flex-wrap items-center gap-2.5 font-mono text-xs">
                <time className="text-archive-text tabular-nums">
                  {formatArchiveDate(event.date)}
                </time>
                <span className="border border-archive-border px-1.5 py-0.5 text-[10px] uppercase tracking-wider text-archive-subtle">
                  {TIMELINE_TYPE_LABELS[event.type]}
                </span>
                {event.amount_usd ? (
                  <span className="text-archive-muted tabular-nums">
                    {formatUsd(event.amount_usd)}
                  </span>
                ) : null}
              </div>
              <h3 className="mt-2 text-base font-medium text-archive-text">
                {event.title}
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-archive-muted">
                {event.detail}
              </p>
              <a
                href={event.source_url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex items-center gap-1 font-mono text-[11px] text-archive-subtle transition-colors hover:text-archive-text"
              >
                <span>Source</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </li>
          ))}
        </ol>
      </section>

      {/* Founders */}
      <section className="space-y-4">
        <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-archive-subtle">
          04 / Founders — Where They Went
        </h2>
        <div className="divide-y divide-archive-border border border-archive-border bg-archive-surface">
          {company.founders.map((founder) => (
            <div
              key={founder.name}
              className="flex flex-col gap-2 p-5 sm:flex-row sm:items-start sm:justify-between"
            >
              <div>
                <p className="font-medium text-archive-text">{founder.name}</p>
                <p className="font-mono text-xs text-archive-subtle">
                  {founder.role}
                </p>
              </div>
              <div className="sm:max-w-md sm:text-right">
                <p className="text-sm text-archive-muted">{founder.where_now}</p>
                {founder.where_now_source_url && (
                  <a
                    href={founder.where_now_source_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-flex items-center gap-1 font-mono text-[11px] text-archive-subtle hover:text-archive-text"
                  >
                    <span>Source</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Notable Quotes */}
      <section className="space-y-4">
        <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-archive-subtle">
          05 / On the Record
        </h2>
        <div className="space-y-4">
          {company.quotes.map((q, idx) => (
            <blockquote
              key={`${q.author}-${idx}`}
              className="border border-archive-border bg-archive-surface p-6 space-y-3"
            >
              <p className="font-serif text-xl italic leading-relaxed text-archive-text">
                “{q.text}”
              </p>
              <footer className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-archive-subtle">
                <span>
                  {q.author} · {q.context} · {formatArchiveDate(q.date)}
                </span>
                <a
                  href={q.source_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-archive-muted hover:text-archive-text"
                >
                  <span>Verify quote</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </footer>
            </blockquote>
          ))}
        </div>
      </section>

      {/* Sources Ledger */}
      <section className="space-y-4 border-t border-archive-border pt-10">
        <div className="flex items-center justify-between">
          <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-archive-subtle">
            06 / Sources ({company.sources.length})
          </h2>
          <Link
            href="/submit"
            className="font-mono text-[11px] text-archive-subtle underline underline-offset-4 hover:text-archive-text"
          >
            Report correction
          </Link>
        </div>

        <ol className="divide-y divide-archive-border border border-archive-border bg-archive-surface">
          {company.sources.map((src, idx) => (
            <li key={`${src.url}-${idx}`} className="p-4 text-sm">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <a
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-medium text-archive-text hover:underline underline-offset-4"
                  >
                    <span className="font-mono text-xs text-archive-subtle">
                      [{idx + 1}]
                    </span>
                    <span>{src.title}</span>
                    <ExternalLink className="h-3 w-3 shrink-0 text-archive-subtle" />
                  </a>
                  <p className="font-mono text-xs text-archive-subtle">
                    {src.publisher} · {formatArchiveDate(src.date)}
                  </p>
                  <p className="text-xs text-archive-muted">
                    Verifies: {src.verifies}
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </article>
  );
}
