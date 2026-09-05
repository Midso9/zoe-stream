"use client";

import { useEffect, useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { createClient } from "@/lib/supabase/client";

export default function Header() {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const supabase = createClient();

    supabase.auth.getUser().then(({ data }) => {
      setEmail(data.user?.email ?? null);
      setLoaded(true);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setEmail(session?.user?.email ?? null);
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  const links = [
    { href: "#chaines", label: t("nav_channels") },
    { href: "#tarifs", label: t("nav_pricing") },
    { href: "#compatibilite", label: t("nav_devices") },
    { href: "#avis", label: t("nav_reviews") },
    { href: "#faq", label: t("nav_faq") },
  ];

  const initial = email ? email[0].toUpperCase() : "";

  return (
    <header className="sticky top-0 z-50 border-b border-line/60 bg-ink/85 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
        <a href="#" className="flex items-center gap-2">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-pulse_dot rounded-full bg-amber" />
          </span>
          <span className="font-display text-lg tracking-tight text-paper">
            zoe stream
          </span>
        </a>

        <nav className="hidden items-center gap-8 text-sm text-muted md:flex">
          {links.map((link) => (
            <a key={link.href} href={link.href} className="hover:text-paper transition-colors">
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {loaded && email ? (
            <a
              href="/dashboard"
              aria-label="Mon espace"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-signal text-sm font-medium text-ink"
            >
              {initial}
            </a>
          ) : (
            <a
              href="/login"
              className="rounded-full border border-line px-4 py-2 text-sm text-paper transition-colors hover:border-signal hover:text-signal"
            >
              {t("login")}
            </a>
          )}
          <button
            onClick={() => setOpen((v) => !v)}
            aria-label="Menu"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-line text-paper md:hidden"
          >
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              {open ? (
                <path d="M2 2L16 16M16 2L2 16" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              ) : (
                <>
                  <path d="M2 4.5H16" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                  <path d="M2 9H16" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                  <path d="M2 13.5H16" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                </>
              )}
            </svg>
          </button>
        </div>
      </div>

      {open && (
        <nav className="flex flex-col gap-1 border-t border-line/60 px-4 py-3 md:hidden">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="rounded-lg px-2 py-2.5 text-sm text-muted hover:bg-panel hover:text-paper"
            >
              {link.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
