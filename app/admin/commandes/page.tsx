import { createClient } from "@/lib/supabase/server";
import OrdersBoard from "@/components/admin/OrdersBoard";
import AppHeader from "@/components/AppHeader";
import AdminTabs from "@/components/admin/AdminTabs";

export default async function CommandesPage() {
  const supabase = createClient();

  const { data: orders } = await supabase
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false });

  const { count: ordersPending } = await supabase
    .from("orders")
    .select("*", { count: "exact", head: true })
    .eq("status", "en_attente");

  const { count: reportsNew } = await supabase
    .from("bug_reports")
    .select("*", { count: "exact", head: true })
    .eq("status", "nouveau");


  const { count: trialsPending } = await supabase
    .from("trial_requests")
    .select("*", { count: "exact", head: true })
    .eq("status", "en_attente");

  return (
    <div className="min-h-screen bg-ink">
      <AppHeader maxWidth="max-w-4xl">
        <span className="text-xs text-muted">Admin</span>
      </AppHeader>

      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-12">
        <AdminTabs
          active="commandes"
          ordersPending={ordersPending ?? 0}
          reportsNew={reportsNew ?? 0}
          trialsPending={trialsPending ?? 0}
        />
        <h1 className="mt-4 font-display text-3xl text-paper">Commandes</h1>
        <p className="mt-2 text-sm text-muted">
          Chaque paiement cree un ticket. Saisis les identifiants et envoie-les
          au client pour cloturer la commande.
        </p>

        <OrdersBoard initialOrders={orders ?? []} />
      </main>
    </div>
  );
}
