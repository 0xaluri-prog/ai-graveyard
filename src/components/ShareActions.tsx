"use client";

import { useState } from "react";
import { Check, Copy, Share2 } from "@/components/Icons";

interface ShareActionsProps {
  shareText: string;
  url: string;
}

export function ShareActions({ shareText, url }: ShareActionsProps) {
  const [copied, setCopied] = useState(false);

  const xUrl = `https://x.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(url)}`;

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored in restricted clipboard environments
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <a
        href={xUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 border border-archive-border bg-archive-surface px-3.5 py-2 font-mono text-xs uppercase tracking-wider text-archive-text transition-colors hover:border-archive-border-strong hover:bg-archive-elevated"
      >
        <Share2 className="h-3.5 w-3.5" />
        <span>Share on X</span>
      </a>
      <button
        type="button"
        onClick={copyLink}
        className="inline-flex items-center gap-2 border border-archive-border bg-archive-bg px-3.5 py-2 font-mono text-xs uppercase tracking-wider text-archive-muted transition-colors hover:border-archive-border-strong hover:text-archive-text"
      >
        {copied ? (
          <>
            <Check className="h-3.5 w-3.5 text-archive-text" />
            <span className="text-archive-text">Copied</span>
          </>
        ) : (
          <>
            <Copy className="h-3.5 w-3.5" />
            <span>Copy link</span>
          </>
        )}
      </button>
    </div>
  );
}
