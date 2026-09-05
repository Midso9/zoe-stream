import { NextRequest, NextResponse } from "next/server";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import { sendEmail } from "@/lib/email";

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

  const { requestId, username, password, link, note } = await req.json();

  if (!requestId || !username || !password) {
    return NextResponse.json(
      { error: "Identifiant et mot de passe requis." },
      { status: 400 }
    );
  }

  const service = createServiceClient();

  const { data: trialRequest, error: fetchError } = await service
    .from("trial_requests")
    .select("*")
    .eq("id", requestId)
    .single();

  if (!trialRequest) {
    console.error("Trial request fetch error:", fetchError);
    return NextResponse.json(
      { error: `Demande introuvable. Detail: ${fetchError?.message ?? "inconnu"}` },
      { status: 404 }
    );
  }

  await service
    .from("trial_requests")
    .update({
      status: "traitee",
      xtream_username: username,
      xtream_password: password,
      access_link: link ?? null,
      admin_note: note ?? null,
      processed_at: new Date().toISOString(),
      processed_by: user.id,
    })
    .eq("id", requestId);

  await sendEmail({
    to: trialRequest.email,
    subject: "Votre essai gratuit Zoe Stream est pret",
    html: `
      <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto;">
        <h2>Votre essai gratuit Zoe Stream est actif</h2>
        <p>Voici vos identifiants de test :</p>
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
        <p>Profitez de votre essai. Si tout vous convient, l'abonnement se choisit ici :</p>
        <p><a href="${process.env.NEXT_PUBLIC_SITE_URL}/#tarifs" style="color: #4CD9E8;">Voir les offres</a></p>
      </div>
    `,
  });

  return NextResponse.json({ ok: true });
}
