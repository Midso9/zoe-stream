"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type TrialRequest = {
  id: string;
  email: string;
  message: string | null;
  status: "en_attente" | "traitee";
  xtream_username: string | null;
  xtream_password: string | null;
  access_link: string | null;
  admin_note: string | null;
  created_at: string;
  processed_at: string | null;
};

export default function TrialRequestsBoard({
  initialRequests,
}: {
  initialRequests: TrialRequest[];
}) {
  const [requests, setRequests] = useState<TrialRequest[]>(initialRequests);
  const [tab, setTab] = useState<"en_attente" | "traitee">("en_attente");
  const [openRequest, setOpenRequest] = useState<TrialRequest | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel("trial-requests-admin")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "trial_requests" },
        (payload) => {
          const newRequest = payload.new as TrialRequest;
          setRequests((prev) => [newRequest, ...prev]);
          setToast(`Nouvelle demande d'essai - ${newRequest.email}`);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 6000);
    return () => clearTimeout(t);
  }, [toast]);

  const pendingCount = useMemo(
    () => requests.filter((r) => r.status === "en_attente").length,
    [requests]
  );

  const filtered = requests.filter((r) => r.status === tab);

  function handleProcessed(
    requestId: string,
    username: string,
    password: string,
    link: string,
    note: string
  ) {
    setRequests((prev) =>
      prev.map((r) =>
        r.id === requestId
          ? {
              ...r,
              status: "traitee",
              xtream_username: username,
              xtream_password: password,
              access_link: link,
              admin_note: note,
              processed_at: new Date().toISOString(),
            }
          : r
      )
    );
    setOpenRequest(null);
  }

  return (
    <div className="mt-8">
      {toast && (
        <div className="fixed right-4 top-4 z-50 max-w-[calc(100vw-2rem)] rounded-xl border border-signal/40 bg-panel px-5 py-4 text-sm text-paper shadow-lg sm:right-6 sm:top-6">
          <span className="mr-2 inline-block h-2 w-2 rounded-full bg-amber animate-pulse_dot" />
          {toast}
        </div>
      )}

      <div className="flex gap-2">
        <button
          onClick={() => setTab("en_attente")}
          className={`rounded-full px-4 py-2 text-sm transition-colors ${
            tab === "en_attente"
              ? "bg-signal text-ink"
              : "border border-line text-muted hover:text-paper"
          }`}
        >
          En attente
          {pendingCount > 0 && (
            <span className="ml-2 rounded-full bg-ink/20 px-2 py-0.5 text-xs">
              {pendingCount}
            </span>
          )}
        </button>
        <button
          onClick={() => setTab("traitee")}
          className={`rounded-full px-4 py-2 text-sm transition-colors ${
            tab === "traitee"
              ? "bg-signal text-ink"
              : "border border-line text-muted hover:text-paper"
          }`}
        >
          Traitees
        </button>
      </div>

      <div className="mt-6 divide-y divide-line/60 rounded-2xl border border-line bg-panel">
        {filtered.length === 0 && (
          <p className="px-4 py-8 text-sm text-muted sm:px-6">Aucune demande ici.</p>
        )}
        {filtered.map((request) => (
          <div
            key={request.id}
            className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-6"
          >
            <div className="min-w-0">
              <p className="truncate text-paper">{request.email}</p>
              {request.message && (
                <p className="mt-1 truncate text-sm text-muted">{request.message}</p>
              )}
              <p className="text-sm text-muted">
                {new Date(request.created_at).toLocaleString("fr-FR")}
              </p>
            </div>
            {request.status === "en_attente" ? (
              <button
                onClick={() => setOpenRequest(request)}
                className="shrink-0 self-start rounded-full bg-signal px-4 py-2 text-sm font-medium text-ink transition-transform hover:scale-[1.03] sm:self-auto"
              >
                Traiter
              </button>
            ) : (
              <span className="shrink-0 text-sm text-muted">
                Envoye le {new Date(request.processed_at!).toLocaleDateString("fr-FR")}
              </span>
            )}
          </div>
        ))}
      </div>

      {openRequest && (
        <ProcessTrialModal
          request={openRequest}
          onClose={() => setOpenRequest(null)}
          onProcessed={handleProcessed}
        />
      )}
    </div>
  );
}

function ProcessTrialModal({
  request,
  onClose,
  onProcessed,
}: {
  request: TrialRequest;
  onClose: () => void;
  onProcessed: (
    requestId: string,
    username: string,
    password: string,
    link: string,
    note: string
  ) => void;
}) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [link, setLink] = useState("");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const savedLink = window.localStorage.getItem("zoe-stream-last-link");
    if (savedLink) setLink(savedLink);
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      window.localStorage.setItem("zoe-stream-last-link", link);

      const res = await fetch("/api/admin/process-trial", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requestId: request.id, username, password, link, note }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Une erreur est survenue.");
        return;
      }
      onProcessed(request.id, username, password, link, note);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/80 px-4 sm:px-6">
      <div className="w-full max-w-md rounded-2xl border border-line bg-panel p-6">
        <h2 className="font-display text-xl text-paper">Traiter la demande d'essai</h2>
        <p className="mt-1 text-sm text-muted">{request.email}</p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="text-sm text-muted">Identifiant</label>
            <input
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="mt-1 w-full rounded-lg border border-line bg-ink px-4 py-2.5 text-sm text-paper focus:border-signal focus:outline-none"
            />
          </div>
          <div>
            <label className="text-sm text-muted">Mot de passe</label>
            <input
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded-lg border border-line bg-ink px-4 py-2.5 text-sm text-paper focus:border-signal focus:outline-none"
            />
          </div>
          <div>
            <label className="text-sm text-muted">Lien</label>
            <input
              required
              value={link}
              onChange={(e) => setLink(e.target.value)}
              placeholder="http://exemple.com:8080"
              className="mt-1 w-full rounded-lg border border-line bg-ink px-4 py-2.5 text-sm text-paper placeholder:text-muted/50 focus:border-signal focus:outline-none"
            />
          </div>
          <div>
            <label className="text-sm text-muted">Note interne (optionnel)</label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={2}
              className="mt-1 w-full rounded-lg border border-line bg-ink px-4 py-2.5 text-sm text-paper focus:border-signal focus:outline-none"
            />
          </div>

          {error && <p className="text-sm text-amber">{error}</p>}

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-full border border-line px-4 py-2.5 text-sm text-muted hover:text-paper"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 rounded-full bg-signal px-4 py-2.5 text-sm font-medium text-ink transition-transform hover:scale-[1.02] disabled:opacity-60"
            >
              {loading ? "Envoi..." : "Envoyer au client"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
