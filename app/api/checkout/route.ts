import { NextResponse } from "next/server";
import Stripe from "stripe";
import pool from "@/lib/db";
import { LOGEMENTS, estLogement, calculer, type Logement } from "@/lib/reservations";
import { occupationExterne } from "@/lib/ical";

const erreur = (m: string, status = 400) => NextResponse.json({ error: m }, { status });
const texte = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(req: Request) {
  const b = await req.json().catch(() => null);
  if (!b || !estLogement(b.logement)) return erreur("Demande invalide.");
  const nom = texte(b.nom, 100), email = texte(b.email, 200);
  if (!nom || !/^\S+@\S+\.\S+$/.test(email)) return erreur("Nom ou e-mail invalide.");
  const calcul = calculer(b.logement, b.arrivee, b.depart, b.personnes);
  if ("erreur" in calcul) return erreur(calcul.erreur!);
  const site = process.env.SITE_URL, cle = process.env.STRIPE_SECRET_KEY;
  if (!site || !cle) {
    console.error(`Variables manquantes : ${[!site && "SITE_URL", !cle && "STRIPE_SECRET_KEY"].filter(Boolean).join(", ")}`);
    return erreur("Paiement non configuré.", 503);
  }

  const logement: Logement = b.logement;
  let id: string | undefined;
  try {
    const externes = await occupationExterne(b.logement, 0);
    if (externes.some(r => b.arrivee < r.depart && b.depart > r.arrivee)) return erreur("Ces dates ne sont plus libres.", 409);
    await pool.query("DELETE FROM reservations WHERE statut = 'en_attente' AND expire_le < now()");
    const { rows } = await pool.query(
      `INSERT INTO reservations (logement, arrivee, depart, nom, email, telephone, details, montant_centimes)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING id`,
      [b.logement, b.arrivee, b.depart, nom, email, texte(b.telephone, 40),
       `${b.personnes} personne(s). ${texte(b.details, 1000)}`, calcul.montant]);
    id = rows[0].id as string;

    const session = await new Stripe(cle).checkout.sessions.create({
      mode: "payment",
      ui_mode: "hosted_page",
      billing_address_collection: "auto",
      phone_number_collection: { enabled: false },
      automatic_tax: { enabled: false },
      allow_promotion_codes: false,
      submit_type: "auto",
      integration_identifier: "hosted_web_0001",
      origin_context: "web",
      allowed_payment_method_types: ["card"],
      customer_email: email,
      expires_at: Math.floor(Date.now() / 1000) + 31 * 60,
      metadata: { reservation_id: id },
      line_items: [{ quantity: 1, price_data: { currency: "eur", unit_amount: calcul.montant,
        product_data: { name: `${LOGEMENTS[logement].nom}, ${calcul.nuits} nuit(s)`, description: `Du ${b.arrivee} au ${b.depart}` } } }],
      success_url: `${site}/reservation/merci`,
      cancel_url: `${site}/reservation`,
    });
    return NextResponse.json({ url: session.url });
  } catch (e) {
    if ((e as { code?: string }).code === "23P01") return erreur("Ces dates viennent d'être réservées.", 409);
    if (id) await pool.query("DELETE FROM reservations WHERE id = $1", [id]).catch(() => {});
    console.error(e);
    return erreur("Paiement indisponible, veuillez nous contacter.", 500);
  }
}
