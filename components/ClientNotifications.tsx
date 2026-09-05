"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Notification = {
  id: string;
  message: string;
  read: boolean;
  created_at: string;
};

export default function ClientNotifications({
  initialNotifications,
}: {
  initialNotifications: Notification[];
}) {
  const [notifications, setNotifications] = useState<Notification[]>(
    initialNotifications.filter((n) => !n.read)
  );

  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel("client-notifications")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "notifications" },
        (payload) => {
          const n = payload.new as Notification;
          setNotifications((prev) => [n, ...prev]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  async function dismiss(id: string) {
    const supabase = createClient();
    await supabase.from("notifications").update({ read: true }).eq("id", id);
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }

  if (notifications.length === 0) return null;

  return (
    <div className="mb-4 space-y-2">
      {notifications.map((n) => (
        <div
          key={n.id}
          className="flex items-center justify-between gap-3 rounded-xl border border-signal/40 bg-signal/10 px-4 py-3 text-sm text-paper"
        >
          <span>{n.message}</span>
          <button
            onClick={() => dismiss(n.id)}
            aria-label="Fermer"
            className="shrink-0 text-muted hover:text-paper"
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M2 2L12 12M12 2L2 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      ))}
    </div>
  );
}
