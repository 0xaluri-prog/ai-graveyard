import type {
  CauseOfDeath,
  CompanyCategory,
  CompanyRecord,
  CompanyStatus,
  TimelineEventType,
} from "@/types/company";

export const CATEGORY_LABELS: Record<CompanyCategory, string> = {
  "ai-hardware": "AI Hardware",
  "assistants-companions": "Assistants & Companions",
  "agents-automation": "Agents & Automation",
  "foundation-models": "Foundation Models",
  "generative-media": "Generative Media",
  "autonomous-robotics": "Autonomous & Robotics",
  "search-consumer": "Search & Consumer",
  "enterprise-vertical": "Enterprise & Vertical AI",
};

export const STATUS_LABELS: Record<CompanyStatus, string> = {
  dead: "Shut Down",
  zombie: "Zombie",
  pivoted: "Pivoted",
  acquired: "Acquired / Acqui-hired",
};

export const CAUSE_LABELS: Record<CauseOfDeath, string> = {
  ran_out_of_money: "Ran out of money",
  "acqui-hired": "Acqui-hired",
  product_didnt_work: "Product didn't work",
  regulation: "Regulation & safety",
  founder_left: "Founder departed",
  pivot: "Forced pivot",
  unknown: "Unknown",
};

export const TIMELINE_TYPE_LABELS: Record<TimelineEventType, string> = {
  founded: "Founded",
  funding: "Funding",
  launch: "Launch",
  promise: "Promise",
  crisis: "Crisis",
  shutdown: "Shutdown",
  pivot: "Pivot",
  acquisition: "Acquisition",
};

export function formatUsd(amount: number | null | undefined): string {
  if (amount === null || amount === undefined) {
    return "Undisclosed";
  }
  if (amount >= 1_000_000_000) {
    const billions = amount / 1_000_000_000;
    return `$${billions >= 10 ? billions.toFixed(1) : billions.toFixed(2).replace(/\.00$/, "").replace(/(\.\d)0$/, "$1")}B`;
  }
  if (amount >= 1_000_000) {
    const millions = amount / 1_000_000;
    return `$${millions >= 100 ? Math.round(millions) : millions.toFixed(1).replace(/\.0$/, "")}M`;
  }
  if (amount >= 1_000) {
    return `$${Math.round(amount / 1_000)}K`;
  }
  return `$${amount.toLocaleString("en-US")}`;
}

export function extractYear(dateStr: string | null | undefined): number | null {
  if (!dateStr) return null;
  const match = dateStr.match(/^(\d{4})/);
  return match ? Number(match[1]) : null;
}

export function parseArchiveDateToMonths(dateStr: string | null | undefined): number | null {
  if (!dateStr) return null;
  const parts = dateStr.split("-").map(Number);
  const year = parts[0];
  const month = parts[1] || 6; // Mid-year midpoint when only year is known
  if (!year || Number.isNaN(year)) return null;
  return year * 12 + (month - 1);
}

export function getLifespanMonths(company: Pick<CompanyRecord, "founded" | "died">): number | null {
  const start = parseArchiveDateToMonths(company.founded);
  const end = parseArchiveDateToMonths(company.died);
  if (start === null || end === null || end < start) return null;
  return Math.max(1, end - start);
}

export function formatLifespan(months: number | null): string {
  if (months === null) return "Ongoing / Unknown";
  const years = Math.floor(months / 12);
  const remMonths = months % 12;
  if (years === 0) return `${remMonths} mo`;
  if (remMonths === 0) return `${years} yr`;
  return `${years} yr ${remMonths} mo`;
}

export function formatYearsSpan(founded: string, died: string | null): string {
  const startYear = extractYear(founded) ?? "?";
  const endYear = extractYear(died);
  return `${startYear} — ${endYear ?? "Present"}`;
}

export function formatArchiveDate(dateStr: string | null | undefined): string {
  if (!dateStr) return "Present";
  const parts = dateStr.split("-");
  if (parts.length === 1) return parts[0];
  const monthNames = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ];
  const year = parts[0];
  const monthIdx = Number(parts[1]) - 1;
  const month = monthNames[monthIdx] ?? parts[1];
  if (parts.length === 3) {
    return `${month} ${Number(parts[2])}, ${year}`;
  }
  return `${month} ${year}`;
}
