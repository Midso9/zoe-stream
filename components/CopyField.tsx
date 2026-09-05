"use client";

import { useState } from "react";

export default function CopyField({
  label,
  value,
  isLink,
}: {
  label: string;
  value: string;
  isLink?: boolean;
}) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Presse-papier indisponible (rare) - on ignore silencieusement.
    }
  }

  return (
    <div className="flex items-center justify-between gap-3">
      <span className="shrink-0 text-muted">{label}</span>
      <div className="flex min-w-0 items-center gap-2">
        {isLink ? (
          <a
            href={value}
            target="_blank"
            rel="noopener noreferrer"
            className="truncate text-signal hover:underline"
          >
            {value}
          </a>
        ) : (
          <span className="truncate text-paper">{value}</span>
        )}
        <button
          type="button"
          onClick={handleCopy}
          aria-label={`Copier ${label}`}
          className="shrink-0 rounded-full border border-line p-1.5 text-muted transition-colors hover:border-signal hover:text-signal"
        >
          {copied ? (
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M2.5 7.5L5.5 10.5L11.5 3.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          ) : (
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <rect x="4.5" y="4.5" width="7.5" height="7.5" rx="1.2" stroke="currentColor" strokeWidth="1.3" />
              <path d="M2 9.5V2.7C2 2.3 2.3 2 2.7 2H9.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
            </svg>
          )}
        </button>
      </div>
    </div>
  );
}
