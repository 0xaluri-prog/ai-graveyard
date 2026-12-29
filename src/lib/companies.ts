import companiesRaw from "../../data/companies.json";
import { companyDatasetSchema } from "@/lib/schema";
import { extractYear, getLifespanMonths } from "@/lib/format";
import type {
  CauseOfDeath,
  CompanyCategory,
  CompanyRecord,
  CompanyStatus,
} from "@/types/company";

let cachedCompanies: CompanyRecord[] | null = null;

export function getAllCompanies(): CompanyRecord[] {
  if (cachedCompanies) return cachedCompanies;
  const parsed = companyDatasetSchema.parse(companiesRaw);
  cachedCompanies = parsed.sort((a, b) => {
    const aRaised = a.verified && a.total_raised_verified ? (a.total_raised_usd ?? -1) : -1;
    const bRaised = b.verified && b.total_raised_verified ? (b.total_raised_usd ?? -1) : -1;
    return bRaised - aRaised;
  });
  return cachedCompanies;
}

export function getCompanyBySlug(slug: string): CompanyRecord | undefined {
  return getAllCompanies().find((c) => c.slug === slug);
}

export function getAllSlugs(): string[] {
  return getAllCompanies().map((c) => c.slug);
}

/**
 * Only verified companies are eligible for rankings and aggregate financial totals.
 */
export function getVerifiedCompanies(): CompanyRecord[] {
  return getAllCompanies().filter((c) => c.verified);
}

export function getMostExpensiveDeaths(limit = 20): CompanyRecord[] {
  return getVerifiedCompanies()
    .filter((c) => c.total_raised_verified && c.total_raised_usd !== null && c.total_raised_usd > 0)
    .sort((a, b) => (b.total_raised_usd ?? 0) - (a.total_raised_usd ?? 0))
    .slice(0, limit);
}

export function getFastestDeaths(limit = 20): Array<CompanyRecord & { lifespan_months: number }> {
  return getVerifiedCompanies()
    .map((c) => ({
      ...c,
      lifespan_months: getLifespanMonths(c),
    }))
    .filter((c): c is CompanyRecord & { lifespan_months: number } => c.lifespan_months !== null)
    .sort((a, b) => a.lifespan_months - b.lifespan_months)
    .slice(0, limit);
}

export interface CategoryBreakdown {
  category: CompanyCategory;
  count: number;
  verifiedCount: number;
  totalRaisedUsd: number;
  companies: CompanyRecord[];
}

export function getGraveyardByCategory(): CategoryBreakdown[] {
  const all = getAllCompanies();
  const map = new Map<CompanyCategory, CompanyRecord[]>();

  for (const company of all) {
    const list = map.get(company.category) ?? [];
    list.push(company);
    map.set(company.category, list);
  }

  return Array.from(map.entries())
    .map(([category, companies]) => {
      const verifiedCompanies = companies.filter((c) => c.verified);
      const totalRaisedUsd = verifiedCompanies.reduce(
        (sum, c) => sum + (c.total_raised_verified && c.total_raised_usd ? c.total_raised_usd : 0),
        0
      );
      return {
        category,
        count: companies.length,
        verifiedCount: verifiedCompanies.length,
        totalRaisedUsd,
        companies: companies.sort(
          (a, b) => (b.total_raised_usd ?? 0) - (a.total_raised_usd ?? 0)
        ),
      };
    })
    .sort((a, b) => b.totalRaisedUsd - a.totalRaisedUsd);
}

export function getArchiveStats() {
  const all = getAllCompanies();
  const verified = all.filter((c) => c.verified);
  const totalCapitalUsd = verified.reduce(
    (sum, c) => sum + (c.total_raised_verified && c.total_raised_usd ? c.total_raised_usd : 0),
    0
  );

  const byStatus: Record<CompanyStatus, number> = {
    dead: 0,
    zombie: 0,
    pivoted: 0,
    acquired: 0,
  };
  const byCause: Partial<Record<CauseOfDeath, number>> = {};

  for (const c of all) {
    byStatus[c.status] += 1;
    byCause[c.cause_of_death] = (byCause[c.cause_of_death] ?? 0) + 1;
  }

  const deathYears = Array.from(
    new Set(
      all
        .map((c) => extractYear(c.died))
        .filter((y): y is number => y !== null)
    )
  ).sort((a, b) => b - a);

  const lifespans = verified
    .map((c) => getLifespanMonths(c))
    .filter((m): m is number => m !== null);
  const medianLifespanMonths =
    lifespans.length > 0
      ? lifespans.sort((a, b) => a - b)[Math.floor(lifespans.length / 2)]
      : null;

  return {
    totalCompanies: all.length,
    verifiedCompanies: verified.length,
    unverifiedCompanies: all.length - verified.length,
    totalCapitalUsd,
    byStatus,
    byCause,
    deathYears,
    medianLifespanMonths,
  };
}

export function getRecentBurials(limit = 20): CompanyRecord[] {
  return [...getAllCompanies()]
    .sort((a, b) => {
      const addedDiff = b.added_at.localeCompare(a.added_at);
      if (addedDiff !== 0) return addedDiff;
      return (b.died ?? "0000").localeCompare(a.died ?? "0000");
    })
    .slice(0, limit);
}
