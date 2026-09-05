import { NextRequest, NextResponse } from "next/server";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import { sendEmail } from "@/lib/email";

const PLAN_DAYS: Record<string, number> = {
  "1m": 30,
  "3m": 90,
  "6m": 180,
  "12m": 365,
};

const PLAN_LABEL: Record<string, string> = {
  "1m": "1 mois",
  "3m": "3 mois",
  "6m": "6 mois",
  "12m": "12 mois",
};

export async function POST(req: NextRequest) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Non connecte." }, { status: 401 });
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("is_admin")
    .eq("id", user.id)
    .single();

  if (!profile?.is_admin) {
    return NextResponse.json({ error: "Reserve aux admins." }, { status: 403 });
  }

  const { orderId, username, password, link, note } = await req.json();

  if (!orderId || !username || !password) {
    return NextResponse.json(
      { error: "Identifiant et mot de passe requis." },
      { status: 400 }
    );
  }

  const service = createServiceClient();

  const { data: order } = await service
    .from("orders")
    .select("*")
    .eq("id", orderId)
    .single();

  if (!order) {
    return NextResponse.json({ error: "Commande introuvable." }, { status: 404 });
  }

  const days = PLAN_DAYS[order.plan] ?? 30;
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + days);

  await service.from("subscriptions").upsert({
    user_id: order.user_id,
    plan: order.plan,
    status: "active",
    expires_at: expiresAt.toISOString(),
    xtream_username: username,
    xtream_password: password,
    access_link: link ?? null,
    order_id: order.id,
    updated_at: new Date().toISOString(),
  });

  await service
    .from("orders")
    .update({
      status: "traitee",
      xtream_username: username,
      xtream_password: password,
      access_link: link ?? null,
      admin_note: note ?? null,
      processed_at: new Date().toISOString(),
      processed_by: user.id,
    })
    .eq("id", orderId);

  // Notification visible sur l'espace client
  await service.from("notifications").insert({
    user_id: order.user_id,
    message: "Votre commande a ete traitee. Vos identifiants sont prets sur votre espace.",
  });

  // Email au client
  const planLabel = PLAN_LABEL[order.plan] ?? order.plan;
  await sendEmail({
    to: order.email,
    subject: "Vos identifiants Zoe Stream sont prets",
    html: `
      <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto;">
        <h2>Votre abonnement Zoe Stream (${planLabel}) est actif</h2>
        <p>Voici vos identifiants de connexion :</p>
        <table style="width: 100%; border-collapse: collapse; margin: 16px 0;">
          <tr>
            <td style="padding: 8px 0; color: #666;">Identifiant</td>
            <td style="padding: 8px 0; font-weight: bold;">${username}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #666;">Mot de passe</td>
            <td style="padding: 8px 0; font-weight: bold;">${password}</td>
          </tr>
          ${link ? `<tr>
            <td style="padding: 8px 0; color: #666;">Lien</td>
            <td style="padding: 8px 0;"><a href="${link}">${link}</a></td>
          </tr>` : ""}
        </table>
        <p>Vous pouvez aussi retrouver ces informations a tout moment sur votre espace :</p>
        <p><a href="${process.env.NEXT_PUBLIC_SITE_URL}/dashboard" style="color: #4CD9E8;">Acceder a mon espace</a></p>
      </div>
    `,
  });

  return NextResponse.json({ ok: true });
}
