import Stripe from "stripe";

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2024-06-20",
});

export type PlanId = "1m" | "3m" | "6m" | "12m";

type Plan = { label: string; duration: string; price: string; priceId: string; highlight?: boolean };

export const PLANS: Record<PlanId, Plan> = {
  "1m": {
    label: "1 mois",
    duration: "30 jours d'accès",
    price: "10 €",
    priceId: process.env.NEXT_PUBLIC_STRIPE_PRICE_1M ?? "",
  },
  "3m": {
    label: "3 mois",
    duration: "90 jours d'accès",
    price: "25 €",
    priceId: process.env.NEXT_PUBLIC_STRIPE_PRICE_3M ?? "",
  },
  "6m": {
    label: "6 mois",
    duration: "180 jours d'accès",
    price: "45 €",
    priceId: process.env.NEXT_PUBLIC_STRIPE_PRICE_6M ?? "",
    highlight: true,
  },
  "12m": {
    label: "12 mois",
    duration: "365 jours d'accès",
    price: "80 €",
    priceId: process.env.NEXT_PUBLIC_STRIPE_PRICE_12M ?? "",
  },
};
