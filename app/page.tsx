"use client";

import { useEffect, useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ChannelTicker from "@/components/ChannelTicker";
import PricingTable from "@/components/PricingTable";
import ReviewForm from "@/components/ReviewForm";
import { useLanguage } from "@/components/LanguageProvider";
import { createClient } from "@/lib/supabase/client";

const DEVICES = [
  "Smart TV",
  "Android / iOS",
  "Box Android",
  "MAG / Enigma2",
  "PC / Mac",
  "Tablette",
];

const FAQ_FR = [
  {
    q: "Est-ce que je peux tester avant de payer ?",
    a: "Oui. Un accès d'essai de quelques heures est proposé sur demande, avant de choisir une offre.",
  },
  {
    q: "Sur combien d'appareils puis-je regarder en même temps ?",
    a: "3 connexions simultanées sont incluses dans chaque offre, sur des appareils différents.",
  },
  {
    q: "Que se passe-t-il si une chaîne ne fonctionne pas ?",
    a: "Le support répond 7j/7 et remplace les flux instables sous 24h en général.",
  },
];

const FAQ_HT = [
  {
    q: "Èske mwen ka teste anvan mwen peye?",
    a: "Wi. Yon aksè tès pou kèk èdtan disponib sou demann, anvan ou chwazi yon òf.",
  },
  {
    q: "Konbyen aparèy mwen ka gade anmenmtan?",
    a: "3 koneksyon anmenmtan enkli nan chak òf, sou aparèy diferan.",
  },
  {
    q: "Kisa k ap pase si yon chèn pa mache?",
    a: "Sipò a reponn 7j/7 e ranplase flux ki pa estab yo nan yon jou an jeneral.",
  },
];

type Testimonial = {
  id: string;
  author_name: string;
  message: string;
  rating: number | null;
};

type ReviewEligibility = {
  loaded: boolean;
  userId: string | null;
  email: string | null;
  isActive: boolean;
  existingReview: Testimonial | null;
};

export default function Home() {
  const { lang, t } = useLanguage();
  const FAQ = lang === "ht" ? FAQ_HT : FAQ_FR;
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [trialModalOpen, setTrialModalOpen] = useState(false);
  const [eligibility, setEligibility] = useState<ReviewEligibility>({
    loaded: false,
    userId: null,
    email: null,
    isActive: false,
    existingReview: null,
  });

  function loadTestimonials() {
    const supabase = createClient();
    supabase
      .from("testimonials")
      .select("*")
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        if (data) setTestimonials(data as Testimonial[]);
      });
  }

  useEffect(() => {
    loadTestimonials();
  }, []);

  async function handleOpenReviewModal() {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      window.location.href = "/login";
      return;
    }

    const { data: subscription } = await supabase
      .from("subscriptions")
      .select("status, expires_at")
      .eq("user_id", user.id)
      .single();

    const isActive =
      subscription?.status === "active" &&
      subscription?.expires_at &&
      new Date(subscription.expires_at) > new Date();

    const { data: existingReview } = await supabase
      .from("testimonials")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle();

    setEligibility({
      loaded: true,
      userId: user.id,
      email: user.email ?? null,
      isActive: !!isActive,
      existingReview: (existingReview as Testimonial) ?? null,
    });
    setReviewModalOpen(true);
  }

  const STATS = [
    { value: "20 000+", label: t("stat_channels") },
    { value: "50 000+", label: t("stat_vod") },
    { value: "4K", label: t("stat_quality") },
    { value: "3", label: t("stat_devices") },
  ];

  return (
    <>
      <Header />

      {/* Hero */}
      <section className="mx-auto max-w-6xl px-4 pt-14 pb-12 sm:px-6 sm:pt-20 sm:pb-16">
        <div className="grid gap-12 md:grid-cols-[1.2fr_1fr] md:items-center">
          <div>
            <p className="mb-4 text-sm text-signal">{t("hero_eyebrow")}</p>
            <h1 className="font-display text-4xl leading-[1.1] text-paper sm:text-5xl md:text-6xl md:leading-[1.05]">
              {t("hero_title_1")}
              <br />
              {t("hero_title_2")}
            </h1>
            <p className="mt-6 max-w-md text-lg text-muted">{t("hero_subtitle")}</p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#tarifs"
                className="rounded-full bg-signal px-6 py-3 text-sm font-medium text-ink transition-transform hover:scale-[1.03]"
              >
                {t("hero_cta")}
              </a>
              <button
                onClick={() => setTrialModalOpen(true)}
                className="rounded-full border border-line px-6 py-3 text-sm text-paper transition-colors hover:border-signal hover:text-signal"
              >
                {t("hero_trial_cta")}
              </button>
              <a
                href="#faq"
                className="text-sm text-muted hover:text-paper transition-colors"
              >
                {t("hero_how")}
              </a>
            </div>
          </div>

          <div className="rounded-2xl border border-line bg-panel p-6">
            <div className="mb-4 flex items-center justify-between text-xs text-muted">
              <span>{t("guide_label")}</span>
              <span className="flex items-center gap-1.5 text-amber">
                <span className="h-1.5 w-1.5 rounded-full bg-amber animate-pulse_dot" />
                {t("guide_live")}
              </span>
            </div>
            <ul className="space-y-3">
              {["Journal — TF1", "Ligue des Champions — beIN", "Stranger Things — Netflix", "Le Bureau des Légendes — OCS"].map(
                (item, i) => (
                  <li
                    key={i}
                    className="flex items-center justify-between border-b border-line/60 pb-3 text-sm last:border-0 last:pb-0"
                  >
                    <span className="text-paper">{item}</span>
                    <span className="text-muted">HD</span>
                  </li>
                )
              )}
            </ul>
          </div>
        </div>
      </section>

      <ChannelTicker />

      {/* Stats */}
      <section id="chaines" className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          {STATS.map((s) => (
            <div key={s.label}>
              <div className="font-display text-3xl text-paper">
                {s.value}
              </div>
              <div className="mt-1 text-sm text-muted">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Tarifs */}
      <section id="tarifs" className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
        <h2 className="font-display text-3xl text-paper">{t("pricing_title")}</h2>
        <p className="mt-2 mb-8 text-muted">{t("pricing_subtitle")}</p>
        <PricingTable />
      </section>

      {/* Compatibilité */}
      <section id="compatibilite" className="border-t border-line/60 bg-panel/40 py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="font-display text-2xl text-paper sm:text-3xl">{t("devices_title")}</h2>
          <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3">
            {DEVICES.map((d) => (
              <div
                key={d}
                className="rounded-xl border border-line px-5 py-4 text-sm text-paper"
              >
                {d}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Temoignages */}
      <section id="avis" className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-display text-2xl text-paper sm:text-3xl">
            Ce que disent nos clients
          </h2>
          <button
            onClick={handleOpenReviewModal}
            className="rounded-full border border-signal/50 px-4 py-2 text-sm text-signal transition-colors hover:bg-signal/10"
          >
            {t("add_review_cta")}
          </button>
        </div>
        {testimonials.length > 0 ? (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {testimonials.map((tItem) => (
              <div
                key={tItem.id}
                className="rounded-2xl border border-line bg-panel p-5"
              >
                {tItem.rating && (
                  <p className="text-sm text-amber">{"★".repeat(tItem.rating)}</p>
                )}
                <p className="mt-2 text-sm text-muted">{tItem.message}</p>
                <p className="mt-4 text-sm text-paper">{tItem.author_name}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-8 text-sm text-muted">
            Aucun avis pour l'instant. Soyez le premier a en laisser un !
          </p>
        )}
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
        <h2 className="font-display text-3xl text-paper">{t("faq_title")}</h2>
        <div className="mt-8 divide-y divide-line/60">
          {FAQ.map((item) => (
            <details key={item.q} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between text-paper">
                {item.q}
                <span className="text-muted transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-3 text-sm text-muted">{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      <Footer />

      {reviewModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/80 px-4 sm:px-6">
          <div className="w-full max-w-md">
            <div className="mb-3 flex justify-end">
              <button
                onClick={() => setReviewModalOpen(false)}
                aria-label="Fermer"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-line text-paper"
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M2 2L14 14M14 2L2 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </button>
            </div>

            {eligibility.isActive ? (
              <ReviewForm
                userId={eligibility.userId!}
                defaultName={eligibility.email?.split("@")[0] ?? ""}
                existingReview={eligibility.existingReview}
                onChange={loadTestimonials}
              />
            ) : (
              <div className="rounded-2xl border border-line bg-panel p-6 text-center">
                <p className="text-paper">
                  Laisser un avis est reserve aux clients avec un abonnement actif.
                </p>
                <a
                  href="#tarifs"
                  onClick={() => setReviewModalOpen(false)}
                  className="mt-4 inline-block rounded-full bg-signal px-5 py-2.5 text-sm font-medium text-ink"
                >
                  Voir les offres
                </a>
              </div>
            )}
          </div>
        </div>
      )}

      {trialModalOpen && <TrialRequestModal onClose={() => setTrialModalOpen(false)} />}
    </>
  );
}

function TrialRequestModal({ onClose }: { onClose: () => void }) {
  const { t } = useLanguage();
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const supabase = createClient();
      const { error } = await supabase.from("trial_requests").insert({
        email,
        message: message || null,
      });

      if (error) {
        setError("Impossible d'envoyer la demande pour le moment.");
        return;
      }

      setSent(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/80 px-4 sm:px-6">
      <div className="w-full max-w-md rounded-2xl border border-line bg-panel p-6">
        {sent ? (
          <div className="text-center">
            <p className="font-display text-2xl text-signal">{t("trial_thanks_title")}</p>
            <p className="mt-2 text-sm text-muted">{t("trial_thanks_body")}</p>
            <button
              onClick={onClose}
              className="mt-6 rounded-full bg-signal px-5 py-2.5 text-sm font-medium text-ink"
            >
              {t("trial_close")}
            </button>
          </div>
        ) : (
          <>
            <h2 className="font-display text-xl text-paper">{t("trial_title")}</h2>
            <p className="mt-1 text-sm text-muted">{t("trial_subtitle")}</p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t("trial_email_placeholder")}
                className="w-full rounded-lg border border-line bg-ink px-4 py-3 text-sm text-paper placeholder:text-muted focus:border-signal focus:outline-none"
              />
              <textarea
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={t("trial_message_placeholder")}
                className="w-full rounded-lg border border-line bg-ink px-4 py-2.5 text-sm text-paper placeholder:text-muted/50 focus:border-signal focus:outline-none"
              />

              {error && <p className="text-sm text-amber">{error}</p>}

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 rounded-full border border-line px-4 py-2.5 text-sm text-muted hover:text-paper"
                >
                  {t("trial_cancel")}
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 rounded-full bg-signal px-4 py-2.5 text-sm font-medium text-ink transition-transform hover:scale-[1.02] disabled:opacity-60"
                >
                  {loading ? t("trial_sending") : t("trial_send")}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
