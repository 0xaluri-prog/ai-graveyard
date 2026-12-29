import { ImageResponse } from "next/og";
import { getArchiveStats } from "@/lib/companies";
import { formatUsd } from "@/lib/format";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default function OpenGraphImage() {
  const stats = getArchiveStats();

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
          padding: "64px",
          fontFamily: "system-ui, sans-serif",
          border: "1px solid #26262c",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: "1px solid #26262c",
            paddingBottom: "24px",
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
            † AI GRAVEYARD · PUBLIC LEDGER
          </span>
          <span
            style={{
              fontSize: 18,
              color: "#71717a",
              letterSpacing: "0.1em",
            }}
          >
            SOURCED ARCHIVE
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div
            style={{
              fontSize: 82,
              fontWeight: 700,
              letterSpacing: "-0.03em",
              lineHeight: 1.02,
            }}
          >
            AI Graveyard
          </div>
          <div
            style={{
              fontSize: 28,
              color: "#a1a1aa",
              lineHeight: 1.4,
              maxWidth: "920px",
            }}
          >
            Public archive of defunct, acqui-hired, pivoted, and zombie AI
            companies. Every figure verified by source.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            gap: "64px",
            borderTop: "1px solid #26262c",
            paddingTop: "32px",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            <span style={{ fontSize: 16, color: "#71717a", letterSpacing: "0.14em" }}>
              VERIFIED CAPITAL LOGGED
            </span>
            <span style={{ fontSize: 44, fontWeight: 600 }}>
              {formatUsd(stats.totalCapitalUsd)}
            </span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            <span style={{ fontSize: 16, color: "#71717a", letterSpacing: "0.14em" }}>
              ARCHIVED COMPANIES
            </span>
            <span style={{ fontSize: 44, fontWeight: 600 }}>
              {stats.totalCompanies}
            </span>
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
