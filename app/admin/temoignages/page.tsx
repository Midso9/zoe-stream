import { createClient } from "@/lib/supabase/server";
import TestimonialsBoard from "@/components/admin/TestimonialsBoard";
import AppHeader from "@/components/AppHeader";
import AdminTabs from "@/components/admin/AdminTabs";

export default async function TemoignagesPage() {
  const supabase = createClient();

  const { data: testimonials } = await supabase
    .from("testimonials")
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
          active="temoignages"
          ordersPending={ordersPending ?? 0}
          reportsNew={reportsNew ?? 0}
          trialsPending={trialsPending ?? 0}
        />
        <h1 className="mt-4 font-display text-3xl text-paper">Temoignages</h1>
        <p className="mt-2 text-sm text-muted">
          Avis soumis par tes clients depuis leur espace. Supprime ceux que
          tu ne veux pas garder visibles sur la page d'accueil.
        </p>

        <TestimonialsBoard initialTestimonials={testimonials ?? []} />
      </main>
    </div>
  );
}
