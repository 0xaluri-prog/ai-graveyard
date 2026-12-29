import Link from "next/link";
import type { CompanyRecord } from "@/types/company";
import {
  CATEGORY_LABELS,
  CAUSE_LABELS,
  formatUsd,
  formatYearsSpan,
} from "@/lib/format";
import { StatusBadge } from "@/components/StatusBadge";

export function TombstoneCard({ company }: { company: CompanyRecord }) {
  const years = formatYearsSpan(company.founded, company.died);
  const raisedLabel =
    company.total_raised_verified && company.total_raised_usd !== null
      ? formatUsd(company.total_raised_usd)
      : company.total_raised_usd !== null
        ? `${formatUsd(company.total_raised_usd)}*`
        : "Undisclosed";

  return (
    <Link
      href={`/companies/${company.slug}`}
      className="group relative flex flex-col justify-between border border-archive-border bg-archive-surface p-6 transition-colors duration-150 hover:border-archive-border-strong hover:bg-archive-elevated"
    >
      <div>
        {/* Top metadata strip */}
        <div className="flex items-center justify-between gap-3">
          <span className="font-mono text-xs tracking-wider text-archive-subtle tabular-nums">
            {years}
          </span>
          <StatusBadge status={company.status} verified={company.verified} />
        </div>

        {/* Name + Capital */}
        <div className="mt-5 flex items-baseline justify-between gap-4 border-b border-archive-border pb-4">
          <h2 className="text-2xl font-semibold tracking-tight text-archive-text group-hover:text-white">
            {company.name}
          </h2>
          <div className="shrink-0 text-right">
            <p className="font-mono text-lg font-medium text-archive-text tabular-nums">
              {raisedLabel}
            </p>
            <p className="font-mono text-[10px] tracking-[0.12em] uppercase text-archive-subtle">
              Raised
            </p>
          </div>
        </div>

        {/* One-line epitaph */}
        <p className="mt-4 text-sm leading-relaxed text-archive-muted">
          {company.epitaph}
        </p>
      </div>

      {/* Bottom ledger line */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-archive-border/70 pt-3 font-mono text-[11px] text-archive-subtle">
        <span className="uppercase tracking-wider text-archive-muted">
          {CAUSE_LABELS[company.cause_of_death]}
        </span>
        <div className="flex items-center gap-3">
          <span>{CATEGORY_LABELS[company.category]}</span>
          <span>·</span>
          <span>{company.sources.length} sources</span>
        </div>
      </div>
    </Link>
  );
}
