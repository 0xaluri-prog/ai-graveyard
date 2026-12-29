import Link from "next/link";
import { Rss } from "@/components/Icons";

const NAV_ITEMS = [
  { href: "/", label: "Archive" },
  { href: "/rankings", label: "Rankings" },
  { href: "/submit", label: "Submit" },
];

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-archive-border bg-archive-bg/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <Link
          href="/"
          className="group flex items-baseline gap-3 text-archive-text transition-colors hover:text-white"
        >
          <span className="font-mono text-xs tracking-[0.22em] uppercase text-archive-muted group-hover:text-archive-text">
            †
          </span>
          <span className="text-sm font-semibold tracking-[0.16em] uppercase">
            AI Graveyard
          </span>
          <span className="hidden sm:inline font-mono text-[11px] text-archive-subtle">
            ARCHIVE v1
          </span>
        </Link>

        <nav className="flex items-center gap-6">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-xs font-medium tracking-[0.1em] uppercase text-archive-muted transition-colors hover:text-archive-text"
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/rss.xml"
            title="RSS Feed of New Burials"
            className="inline-flex items-center gap-1.5 border border-archive-border px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider text-archive-muted transition-colors hover:border-archive-border-strong hover:text-archive-text"
          >
            <Rss className="h-3 w-3" />
            <span>RSS</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
