import { createClient } from "@/lib/supabase/server";
import AppHeader from "@/components/AppHeader";
import AdminTabs from "@/components/admin/AdminTabs";
import { PLANS } from "@/lib/stripe";

function planPrice(plan: string): number {
  const raw = PLANS[plan as keyof typeof PLANS]?.price ?? "0";
  const digits = raw.replace(/[^0-9]/g, "");
  return digits ? parseInt(digits, 10) : 0;
}

export default async function AdminDashboardPage() {
  const supabase = createClient();

  const now = new Date().toISOString();
  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const { count: ordersPending } = await supabase
    .from("orders")
    .select("*", { count: "exact", head: true })
    .eq("status", "en_attente");

  const { count: reportsNew } = await supabase
    .from("bug_reports")
    .select("*", { count: "exact", head: true })
    .eq("status", "nouveau");

  const { count: activeSubscribers } = await supabase
    .from("subscriptions")
    .select("*", { count: "exact", head: true })
    .eq("status", "active")
    .gt("expires_at", now);

  const { data: ordersThisMonth } = await supabase
    .from("orders")
    .select("plan")
    .eq("status", "traitee")
    .gte("processed_at", startOfMonth.toISOString());

  const revenueThisMonth =
    ordersThisMonth?.reduce((sum, o) => sum + planPrice(o.plan), 0) ?? 0;

  const { count: totalClients } = await supabase
    .from("subscriptions")
    .select("*", { count: "exact", head: true });

  const { count: trialsPending } = await supabase
    .from("trial_requests")
    .select("*", { count: "exact", head: true })
    .eq("status", "en_attente");

  const stats = [
    { label: "Abonnes actifs", value: activeSubscribers ?? 0 },
    { label: "Commandes traitees ce mois", value: ordersThisMonth?.length ?? 0 },
    { label: "Revenu ce mois", value: `${revenueThisMonth} \u20ac` },
    { label: "Total clients (historique)", value: totalClients ?? 0 },
    { label: "Commandes en attente", value: ordersPending ?? 0 },
    { label: "Essais en attente", value: trialsPending ?? 0 },
    { label: "Signalements non lus", value: reportsNew ?? 0 },
  ];

  return (
    <div className="min-h-screen bg-ink">
      <AppHeader maxWidth="max-w-4xl">
        <span className="text-xs text-muted">Admin</span>
      </AppHeader>

      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-12">
        <AdminTabs
          active="dashboard"
          ordersPending={ordersPending ?? 0}
          reportsNew={reportsNew ?? 0}
          trialsPending={trialsPending ?? 0}
        />
        <h1 className="mt-4 font-display text-3xl text-paper">Vue d'ensemble</h1>
        <p className="mt-2 text-sm text-muted">
          Les chiffres cles de Zoe Stream, sans avoir besoin d'ouvrir Stripe.
        </p>

        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3">
          {stats.map((s) => (
            <div
              key={s.label}
              className="rounded-2xl border border-line bg-panel p-5"
            >
              <p className="font-display text-2xl text-signal sm:text-3xl">
                {s.value}
              </p>
              <p className="mt-1 text-sm text-muted">{s.label}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
