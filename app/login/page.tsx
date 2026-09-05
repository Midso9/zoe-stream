"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

function LoginForm() {
  const searchParams = useSearchParams();
  const expired = searchParams.get("expired") === "1";

  const [step, setStep] = useState<"email" | "code">("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSendCode(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: { shouldCreateUser: true },
      });
      if (error) {
        setError("Le code n'a pas pu etre envoye. Verifiez l'adresse.");
      } else {
        setStep("code");
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyCode(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.verifyOtp({
        email,
        token: code,
        type: "email",
      });
      if (error) {
        setError("Code invalide ou expire. Reessayez.");
        return;
      }

      // Demarre le compteur de session client (24h) et efface tout ancien
      // compteur admin perime, pour ne pas etre expire des la connexion.
      document.cookie = `zoe_login_at=${Date.now()}; path=/; max-age=${60 * 60 * 24 * 30}`;
      document.cookie = "zoe_admin_login_at=; path=/; max-age=0";

      window.location.href = "/dashboard";
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-ink px-6">
      <div className="w-full max-w-sm">
        <a href="/" className="font-display text-lg text-paper">
          zoe stream
        </a>
        <h1 className="mt-8 font-display text-2xl text-paper">
          Connexion
        </h1>
        <p className="mt-2 text-sm text-muted">
          Recevez un code de connexion par e-mail, sans mot de passe.
        </p>

        {expired && (
          <p className="mt-6 rounded-xl border border-amber/40 bg-amber/10 px-4 py-3 text-sm text-amber">
            Session expiree, veuillez vous reconnecter.
          </p>
        )}

        {step === "email" ? (
          <form onSubmit={handleSendCode} className="mt-6 space-y-4">
            <input
              type="email"
              required
              placeholder="vous@exemple.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-line bg-panel px-4 py-3 text-sm text-paper placeholder:text-muted focus:border-signal focus:outline-none"
            />
            {error && <p className="text-sm text-amber">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-full bg-signal px-4 py-3 text-sm font-medium text-ink transition-transform hover:scale-[1.02] disabled:opacity-60"
            >
              {loading ? "Envoi..." : "Recevoir le code"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyCode} className="mt-6 space-y-4">
            <div className="rounded-xl border border-line bg-panel px-4 py-3 text-sm text-signal">
              Code envoye a {email}. Verifiez le dossier spam / courrier
              indesirable si vous ne le voyez pas.
            </div>
            <input
              type="text"
              inputMode="numeric"
              required
              placeholder="Code recu par email"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              maxLength={10}
              className="w-full rounded-lg border border-line bg-panel px-4 py-3 text-center text-lg tracking-[0.3em] text-paper placeholder:text-muted focus:border-signal focus:outline-none"
            />
            {error && <p className="text-sm text-amber">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-full bg-signal px-4 py-3 text-sm font-medium text-ink transition-transform hover:scale-[1.02] disabled:opacity-60"
            >
              {loading ? "Verification..." : "Se connecter"}
            </button>
            <button
              type="button"
              onClick={() => {
                setStep("email");
                setCode("");
                setError("");
              }}
              className="w-full text-center text-sm text-muted hover:text-paper"
            >
              Changer d'adresse e-mail
            </button>
          </form>
        )}
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}
