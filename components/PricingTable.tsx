"use client";

import { useState } from "react";
import { PLANS, PlanId } from "@/lib/stripe";
import { useLanguage } from "@/components/LanguageProvider";

export default function PricingTable() {
  const { t } = useLanguage();
  const [loading, setLoading] = useState<PlanId | null>(null);

  async function handleChoose(plan: PlanId) {
    setLoading(plan);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan }),
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        window.location.href = "/login";
      }
    } finally {
      setLoading(null);
    }
  }

  const ids = Object.keys(PLANS) as PlanId[];

  return (
    <div className="divide-y divide-line border border-line rounded-2xl overflow-hidden">
      {ids.map((id) => {
        const plan = PLANS[id];
        return (
          <div
            key={id}
            className={`flex flex-col gap-4 px-5 py-5 transition-colors sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:px-6 ${
              plan.highlight ? "bg-panelLight" : "bg-panel"
            }`}
          >
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="font-display text-xl text-paper">
                {plan.label}
              </span>
              <span className="text-sm text-muted">{plan.duration}</span>
              {plan.highlight && (
                <span className="whitespace-nowrap rounded-full bg-amber/15 px-2.5 py-0.5 text-xs text-amber">
                  {t("pricing_popular")}
                </span>
              )}
            </div>
            <div className="flex items-center justify-between gap-4 sm:justify-end sm:gap-5">
              <span className="font-display text-2xl text-signal whitespace-nowrap">
                {plan.price}
              </span>
              <button
                onClick={() => handleChoose(id)}
                disabled={loading === id}
                className="shrink-0 whitespace-nowrap rounded-full bg-paper px-5 py-2 text-sm font-medium text-ink transition-transform hover:scale-[1.03] disabled:opacity-60"
              >
                {loading === id ? t("pricing_wait") : t("pricing_pick")}
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
