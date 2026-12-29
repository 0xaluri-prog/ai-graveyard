# AI Graveyard

A dry, source-backed public archive of defunct, acqui-hired, pivoted, and zombie AI companies — what they raised, what they promised, why they ended, and where the founders went.

## Features (MVP v1)

- **100-Company Archival Dataset** (`data/companies.json`) — 100 documented AI startups (96 verified, 4 explicitly flagged `unverified`, $37.46B+ in verified capital logged).
- **Catalog & Filters** (`/`) — Dark archival tombstone cards with client-side fuzzy search (`Fuse.js`) by company, founder, or investor, plus filters for year, capital raised, category, cause of death, and status.
- **Company Dossiers** (`/companies/[slug]`) — Statically generated (SSG) pages featuring key figures, core promise with verbatim quote, postmortem, chronological timeline, founder outcomes, on-the-record quotes, and numbered sources.
- **Rankings** (`/rankings`) — Most Expensive AI Deaths, Fastest Deaths, and Graveyard by Category. Only `verified: true` records with sourced numbers appear in leaderboards.
- **Moderation Queue Form** (`/submit`) — Client-side validated submission form enforcing the "no number without a source" rule; outputs a pre-filled GitHub Issue link and copyable JSON for direct Pull Requests against `data/companies.json`.
- **SEO, OG Images & Feeds** — Auto-generated OpenGraph tombstone cards (`1200×630`) per company via `next/og`, `sitemap.xml`, `robots.txt`, and an RSS 2.0 feed of new burials at `/rss.xml`.

## Editorial Rules

1. **No figure without a source.** Every funding total, valuation, quote, and timeline event must reference a verifiable primary or reputable secondary source.
2. **Unverified exclusion.** Records with `verified: false` display an `UNVERIFIED` badge and are automatically excluded from aggregate capital totals and rankings.

## Local Development

> Requires Node.js `>= 18.18` (tested on Node 24).

```bash
npm install
npm run validate:data
npm run dev
```

## Production Build & Checks

```bash
npm run validate:data
npm run typecheck
npm run build
```

## Adding a Company

1. Edit `data/companies.json` (or generate a validated draft at `/submit`).
2. Run `npm run validate:data` to verify schema compliance, unique slugs, and citation rules.
3. Commit and open a Pull Request.
