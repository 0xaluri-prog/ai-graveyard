import { getRecentBurials } from "@/lib/companies";
import { CAUSE_LABELS, formatUsd, formatYearsSpan } from "@/lib/format";
import { SITE_CONFIG } from "@/lib/site";

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const burials = getRecentBurials(50);

  const itemsXml = burials
    .map((company) => {
      const link = `${SITE_CONFIG.url}/companies/${company.slug}`;
      const years = formatYearsSpan(company.founded, company.died);
      const raised =
        company.total_raised_verified && company.total_raised_usd !== null
          ? formatUsd(company.total_raised_usd)
          : "Undisclosed";
      const title = `${company.name} (${years}) — ${raised} raised`;
      const description = `${company.epitaph} Cause: ${CAUSE_LABELS[company.cause_of_death]}. ${company.sources.length} sources archived.`;
      const pubDate = new Date(`${company.added_at}T12:00:00Z`).toUTCString();

      return [
        "    <item>",
        `      <title>${escapeXml(title)}</title>`,
        `      <link>${escapeXml(link)}</link>`,
        `      <guid isPermaLink="true">${escapeXml(link)}</guid>`,
        `      <pubDate>${pubDate}</pubDate>`,
        `      <description>${escapeXml(description)}</description>`,
        "    </item>",
      ].join("\n");
    })
    .join("\n");

  const rssXml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    "  <channel>",
    `    <title>${escapeXml(SITE_CONFIG.name)} — New Burials</title>`,
    `    <link>${escapeXml(SITE_CONFIG.url)}</link>`,
    `    <description>${escapeXml(SITE_CONFIG.description)}</description>`,
    "    <language>en-us</language>",
    `    <atom:link href="${escapeXml(SITE_CONFIG.url)}/rss.xml" rel="self" type="application/rss+xml" />`,
    `    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>`,
    itemsXml,
    "  </channel>",
    "</rss>",
  ].join("\n");

  return new Response(rssXml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
