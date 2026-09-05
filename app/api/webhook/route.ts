import { NextRequest, NextResponse } from "next/server";
import { stripe, PLANS, PlanId } from "@/lib/stripe";
import { createServiceClient } from "@/lib/supabase/server";
import Stripe from "stripe";

export async function POST(req: NextRequest) {
  const body = await req.text();
  const signature = req.headers.get("stripe-signature")!;

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err) {
    return NextResponse.json({ error: "Signature invalide." }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const userId = session.metadata?.user_id;
    const plan = (session.metadata?.plan ?? "1m") as PlanId;

    if (userId) {
      const supabase = createServiceClient();

      // Le paiement crée un ticket "en attente" — aucune activation automatique.
      // Un admin doit ouvrir le ticket, saisir les identifiants et l'envoyer au client.
      await supabase.from("orders").insert({
        user_id: userId,
        email: session.customer_email,
        plan,
        amount: PLANS[plan]?.price ?? "",
        status: "en_attente",
        stripe_session_id: session.id,
      });
    }
  }

  return NextResponse.json({ received: true });
}
