"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Testimonial = {
  id: string;
  author_name: string;
  message: string;
  rating: number | null;
  created_at: string;
};

export default function TestimonialsBoard({
  initialTestimonials,
}: {
  initialTestimonials: Testimonial[];
}) {
  const [testimonials, setTestimonials] = useState<Testimonial[]>(initialTestimonials);

  async function handleDelete(id: string) {
    const supabase = createClient();
    await supabase.from("testimonials").delete().eq("id", id);
    setTestimonials((prev) => prev.filter((t) => t.id !== id));
  }

  return (
    <div className="mt-8 divide-y divide-line/60 rounded-2xl border border-line bg-panel">
      {testimonials.length === 0 && (
        <p className="px-4 py-8 text-sm text-muted sm:px-6">
          Aucun temoignage soumis par les clients pour l'instant.
        </p>
      )}
      {testimonials.map((t) => (
        <div
          key={t.id}
          className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-start sm:justify-between sm:gap-4 sm:px-6"
        >
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-sm text-paper">{t.author_name}</span>
              {t.rating && (
                <span className="text-xs text-amber">{"\u2605".repeat(t.rating)}</span>
              )}
              <span className="text-xs text-muted">
                {new Date(t.created_at).toLocaleDateString("fr-FR")}
              </span>
            </div>
            <p className="mt-1 break-words text-sm text-muted">{t.message}</p>
          </div>
          <button
            onClick={() => handleDelete(t.id)}
            className="shrink-0 self-start rounded-full border border-line px-3 py-1.5 text-xs text-muted transition-colors hover:border-amber hover:text-amber sm:self-auto"
          >
            Supprimer
          </button>
        </div>
      ))}
    </div>
  );
}
