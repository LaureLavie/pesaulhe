import Stripe from "stripe";
import nodemailer from "nodemailer";
import pool from "@/lib/db";

async function prevenir(sujet: string, texte: string, client?: string) {
  const user = process.env.EMAIL_USER;
  if (!user) return;
  try {
    const t = nodemailer.createTransport({ service: "gmail", auth: { user, pass: process.env.EMAIL_PASS } });
    await t.sendMail({ from: user, to: user, subject: sujet, text: texte });
    if (client) await t.sendMail({ from: user, to: client, replyTo: user, subject: "Votre réservation est confirmée", text: texte });
  } catch (e) { console.error("E-mail non envoyé", e); }
}

export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) return new Response("Non configuré", { status: 503 });
  let event: Stripe.Event;
  try {
    event = Stripe.webhooks.constructEvent(await req.text(), req.headers.get("stripe-signature") ?? "", secret);
  } catch {
    return new Response("Signature invalide", { status: 400 });
  }
  if (event.type !== "checkout.session.completed" && event.type !== "checkout.session.expired") return new Response("ok");
  const s = event.data.object;
  const id = s.metadata?.reservation_id;
  if (!id) return new Response("ok");

  if (event.type === "checkout.session.expired") {
    await pool.query("DELETE FROM reservations WHERE id = $1 AND statut = 'en_attente'", [id]);
  } else if (s.payment_status === "paid") {
    const { rows } = await pool.query(
      `UPDATE reservations SET statut = 'payee' WHERE id = $1 AND statut = 'en_attente'
       RETURNING logement, arrivee::text, depart::text, nom, email, telephone, details, montant_centimes`, [id]);
    const r = rows[0];
    if (r) {
      await prevenir(`Réservation payée : ${r.logement}, ${r.arrivee}`,
        `${r.nom} (${r.email} ${r.telephone})\n${r.logement}, du ${r.arrivee} au ${r.depart}\n${r.montant_centimes / 100} € payés\n${r.details}`, r.email);
    } else {
      const deja = await pool.query("SELECT 1 FROM reservations WHERE id = $1", [id]);
      if (!deja.rowCount) await prevenir("À VÉRIFIER : paiement sans réservation", `Session Stripe ${s.id} : vérifier et rembourser si besoin.`);
    }
  }
  return new Response("ok");
}
