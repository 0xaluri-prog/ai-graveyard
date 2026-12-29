import Link from "next/link";
import { SITE_CONFIG } from "@/lib/site";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-archive-border bg-archive-bg">
      <div className="mx-auto max-w-6xl px-6 py-12">
        <div className="grid gap-8 md:grid-cols-3">
          <div className="space-y-3">
            <p className="text-xs font-semibold tracking-[0.16em] uppercase text-archive-text">
              AI Graveyard
            </p>
            <p className="text-sm leading-relaxed text-archive-muted">
              A dry public archive documenting defunct, acqui-hired, pivoted, and
              zombie AI companies. Every figure requires a primary or reputable
              secondary source.
            </p>
          </div>

          <div className="space-y-3">
            <p className="font-mono text-[11px] tracking-[0.14em] uppercase text-archive-subtle">
              Editorial Standard
            </p>
            <p className="text-sm leading-relaxed text-archive-muted">
              No number without a citation. Unverified entries are labeled{" "}
              <span className="font-mono text-xs text-archive-text">UNVERIFIED</span>{" "}
              and excluded from aggregate totals and leaderboards.
            </p>
          </div>

          <div className="space-y-3 md:text-right">
            <p className="font-mono text-[11px] tracking-[0.14em] uppercase text-archive-subtle">
              Index & Feeds
            </p>
            <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-archive-muted md:justify-end">
              <Link href="/" className="hover:text-archive-text transition-colors">
                Catalog
              </Link>
              <Link href="/rankings" className="hover:text-archive-text transition-colors">
                Rankings
              </Link>
              <Link href="/submit" className="hover:text-archive-text transition-colors">
                Submit entry
              </Link>
              <Link href="/rss.xml" className="hover:text-archive-text transition-colors">
                RSS
              </Link>
              <a
                href={`https://github.com/${SITE_CONFIG.githubRepo}`}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-archive-text transition-colors"
              >
                GitHub
              </a>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-archive-border pt-6 text-xs text-archive-subtle sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono">
            PUBLIC LEDGER — CORRECTIONS VIA GITHUB PULL REQUEST
          </p>
          <p className="font-mono">
            DATA FORMAT: JSON · STATIC ARCHIVE
          </p>
        </div>
      </div>
    </footer>
  );
}
