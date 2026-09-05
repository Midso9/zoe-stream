import { NextRequest, NextResponse } from "next/server";
import { stripe, PLANS, PlanId } from "@/lib/stripe";
import { createClient } from "@/lib/supabase/server";

export async function POST(req: NextRequest) {
  const { plan } = (await req.json()) as { plan: PlanId };

  if (!plan || !PLANS[plan]) {
    return NextResponse.json({ error: "Offre inconnue." }, { status: 400 });
  }

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: "Connecte-toi avant de choisir une offre." },
      { status: 401 }
    );
  }

  const selected = PLANS[plan];

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    payment_method_types: ["card"],
    line_items: [{ price: selected.priceId, quantity: 1 }],
    customer_email: user.email,
    metadata: {
      user_id: user.id,
      plan,
    },
    success_url: `${process.env.NEXT_PUBLIC_SITE_URL}/dashboard?paiement=succes`,
    cancel_url: `${process.env.NEXT_PUBLIC_SITE_URL}/#tarifs`,
  });

  return NextResponse.json({ url: session.url });
}
