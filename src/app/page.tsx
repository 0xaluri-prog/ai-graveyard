import Link from "next/link";
import { ArrowUpRight } from "@/components/Icons";
import { getAllCompanies, getArchiveStats } from "@/lib/companies";
import { formatLifespan, formatUsd } from "@/lib/format";
import { CatalogClient } from "@/components/CatalogClient";

export default function HomePage() {
  const companies = getAllCompanies();
  const stats = getArchiveStats();

  return (
    <div className="mx-auto max-w-6xl px-6 py-14 space-y-14">
      {/* Archival Masthead */}
      <header className="space-y-8 border-b border-archive-border pb-12">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-archive-subtle">
            Public Ledger · Sourced Entries Only
          </p>
          <div className="flex items-center gap-4 font-mono text-xs">
            <Link
              href="/rankings"
              className="inline-flex items-center gap-1 text-archive-muted transition-colors hover:text-archive-text"
            >
              <span>View Rankings</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/submit"
              className="inline-flex items-center gap-1 text-archive-muted transition-colors hover:text-archive-text"
            >
              <span>Submit a company</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        <div className="max-w-3xl space-y-4">
          <h1 className="text-4xl font-semibold tracking-tight text-archive-text sm:text-6xl leading-[1.05]">
            AI Graveyard
          </h1>
          <p className="text-base sm:text-lg leading-relaxed text-archive-muted">
            An empirical record of defunct, acqui-hired, pivoted, and zombie AI
            companies — what they raised, what they promised, why they ended,
            and where the founders went. Every figure links to a source.
          </p>
        </div>

        {/* Ledger KPI Strip */}
        <dl className="grid grid-cols-2 gap-px border border-archive-border bg-archive-border sm:grid-cols-4">
          <div className="bg-archive-surface p-5">
            <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-archive-subtle">
              Verified Capital Logged
            </dt>
            <dd className="mt-2 font-mono text-2xl sm:text-3xl font-medium text-archive-text tabular-nums">
              {formatUsd(stats.totalCapitalUsd)}
            </dd>
          </div>
          <div className="bg-archive-surface p-5">
            <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-archive-subtle">
              Archived Entities
            </dt>
            <dd className="mt-2 font-mono text-2xl sm:text-3xl font-medium text-archive-text tabular-nums">
              {stats.totalCompanies}
            </dd>
          </div>
          <div className="bg-archive-surface p-5">
            <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-archive-subtle">
              Shut Down / Acqui-hired
            </dt>
            <dd className="mt-2 font-mono text-2xl sm:text-3xl font-medium text-archive-text tabular-nums">
              {stats.byStatus.dead} / {stats.byStatus.acquired}
            </dd>
          </div>
          <div className="bg-archive-surface p-5">
            <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-archive-subtle">
              Median Lifespan
            </dt>
            <dd className="mt-2 font-mono text-2xl sm:text-3xl font-medium text-archive-text tabular-nums">
              {formatLifespan(stats.medianLifespanMonths)}
            </dd>
          </div>
        </dl>
      </header>

      {/* Interactive Catalog */}
      <CatalogClient companies={companies} deathYears={stats.deathYears} />
    </div>
  );
}
