"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Testimonial = {
  id: string;
  author_name: string;
  message: string;
  rating: number | null;
};

export default function ReviewForm({
  userId,
  defaultName,
  existingReview,
  onChange,
}: {
  userId: string;
  defaultName: string;
  existingReview: Testimonial | null;
  onChange?: () => void;
}) {
  const [review, setReview] = useState<Testimonial | null>(existingReview);
  const [authorName, setAuthorName] = useState(defaultName);
  const [message, setMessage] = useState("");
  const [rating, setRating] = useState("5");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("testimonials")
        .insert({
          user_id: userId,
          author_name: authorName,
          message,
          rating: rating ? parseInt(rating, 10) : null,
        })
        .select()
        .single();

      if (error) {
        setError("Impossible d'envoyer l'avis pour le moment.");
        return;
      }

      setReview(data as Testimonial);
      onChange?.();
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete() {
    if (!review) return;
    const supabase = createClient();
    await supabase.from("testimonials").delete().eq("id", review.id);
    setReview(null);
    onChange?.();
  }

  if (review) {
    return (
      <div className="mt-6 rounded-2xl border border-line bg-panel p-6">
        <p className="text-sm text-muted">Votre avis publie</p>
        <div className="mt-2 flex items-center gap-2">
          {review.rating && (
            <span className="text-sm text-amber">{"\u2605".repeat(review.rating)}</span>
          )}
        </div>
        <p className="mt-2 text-sm text-paper">{review.message}</p>
        <button
          onClick={handleDelete}
          className="mt-4 rounded-full border border-line px-4 py-2 text-xs text-muted transition-colors hover:border-amber hover:text-amber"
        >
          Retirer mon avis
        </button>
      </div>
    );
  }

  return (
    <div className="mt-6 rounded-2xl border border-line bg-panel p-6">
      <h2 className="font-display text-lg text-paper">Laisser un avis</h2>
      <p className="mt-1 text-sm text-muted">
        Votre avis sera visible publiquement sur la page d'accueil.
      </p>

      <form onSubmit={handleSubmit} className="mt-4 space-y-4">
        <div>
          <label className="text-sm text-muted">Nom affiche</label>
          <input
            required
            value={authorName}
            onChange={(e) => setAuthorName(e.target.value)}
            className="mt-1 w-full rounded-lg border border-line bg-ink px-4 py-2.5 text-sm text-paper focus:border-signal focus:outline-none"
          />
        </div>
        <div>
          <label className="text-sm text-muted">Note</label>
          <select
            value={rating}
            onChange={(e) => setRating(e.target.value)}
            className="mt-1 w-full rounded-lg border border-line bg-ink px-4 py-2.5 text-sm text-paper focus:border-signal focus:outline-none"
          >
            <option value="5">5 etoiles</option>
            <option value="4">4 etoiles</option>
            <option value="3">3 etoiles</option>
            <option value="2">2 etoiles</option>
            <option value="1">1 etoile</option>
          </select>
        </div>
        <div>
          <label className="text-sm text-muted">Votre avis</label>
          <textarea
            required
            rows={3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Qu'avez-vous pense du service ?"
            className="mt-1 w-full rounded-lg border border-line bg-ink px-4 py-2.5 text-sm text-paper placeholder:text-muted/50 focus:border-signal focus:outline-none"
          />
        </div>

        {error && <p className="text-sm text-amber">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="rounded-full bg-signal px-5 py-2.5 text-sm font-medium text-ink transition-transform hover:scale-[1.03] disabled:opacity-60"
        >
          {loading ? "Envoi..." : "Publier mon avis"}
        </button>
      </form>
    </div>
  );
}
