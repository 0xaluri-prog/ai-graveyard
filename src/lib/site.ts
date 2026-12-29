export const SITE_CONFIG = {
  name: "AI Graveyard",
  shortName: "AI Graveyard",
  tagline: "An archival ledger of defunct, acqui-hired, pivoted, and zombie AI companies.",
  description:
    "Publicly sourced archive of dead, pivoted, and acqui-hired AI startups: capital raised, promises made, cause of death, and where the founders went.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://aigraveyard.com",
  githubRepo:
    process.env.NEXT_PUBLIC_GITHUB_REPO || "0xaluri-prog/ai-graveyard",
  twitterHandle: "@aigraveyard",
} as const;
