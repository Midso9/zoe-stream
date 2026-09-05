"use client";

import { useLanguage } from "@/components/LanguageProvider";

export default function Footer() {
  const { t } = useLanguage();
  return (
    <footer className="border-t border-line/60 py-10">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 text-sm text-muted md:flex-row md:items-center md:justify-between">
        <span className="font-display text-paper">zoe stream</span>
        <p className="max-w-md">{t("footer_note")}</p>
        <span>© {new Date().getFullYear()} Zoe Stream</span>
      </div>
    </footer>
  );
}
