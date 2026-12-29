import { ImageResponse } from "next/og";
import { getAllSlugs, getCompanyBySlug } from "@/lib/companies";
import {
  CAUSE_LABELS,
  STATUS_LABELS,
  formatUsd,
  formatYearsSpan,
} from "@/lib/format";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export function generateStaticParams() {
  return getAllSlugs().map((slug) => ({ slug }));
}

export default async function CompanyOgImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const company = getCompanyBySlug(slug);

  if (!company) {
    return new ImageResponse(
      (
        <div
          style={{
            width: "100%",
            height: "100%",
            backgroundColor: "#09090b",
            color: "#f4f4f5",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 48,
          }}
        >
          AI Graveyard
        </div>
      ),
      { ...size }
    );
  }

  const years = formatYearsSpan(company.founded, company.died);
  const raised =
    company.total_raised_verified && company.total_raised_usd !== null
      ? formatUsd(company.total_raised_usd)
      : "UNDISCLOSED";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          backgroundColor: "#09090b",
          color: "#f4f4f5",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "60px 64px",
          fontFamily: "system-ui, sans-serif",
          border: "1px solid #26262c",
        }}
      >
        {/* Top strip */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: "1px solid #26262c",
            paddingBottom: "22px",
          }}
        >
          <span
            style={{
              fontSize: 20,
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              color: "#a1a1aa",
            }}
          >
            † AI GRAVEYARD
          </span>
          <div style={{ display: "flex", gap: "18px", alignItems: "center" }}>
            <span
              style={{
                fontSize: 20,
                color: "#a1a1aa",
                letterSpacing: "0.1em",
              }}
            >
              {years}
            </span>
            <span
              style={{
                fontSize: 16,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                border: "1px solid #3a3a44",
                padding: "6px 14px",
                color: "#e4e4e7",
              }}
            >
              {STATUS_LABELS[company.status]}
            </span>
          </div>
        </div>

        {/* Center tombstone */}
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div
            style={{
              fontSize: 80,
              fontWeight: 700,
              letterSpacing: "-0.03em",
              lineHeight: 1.05,
            }}
          >
            {company.name}
          </div>
          <div
            style={{
              fontSize: 28,
              color: "#a1a1aa",
              lineHeight: 1.4,
              maxWidth: "1000px",
            }}
          >
            {company.epitaph}
          </div>
        </div>

        {/* Bottom ledger */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            borderTop: "1px solid #26262c",
            paddingTop: "28px",
          }}
        >
          <div style={{ display: "flex", gap: "56px" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
              <span
                style={{
                  fontSize: 15,
                  color: "#71717a",
                  letterSpacing: "0.14em",
                }}
              >
                TOTAL RAISED
              </span>
              <span style={{ fontSize: 44, fontWeight: 600 }}>{raised}</span>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
              <span
                style={{
                  fontSize: 15,
                  color: "#71717a",
                  letterSpacing: "0.14em",
                }}
              >
                CAUSE OF DEATH
              </span>
              <span style={{ fontSize: 30, fontWeight: 500, color: "#d4d4d8" }}>
                {CAUSE_LABELS[company.cause_of_death]}
              </span>
            </div>
          </div>

          <span style={{ fontSize: 18, color: "#71717a" }}>
            {company.sources.length} VERIFIED SOURCES
          </span>
        </div>
      </div>
    ),
    { ...size }
  );
}
