import type { Metadata } from "next";
import Link from "next/link";
import {
  getFastestDeaths,
  getGraveyardByCategory,
  getMostExpensiveDeaths,
} from "@/lib/companies";
import {
  CATEGORY_LABELS,
  CAUSE_LABELS,
  formatLifespan,
  formatUsd,
  formatYearsSpan,
} from "@/lib/format";
import { StatusBadge } from "@/components/StatusBadge";

export const metadata: Metadata = {
  title: "Rankings",
  description:
    "Most expensive AI deaths, fastest shutdowns, and capital burned by category. Verified records only.",
};

export default function RankingsPage() {
  const mostExpensive = getMostExpensiveDeaths(20);
  const fastest = getFastestDeaths(20);
  const byCategory = getGraveyardByCategory();

  const maxRaised = mostExpensive[0]?.total_raised_usd ?? 1;

  return (
    <div className="mx-auto max-w-6xl px-6 py-14 space-y-16">
      {/* Header */}
      <header className="space-y-6 border-b border-archive-border pb-10">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-archive-subtle">
          Verified Leaderboards
        </p>
        <h1 className="text-4xl font-semibold tracking-tight text-archive-text sm:text-5xl">
          Rankings
        </h1>
        <p className="max-w-2xl text-base text-archive-muted">
          Strict empirical rankings of archived AI companies. Only records with
          verified primary or reputable secondary funding and date citations are
          eligible.
        </p>

        <nav className="flex flex-wrap gap-3 pt-2 font-mono text-xs">
          <a
            href="#most-expensive"
            className="border border-archive-border bg-archive-surface px-3.5 py-2 uppercase tracking-wider text-archive-text hover:border-archive-border-strong"
          >
            01. Most Expensive
          </a>
          <a
            href="#fastest-deaths"
            className="border border-archive-border bg-archive-surface px-3.5 py-2 uppercase tracking-wider text-archive-text hover:border-archive-border-strong"
          >
            02. Fastest Deaths
          </a>
          <a
            href="#by-category"
            className="border border-archive-border bg-archive-surface px-3.5 py-2 uppercase tracking-wider text-archive-text hover:border-archive-border-strong"
          >
            03. By Category
          </a>
        </nav>
      </header>

      {/* 01. Most Expensive */}
      <section id="most-expensive" className="scroll-mt-24 space-y-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-2xl font-semibold tracking-tight text-archive-text">
            01. Most Expensive AI Deaths
          </h2>
          <span className="font-mono text-xs text-archive-subtle">
            RANKED BY VERIFIED CAPITAL RAISED (USD)
          </span>
        </div>

        <div className="divide-y divide-archive-border border border-archive-border bg-archive-surface">
          {mostExpensive.map((company, idx) => {
            const pct = Math.max(
              2,
              Math.round(((company.total_raised_usd ?? 0) / maxRaised) * 100)
            );
            return (
              <Link
                key={company.slug}
                href={`/companies/${company.slug}`}
                className="group block p-5 transition-colors hover:bg-archive-elevated"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-baseline gap-4">
                    <span className="w-7 font-mono text-xs text-archive-subtle tabular-nums">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="text-lg font-medium text-archive-text group-hover:text-white">
                          {company.name}
                        </span>
                        <span className="font-mono text-xs text-archive-subtle tabular-nums">
                          {formatYearsSpan(company.founded, company.died)}
                        </span>
                        <StatusBadge status={company.status} />
                      </div>
                      <p className="mt-1 text-xs text-archive-muted">
                        {company.epitaph}
                      </p>
                    </div>
                  </div>

                  <div className="shrink-0 pl-11 sm:pl-0 sm:text-right">
                    <p className="font-mono text-xl font-medium text-archive-text tabular-nums">
                      {formatUsd(company.total_raised_usd)}
                    </p>
                    <p className="font-mono text-[10px] uppercase tracking-wider text-archive-subtle">
                      {CAUSE_LABELS[company.cause_of_death]}
                    </p>
                  </div>
                </div>

                {/* Minimal monochromatic proportion bar */}
                <div className="mt-3 pl-11">
                  <div className="h-1 w-full bg-archive-bg">
                    <div
                      className="h-full bg-zinc-500 transition-colors group-hover:bg-zinc-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 02. Fastest Deaths */}
      <section id="fastest-deaths" className="scroll-mt-24 space-y-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-2xl font-semibold tracking-tight text-archive-text">
            02. Fastest Deaths
          </h2>
          <span className="font-mono text-xs text-archive-subtle">
            SHORTEST LIFESPAN FROM FOUNDING TO SHUTDOWN / PIVOT / ACQUI-HIRE
          </span>
        </div>

        <div className="overflow-x-auto border border-archive-border bg-archive-surface">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-archive-border font-mono text-[10px] uppercase tracking-[0.14em] text-archive-subtle">
                <th className="px-4 py-3">#</th>
                <th className="px-4 py-3">Company</th>
                <th className="px-4 py-3">Lifespan</th>
                <th className="px-4 py-3">Span</th>
                <th className="px-4 py-3 text-right">Raised</th>
                <th className="px-4 py-3">Outcome</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-archive-border text-sm">
              {fastest.map((company, idx) => (
                <tr
                  key={company.slug}
                  className="transition-colors hover:bg-archive-elevated"
                >
                  <td className="px-4 py-3.5 font-mono text-xs text-archive-subtle tabular-nums">
                    {String(idx + 1).padStart(2, "0")}
                  </td>
                  <td className="px-4 py-3.5">
                    <Link
                      href={`/companies/${company.slug}`}
                      className="font-medium text-archive-text hover:underline underline-offset-4"
                    >
                      {company.name}
                    </Link>
                  </td>
                  <td className="px-4 py-3.5 font-mono text-xs font-medium text-archive-text tabular-nums">
                    {formatLifespan(company.lifespan_months)}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-xs text-archive-subtle tabular-nums">
                    {formatYearsSpan(company.founded, company.died)}
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono text-xs text-archive-text tabular-nums">
                    {formatUsd(company.total_raised_usd)}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-xs text-archive-muted">
                    {CAUSE_LABELS[company.cause_of_death]}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 03. By Category */}
      <section id="by-category" className="scroll-mt-24 space-y-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-2xl font-semibold tracking-tight text-archive-text">
            03. Graveyard by Category
          </h2>
          <span className="font-mono text-xs text-archive-subtle">
            GROUPED BY SECTOR & VERIFIED CAPITAL
          </span>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {byCategory.map((group) => (
            <div
              key={group.category}
              className="border border-archive-border bg-archive-surface p-6 space-y-4"
            >
              <div className="flex items-baseline justify-between gap-3 border-b border-archive-border pb-3">
                <div>
                  <h3 className="text-lg font-medium text-archive-text">
                    {CATEGORY_LABELS[group.category]}
                  </h3>
                  <p className="font-mono text-[11px] text-archive-subtle">
                    {group.count} {group.count === 1 ? "entity" : "entities"}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-mono text-lg font-medium text-archive-text tabular-nums">
                    {formatUsd(group.totalRaisedUsd)}
                  </p>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-archive-subtle">
                    Verified Capital
                  </p>
                </div>
              </div>

              <ul className="space-y-2">
                {group.companies.map((c) => (
                  <li
                    key={c.slug}
                    className="flex items-center justify-between gap-3 text-sm"
                  >
                    <Link
                      href={`/companies/${c.slug}`}
                      className="text-archive-muted hover:text-archive-text hover:underline underline-offset-4"
                    >
                      {c.name}
                    </Link>
                    <span className="font-mono text-xs text-archive-subtle tabular-nums">
                      {formatUsd(c.total_raised_usd)} ·{" "}
                      {formatYearsSpan(c.founded, c.died)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
