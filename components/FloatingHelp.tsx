"use client";

import { useRef, useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { createClient } from "@/lib/supabase/client";

export default function FloatingHelp() {
  const { lang, setLang, t } = useLanguage();
  const [position, setPosition] = useState({ x: 24, y: 24 }); // depuis le bas-droit
  const [menuOpen, setMenuOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const dragInfo = useRef({ dragging: false, moved: false, startX: 0, startY: 0 });

  function handlePointerDown(e: React.PointerEvent) {
    dragInfo.current = {
      dragging: true,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
    };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  }

  function handlePointerMove(e: React.PointerEvent) {
    if (!dragInfo.current.dragging) return;
    const dx = e.clientX - dragInfo.current.startX;
    const dy = e.clientY - dragInfo.current.startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      dragInfo.current.moved = true;
    }
    setPosition((prev) => ({
      x: Math.max(8, prev.x - dx),
      y: Math.max(8, prev.y - dy),
    }));
    dragInfo.current.startX = e.clientX;
    dragInfo.current.startY = e.clientY;
  }

  function handlePointerUp() {
    dragInfo.current.dragging = false;
    if (!dragInfo.current.moved) {
      setMenuOpen((prev) => !prev);
    }
  }

  return (
    <>
      <div
        style={{ right: position.x, bottom: position.y }}
        className="fixed z-40 select-none touch-none"
      >
        {menuOpen && (
          <div className="absolute bottom-16 right-0 w-56 rounded-2xl border border-line bg-panel p-2 shadow-xl">
            <button
              onClick={() => {
                setLang(lang === "fr" ? "ht" : "fr");
              }}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-paper hover:bg-panelLight"
            >
              <span className="text-lg">🌐</span>
              {t("fab_language")}
            </button>
            <button
              onClick={() => {
                setMenuOpen(false);
                setReportOpen(true);
              }}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-paper hover:bg-panelLight"
            >
              <span className="text-lg">🛟</span>
              {t("fab_report")}
            </button>
          </div>
        )}

        <button
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          aria-label="Aide"
          className="relative flex h-14 w-14 cursor-grab items-center justify-center rounded-full bg-signal text-ink shadow-lg transition-transform active:cursor-grabbing active:scale-95"
        >
          <span className="absolute inset-0 -z-10 rounded-full bg-signal/60 animate-ping-slow" />
          <svg
            width="26"
            height="26"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M12 3C7.03 3 3 6.58 3 11c0 2.39 1.19 4.53 3.08 6L5.5 20.5a.5.5 0 0 0 .68.62L9.5 19.6c.79.2 1.63.3 2.5.3 4.97 0 9-3.58 9-8s-4.03-8-9-8Z"
              fill="currentColor"
            />
            <circle cx="8.2" cy="11" r="1.15" fill="#E8ECF4" />
            <circle cx="12" cy="11" r="1.15" fill="#E8ECF4" />
            <circle cx="15.8" cy="11" r="1.15" fill="#E8ECF4" />
          </svg>
        </button>
      </div>

      {reportOpen && <ReportModal onClose={() => setReportOpen(false)} />}
    </>
  );
}

function ReportModal({ onClose }: { onClose: () => void }) {
  const { t } = useLanguage();
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      await supabase.from("bug_reports").insert({
        user_id: user?.id ?? null,
        email: email || user?.email || null,
        message,
        page_url: window.location.href,
      });

      setSent(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/80 px-6">
      <div className="w-full max-w-md rounded-2xl border border-line bg-panel p-6">
        {sent ? (
          <div className="text-center">
            <p className="font-display text-2xl text-signal">
              {t("report_thanks_title")}
            </p>
            <p className="mt-2 text-sm text-muted">{t("report_thanks_body")}</p>
            <button
              onClick={onClose}
              className="mt-6 rounded-full bg-signal px-5 py-2.5 text-sm font-medium text-ink"
            >
              {t("report_close")}
            </button>
          </div>
        ) : (
          <>
            <h2 className="font-display text-xl text-paper">{t("report_title")}</h2>
            <p className="mt-1 text-sm text-muted">{t("report_subtitle")}</p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <textarea
                required
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={t("report_placeholder")}
                className="w-full rounded-lg border border-line bg-ink px-4 py-3 text-sm text-paper placeholder:text-muted focus:border-signal focus:outline-none"
              />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t("report_email_placeholder")}
                className="w-full rounded-lg border border-line bg-ink px-4 py-2.5 text-sm text-paper placeholder:text-muted focus:border-signal focus:outline-none"
              />

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 rounded-full border border-line px-4 py-2.5 text-sm text-muted hover:text-paper"
                >
                  {t("report_cancel")}
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 rounded-full bg-signal px-4 py-2.5 text-sm font-medium text-ink transition-transform hover:scale-[1.02] disabled:opacity-60"
                >
                  {loading ? t("report_sending") : t("report_send")}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
