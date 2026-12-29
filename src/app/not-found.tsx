import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-4xl px-6 py-28 text-center space-y-6">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-archive-subtle">
        404 · Record Not Found
      </p>
      <h1 className="text-4xl font-semibold tracking-tight text-archive-text">
        No tombstone at this address.
      </h1>
      <p className="mx-auto max-w-md text-sm leading-relaxed text-archive-muted">
        The requested company record does not exist in the archive yet, or the
        slug has moved.
      </p>
      <div className="flex items-center justify-center gap-4 pt-2">
        <Link
          href="/"
          className="border border-archive-text bg-archive-text px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-archive-bg hover:bg-white"
        >
          Return to Archive
        </Link>
        <Link
          href="/submit"
          className="border border-archive-border px-5 py-2.5 font-mono text-xs uppercase tracking-wider text-archive-muted hover:border-archive-border-strong hover:text-archive-text"
        >
          Submit Company
        </Link>
      </div>
    </div>
  );
}
