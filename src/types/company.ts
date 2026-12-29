export const COMPANY_STATUSES = [
  "dead",
  "zombie",
  "pivoted",
  "acquired",
] as const;

export type CompanyStatus = (typeof COMPANY_STATUSES)[number];

export const CAUSES_OF_DEATH = [
  "ran_out_of_money",
  "acqui-hired",
  "product_didnt_work",
  "regulation",
  "founder_left",
  "pivot",
  "unknown",
] as const;

export type CauseOfDeath = (typeof CAUSES_OF_DEATH)[number];

export const COMPANY_CATEGORIES = [
  "ai-hardware",
  "assistants-companions",
  "agents-automation",
  "foundation-models",
  "generative-media",
  "autonomous-robotics",
  "search-consumer",
  "enterprise-vertical",
] as const;

export type CompanyCategory = (typeof COMPANY_CATEGORIES)[number];

export const TIMELINE_EVENT_TYPES = [
  "founded",
  "funding",
  "launch",
  "promise",
  "crisis",
  "shutdown",
  "pivot",
  "acquisition",
] as const;

export type TimelineEventType = (typeof TIMELINE_EVENT_TYPES)[number];

export interface Founder {
  name: string;
  role: string;
  where_now: string;
  where_now_source_url?: string;
}

export interface CompanyPromise {
  summary: string;
  quote: string;
  quote_author: string;
  quote_date: string;
  source_url: string;
}

export interface TimelineEvent {
  date: string;
  type: TimelineEventType;
  title: string;
  detail: string;
  amount_usd?: number | null;
  source_url: string;
}

export interface FounderQuote {
  text: string;
  author: string;
  date: string;
  context: string;
  source_url: string;
}

export interface SourceReference {
  url: string;
  title: string;
  publisher: string;
  date: string;
  verifies: string;
}

export interface CompanyRecord {
  name: string;
  slug: string;
  epitaph: string;
  founded: string;
  died: string | null;
  status: CompanyStatus;
  category: CompanyCategory;
  total_raised_usd: number | null;
  total_raised_verified: boolean;
  last_valuation_usd: number | null;
  last_valuation_verified: boolean;
  investors: string[];
  founders: Founder[];
  promise: CompanyPromise;
  cause_of_death: CauseOfDeath;
  cause_detail: string;
  timeline: TimelineEvent[];
  quotes: FounderQuote[];
  sources: SourceReference[];
  verified: boolean;
  added_at: string;
}
