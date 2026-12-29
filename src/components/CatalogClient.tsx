"use client";

import { useMemo, useState } from "react";
import Fuse from "fuse.js";
import { Search, RotateCcw, ArrowUpDown } from "@/components/Icons";
import type {
  CauseOfDeath,
  CompanyCategory,
  CompanyRecord,
  CompanyStatus,
} from "@/types/company";
import {
  CATEGORY_LABELS,
  CAUSE_LABELS,
  STATUS_LABELS,
  extractYear,
  getLifespanMonths,
} from "@/lib/format";
import { TombstoneCard } from "@/components/TombstoneCard";

type FundingRange = "all" | "under-50m" | "50m-250m" | "250m-1b" | "over-1b" | "undisclosed";
type SortBy = "raised-desc" | "died-desc" | "lifespan-asc" | "name-asc";

interface CatalogClientProps {
  companies: CompanyRecord[];
  deathYears: number[];
}

export function CatalogClient({ companies, deathYears }: CatalogClientProps) {
  const [query, setQuery] = useState("");
  const [selectedYear, setSelectedYear] = useState<string>("all");
  const [selectedFunding, setSelectedFunding] = useState<FundingRange>("all");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedCause, setSelectedCause] = useState<string>("all");
  const [selectedStatus, setSelectedStatus] = useState<string>("all");
  const [sortBy, setSortBy] = useState<SortBy>("raised-desc");

  const fuse = useMemo(
    () =>
      new Fuse(companies, {
        keys: [
          { name: "name", weight: 0.45 },
          { name: "founders.name", weight: 0.25 },
          { name: "epitaph", weight: 0.15 },
          { name: "investors", weight: 0.1 },
          { name: "category", weight: 0.05 },
        ],
        threshold: 0.32,
        ignoreLocation: true,
      }),
    [companies]
  );

  const filteredCompanies = useMemo(() => {
    const baseList = query.trim()
      ? fuse.search(query.trim()).map((r) => r.item)
      : companies;

    const filtered = baseList.filter((company) => {
      if (selectedYear !== "all") {
        const diedYear = extractYear(company.died);
        if (selectedYear === "ongoing") {
          if (diedYear !== null) return false;
        } else if (String(diedYear) !== selectedYear) {
          return false;
        }
      }

      if (selectedFunding !== "all") {
        const raised = company.total_raised_usd;
        if (selectedFunding === "undisclosed") {
          if (raised !== null) return false;
        } else if (raised === null) {
          return false;
        } else if (selectedFunding === "under-50m" && raised >= 50_000_000) {
          return false;
        } else if (
          selectedFunding === "50m-250m" &&
          (raised < 50_000_000 || raised >= 250_000_000)
        ) {
          return false;
        } else if (
          selectedFunding === "250m-1b" &&
          (raised < 250_000_000 || raised >= 1_000_000_000)
        ) {
          return false;
        } else if (selectedFunding === "over-1b" && raised < 1_000_000_000) {
          return false;
        }
      }

      if (selectedCategory !== "all" && company.category !== selectedCategory) {
        return false;
      }

      if (selectedCause !== "all" && company.cause_of_death !== selectedCause) {
        return false;
      }

      if (selectedStatus !== "all" && company.status !== selectedStatus) {
        return false;
      }

      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === "raised-desc") {
        return (b.total_raised_usd ?? -1) - (a.total_raised_usd ?? -1);
      }
      if (sortBy === "died-desc") {
        return (b.died ?? "0000").localeCompare(a.died ?? "0000");
      }
      if (sortBy === "lifespan-asc") {
        const aLife = getLifespanMonths(a) ?? Number.MAX_SAFE_INTEGER;
        const bLife = getLifespanMonths(b) ?? Number.MAX_SAFE_INTEGER;
        return aLife - bLife;
      }
      return a.name.localeCompare(b.name);
    });
  }, [
    companies,
    fuse,
    query,
    selectedYear,
    selectedFunding,
    selectedCategory,
    selectedCause,
    selectedStatus,
    sortBy,
  ]);

  const hasActiveFilters =
    query.trim() !== "" ||
    selectedYear !== "all" ||
    selectedFunding !== "all" ||
    selectedCategory !== "all" ||
    selectedCause !== "all" ||
    selectedStatus !== "all";

  function resetFilters() {
    setQuery("");
    setSelectedYear("all");
    setSelectedFunding("all");
    setSelectedCategory("all");
    setSelectedCause("all");
    setSelectedStatus("all");
    setSortBy("raised-desc");
  }

  return (
    <section className="space-y-8">
      {/* Search + Controls bar */}
      <div className="border border-archive-border bg-archive-surface p-5 space-y-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-archive-subtle" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by company name, founder, or investor..."
              aria-label="Search companies or founders"
              className="w-full border border-archive-border bg-archive-bg py-2.5 pl-10 pr-4 text-sm text-archive-text placeholder:text-archive-subtle focus:border-archive-border-strong focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2">
            <ArrowUpDown className="h-3.5 w-3.5 text-archive-subtle shrink-0" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortBy)}
              aria-label="Sort entries"
              className="border border-archive-border bg-archive-bg px-3 py-2.5 font-mono text-xs text-archive-text focus:border-archive-border-strong focus:outline-none"
            >
              <option value="raised-desc">Sort: Capital Raised</option>
              <option value="died-desc">Sort: Most Recent Exit/Death</option>
              <option value="lifespan-asc">Sort: Shortest Lifespan</option>
              <option value="name-asc">Sort: Alphabetical</option>
            </select>
          </div>
        </div>

        {/* Filter dropdowns */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          <label className="space-y-1">
            <span className="block font-mono text-[10px] uppercase tracking-[0.12em] text-archive-subtle">
              Year
            </span>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="w-full border border-archive-border bg-archive-bg px-2.5 py-2 text-xs text-archive-text focus:border-archive-border-strong focus:outline-none"
            >
              <option value="all">All years</option>
              {deathYears.map((y) => (
                <option key={y} value={String(y)}>
                  {y}
                </option>
              ))}
              <option value="ongoing">Ongoing / Zombie</option>
            </select>
          </label>

          <label className="space-y-1">
            <span className="block font-mono text-[10px] uppercase tracking-[0.12em] text-archive-subtle">
              Capital Raised
            </span>
            <select
              value={selectedFunding}
              onChange={(e) => setSelectedFunding(e.target.value as FundingRange)}
              className="w-full border border-archive-border bg-archive-bg px-2.5 py-2 text-xs text-archive-text focus:border-archive-border-strong focus:outline-none"
            >
              <option value="all">Any amount</option>
              <option value="over-1b">$1B+</option>
              <option value="250m-1b">$250M – $1B</option>
              <option value="50m-250m">$50M – $250M</option>
              <option value="under-50m">Under $50M</option>
              <option value="undisclosed">Undisclosed</option>
            </select>
          </label>

          <label className="space-y-1">
            <span className="block font-mono text-[10px] uppercase tracking-[0.12em] text-archive-subtle">
              Category
            </span>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full border border-archive-border bg-archive-bg px-2.5 py-2 text-xs text-archive-text focus:border-archive-border-strong focus:outline-none"
            >
              <option value="all">All categories</option>
              {(Object.keys(CATEGORY_LABELS) as CompanyCategory[]).map((cat) => (
                <option key={cat} value={cat}>
                  {CATEGORY_LABELS[cat]}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1">
            <span className="block font-mono text-[10px] uppercase tracking-[0.12em] text-archive-subtle">
              Cause of Death
            </span>
            <select
              value={selectedCause}
              onChange={(e) => setSelectedCause(e.target.value)}
              className="w-full border border-archive-border bg-archive-bg px-2.5 py-2 text-xs text-archive-text focus:border-archive-border-strong focus:outline-none"
            >
              <option value="all">All causes</option>
              {(Object.keys(CAUSE_LABELS) as CauseOfDeath[]).map((cause) => (
                <option key={cause} value={cause}>
                  {CAUSE_LABELS[cause]}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1 col-span-2 sm:col-span-1">
            <span className="block font-mono text-[10px] uppercase tracking-[0.12em] text-archive-subtle">
              Status
            </span>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full border border-archive-border bg-archive-bg px-2.5 py-2 text-xs text-archive-text focus:border-archive-border-strong focus:outline-none"
            >
              <option value="all">All statuses</option>
              {(Object.keys(STATUS_LABELS) as CompanyStatus[]).map((status) => (
                <option key={status} value={status}>
                  {STATUS_LABELS[status]}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Result counter & reset */}
        <div className="flex items-center justify-between border-t border-archive-border/60 pt-3 font-mono text-xs text-archive-subtle">
          <span>
            SHOWING {filteredCompanies.length} OF {companies.length} RECORDS
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 text-archive-muted transition-colors hover:text-archive-text"
            >
              <RotateCcw className="h-3 w-3" />
              <span>RESET FILTERS</span>
            </button>
          )}
        </div>
      </div>

      {/* Tombstone Grid */}
      {filteredCompanies.length > 0 ? (
        <div className="grid gap-5 md:grid-cols-2">
          {filteredCompanies.map((company) => (
            <TombstoneCard key={company.slug} company={company} />
          ))}
        </div>
      ) : (
        <div className="border border-archive-border bg-archive-surface px-6 py-16 text-center">
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-archive-subtle">
            No matching records
          </p>
          <p className="mt-2 text-sm text-archive-muted">
            Adjust search terms or clear active filters to browse the full archive.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 border border-archive-border px-4 py-2 font-mono text-xs uppercase tracking-wider text-archive-text transition-colors hover:border-archive-border-strong hover:bg-archive-elevated"
          >
            Reset all filters
          </button>
        </div>
      )}
    </section>
  );
}
