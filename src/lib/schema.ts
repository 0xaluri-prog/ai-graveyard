import { z } from "zod";
import {
  CAUSES_OF_DEATH,
  COMPANY_CATEGORIES,
  COMPANY_STATUSES,
  TIMELINE_EVENT_TYPES,
} from "@/types/company";

const archiveDateSchema = z
  .string()
  .regex(
    /^\d{4}(-\d{2})?(-\d{2})?$/,
    "Date must be YYYY, YYYY-MM, or YYYY-MM-DD"
  );

const httpUrlSchema = z
  .string()
  .url("Must be a valid URL")
  .refine(
    (value) => value.startsWith("https://") || value.startsWith("http://"),
    "URL must start with http:// or https://"
  );

export const founderSchema = z.object({
  name: z.string().min(2),
  role: z.string().min(2),
  where_now: z.string().min(2),
  where_now_source_url: httpUrlSchema.optional(),
});

export const companyPromiseSchema = z.object({
  summary: z.string().min(10).max(280),
  quote: z.string().min(8).max(500),
  quote_author: z.string().min(2),
  quote_date: archiveDateSchema,
  source_url: httpUrlSchema,
});

export const timelineEventSchema = z.object({
  date: archiveDateSchema,
  type: z.enum(TIMELINE_EVENT_TYPES),
  title: z.string().min(3).max(120),
  detail: z.string().min(10).max(400),
  amount_usd: z.number().nonnegative().nullable().optional(),
  source_url: httpUrlSchema,
});

export const founderQuoteSchema = z.object({
  text: z.string().min(8).max(600),
  author: z.string().min(2),
  date: archiveDateSchema,
  context: z.string().min(3).max(180),
  source_url: httpUrlSchema,
});

export const sourceReferenceSchema = z.object({
  url: httpUrlSchema,
  title: z.string().min(3),
  publisher: z.string().min(2),
  date: archiveDateSchema,
  verifies: z.string().min(3),
});

export const companyRecordSchema = z
  .object({
    name: z.string().min(1).max(80),
    slug: z
      .string()
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be lowercase kebab-case"),
    epitaph: z.string().min(12).max(150),
    founded: archiveDateSchema,
    died: archiveDateSchema.nullable(),
    status: z.enum(COMPANY_STATUSES),
    category: z.enum(COMPANY_CATEGORIES),
    total_raised_usd: z.number().nonnegative().nullable(),
    total_raised_verified: z.boolean(),
    last_valuation_usd: z.number().nonnegative().nullable(),
    last_valuation_verified: z.boolean(),
    investors: z.array(z.string().min(1)),
    founders: z.array(founderSchema).min(1),
    promise: companyPromiseSchema,
    cause_of_death: z.enum(CAUSES_OF_DEATH),
    cause_detail: z.string().min(20).max(800),
    timeline: z.array(timelineEventSchema).min(2),
    quotes: z.array(founderQuoteSchema).min(1),
    sources: z.array(sourceReferenceSchema).min(2),
    verified: z.boolean(),
    added_at: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  })
  .superRefine((record, ctx) => {
    // Rule: no verified number without a backing source URL in sources[]
    if (record.total_raised_verified && record.total_raised_usd === null) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["total_raised_verified"],
        message: "total_raised_verified cannot be true when total_raised_usd is null",
      });
    }

    if (record.last_valuation_verified && record.last_valuation_usd === null) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["last_valuation_verified"],
        message: "last_valuation_verified cannot be true when last_valuation_usd is null",
      });
    }

    if (record.verified && record.sources.length < 2) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["sources"],
        message: "Verified records require at least 2 independent sources",
      });
    }
  });

export const companyDatasetSchema = z.array(companyRecordSchema);
