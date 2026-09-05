import { createClient } from "@/lib/supabase/server";
import BugReportsBoard from "@/components/admin/BugReportsBoard";
import AppHeader from "@/components/AppHeader";
import AdminTabs from "@/components/admin/AdminTabs";

export default async function SignalementsPage() {
  const supabase = createClient();

  const { data: reports } = await supabase
    .from("bug_reports")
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
          active="signalements"
          ordersPending={ordersPending ?? 0}
          reportsNew={reportsNew ?? 0}
          trialsPending={trialsPending ?? 0}
        />
        <h1 className="mt-4 font-display text-3xl text-paper">Signalements</h1>
        <p className="mt-2 text-sm text-muted">
          Messages envoyes par les visiteurs via le bouton d'aide du site.
        </p>

        <BugReportsBoard initialReports={reports ?? []} />
      </main>
    </div>
  );
}
