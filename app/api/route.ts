

import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import pool from "@/lib/db";
import { occupationExterne } from "@/lib/ical";

export async function POST(req: Request) {
  const corps = await req.json().catch(() => null);
  const { name, email, message } = corps ?? {};
  if ([name, email, message].some(v => typeof v !== "string" || !v.trim() || v.length > 5000))
    return NextResponse.json({ error: "Demande invalide" }, { status: 400 });
  const h = (v: string) => v.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  const htmlContent = `
    <div style="font-family: 'Cormorant'; color: #333; max-width: 600px; margin: 0 auto; border: 1px solid #eee; padding: 40px; line-height: 1.6;">
      <div style="text-align: center; margin-bottom: 30px;">
        <h2 style="font-weight: normal; font-style: italic; font-size: 24px; border-bottom: 1px solid #d4af37; display: inline-block; padding-bottom: 10px;">
          Pesaulhe & Noulibos
        </h2>
        <p style="text-transform: uppercase; font-size: 12px; letter-spacing: 2px; color: #888; margin-top: 10px;">
          Nouveau message de contact
        </p>
      </div>

      <div style="margin-bottom: 30px;">
        <p style="margin: 5px 0;"><strong style="text-transform: uppercase; font-size: 11px; color: #d4af37;">Expéditeur :</strong><br/> ${h(name)}</p>
        <p style="margin: 5px 0;"><strong style="text-transform: uppercase; font-size: 11px; color: #d4af37;">Email :</strong><br/> ${h(email)}</p>
      </div>

      <div style="background-color: #fafafa; padding: 25px; border-left: 3px solid #d4af37; font-style: italic;">
        ${h(message).replace(/\n/g, '<br/>')}
      </div>

      <div style="margin-top: 40px; text-align: center; font-size: 11px; color: #aaa; border-top: 1px solid #eee; padding-top: 20px;">
        Ce message a été envoyé depuis le formulaire de contact du site Pesaulhe & Noulibos.
      </div>
    </div>
  `;

  try {
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: process.env.EMAIL_USER,
      replyTo: email,
      subject: `Nouveau message de ${name} - Site Pesaulhe & Noulibos`,
      text: `De: ${name} (${email})\n\nMessage: ${message}`,
      html: htmlContent,
    });
    return NextResponse.json({ message: "Sent" }, { status: 200 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Envoi impossible" }, { status: 500 });
  }
}

export async function GET(req: Request) {
  const logement = new URL(req.url).searchParams.get("logement") ?? "";
  try {
    const [externes, site] = await Promise.all([
      occupationExterne(logement),
      pool.query(
        "SELECT arrivee::text, depart::text FROM reservations WHERE logement = $1 AND (statut = 'payee' OR expire_le > now())",
        [logement]),
    ]);
    return NextResponse.json([...externes, ...site.rows].map(r => ({ start: `${r.arrivee}T00:00:00`, end: `${r.depart}T00:00:00` })));
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Calendrier indisponible" }, { status: 500 });
  }
}
