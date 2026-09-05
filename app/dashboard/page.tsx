import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AppHeader from "@/components/AppHeader";
import CopyField from "@/components/CopyField";
import ClientNotifications from "@/components/ClientNotifications";
import ReviewForm from "@/components/ReviewForm";

export default async function DashboardPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: subscription } = await supabase
    .from("subscriptions")
    .select("*")
    .eq("user_id", user!.id)
    .single();

  const { data: pendingOrder } = await supabase
    .from("orders")
    .select("*")
    .eq("user_id", user!.id)
    .eq("status", "en_attente")
    .order("created_at", { ascending: false })
    .limit(1)
    .single();

  const { data: profile } = await supabase
    .from("profiles")
    .select("is_admin")
    .eq("id", user!.id)
    .single();

  const { data: notifications } = await supabase
    .from("notifications")
    .select("*")
    .eq("user_id", user!.id)
    .eq("read", false)
    .order("created_at", { ascending: false });

  const { data: existingReview } = await supabase
    .from("testimonials")
    .select("*")
    .eq("user_id", user!.id)
    .maybeSingle();

  const isActive =
    subscription?.status === "active" &&
    subscription?.expires_at &&
    new Date(subscription.expires_at) > new Date();

  return (
    <div className="flex min-h-screen flex-col bg-ink">
      <AppHeader>
        {profile?.is_admin && (
          <a
            href="/admin/commandes"
            className="rounded-full border border-signal/50 px-4 py-1.5 text-xs text-signal transition-colors hover:bg-signal/10"
          >
            Panel admin -&gt;
          </a>
        )}
      </AppHeader>

      <main className="flex flex-1 items-center justify-center px-4 py-12 sm:px-6">
        <div className="w-full max-w-md">
          <h1 className="font-display text-3xl text-paper">Votre espace</h1>

          <div className="mt-6">
            <ClientNotifications initialNotifications={notifications ?? []} />
          </div>

          <div className="rounded-2xl border border-line bg-panel p-6">
            {pendingOrder ? (
              <>
                <p className="flex items-center gap-2 text-amber">
                  <span className="h-2 w-2 rounded-full bg-amber animate-pulse_dot" />
                  Commande en cours de traitement
                </p>
                <p className="mt-2 text-sm text-muted">
                  Votre paiement a bien ete recu. Vos identifiants vous seront
                  envoyes ici sous peu, en general sous quelques heures. Un
                  email vous sera aussi envoye - pensez a verifier vos spams
                  si vous ne le voyez pas.
                </p>
              </>
            ) : isActive ? (
              <>
                <p className="flex items-center gap-2 text-signal">
                  <span className="h-2 w-2 rounded-full bg-signal" />
                  Abonnement actif
                </p>
                <p className="mt-2 text-sm text-muted">
                  Valide jusqu'au{" "}
                  {new Date(subscription.expires_at).toLocaleDateString("fr-FR")}
                </p>
                <div className="mt-6 space-y-3 border-t border-line/60 pt-6 text-sm">
                  <CopyField label="Identifiant" value={subscription.xtream_username} />
                  <CopyField label="Mot de passe" value={subscription.xtream_password} />
                  {subscription.access_link && (
                    <CopyField label="Lien" value={subscription.access_link} isLink />
                  )}
                </div>
              </>
            ) : (
              <>
                <p className="flex items-center gap-2 text-muted">
                  <span className="h-2 w-2 rounded-full bg-line" />
                  Aucun abonnement actif
                </p>
                <a
                  href="/#tarifs"
                  className="mt-6 inline-block rounded-full bg-signal px-5 py-2.5 text-sm font-medium text-ink transition-transform hover:scale-[1.03]"
                >
                  Choisir une offre
                </a>
              </>
            )}
          </div>

          {isActive && (
            <ReviewForm
              userId={user!.id}
              defaultName={user!.email?.split("@")[0] ?? ""}
              existingReview={existingReview ?? null}
            />
          )}
        </div>
      </main>
    </div>
  );
}
