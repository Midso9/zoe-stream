"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Report = {
  id: string;
  email: string | null;
  message: string;
  page_url: string | null;
  status: "nouveau" | "lu";
  created_at: string;
};

export default function BugReportsBoard({
  initialReports,
}: {
  initialReports: Report[];
}) {
  const [reports, setReports] = useState<Report[]>(initialReports);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel("bug-reports-admin")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "bug_reports" },
        (payload) => {
          const newReport = payload.new as Report;
          setReports((prev) => [newReport, ...prev]);
          setToast(`Nouveau signalement — ${newReport.email ?? "anonyme"}`);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 6000);
    return () => clearTimeout(timer);
  }, [toast]);

  const newCount = useMemo(
    () => reports.filter((r) => r.status === "nouveau").length,
    [reports]
  );

  async function markAsRead(id: string) {
    const supabase = createClient();
    await supabase.from("bug_reports").update({ status: "lu" }).eq("id", id);
    setReports((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: "lu" } : r))
    );
  }

  return (
    <div className="mt-8">
      {toast && (
        <div className="fixed right-4 top-4 z-50 max-w-[calc(100vw-2rem)] rounded-xl border border-signal/40 bg-panel px-5 py-4 text-sm text-paper shadow-lg sm:right-6 sm:top-6">
          <span className="mr-2 inline-block h-2 w-2 rounded-full bg-amber animate-pulse_dot" />
          {toast}
        </div>
      )}

      {newCount > 0 && (
        <p className="mb-4 text-sm text-amber">
          {newCount} nouveau{newCount > 1 ? "x" : ""} signalement{newCount > 1 ? "s" : ""}
        </p>
      )}

      <div className="divide-y divide-line/60 rounded-2xl border border-line bg-panel">
        {reports.length === 0 && (
          <p className="px-4 py-8 text-sm text-muted sm:px-6">Aucun signalement pour l'instant.</p>
        )}
        {reports.map((report) => (
          <div
            key={report.id}
            className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-start sm:justify-between sm:gap-4 sm:px-6"
          >
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                {report.status === "nouveau" && (
                  <span className="h-2 w-2 shrink-0 rounded-full bg-amber" />
                )}
                <span className="text-sm text-paper">
                  {report.email ?? "Visiteur anonyme"}
                </span>
                <span className="text-xs text-muted">
                  {new Date(report.created_at).toLocaleString("fr-FR")}
                </span>
              </div>
              <p className="mt-2 break-words text-sm text-muted">{report.message}</p>
              {report.page_url && (
                <p className="mt-1 break-all text-xs text-muted/70">{report.page_url}</p>
              )}
            </div>
            {report.status === "nouveau" && (
              <button
                onClick={() => markAsRead(report.id)}
                className="shrink-0 self-start rounded-full border border-line px-3 py-1.5 text-xs text-muted hover:text-paper sm:self-auto"
              >
                Marquer comme lu
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
