import pool from "@/lib/db";
import { estLogement } from "@/lib/reservations";

export const dynamic = "force-dynamic";

// Calendrier à coller dans Booking / Airbnb : dates seulement, aucune donnée personnelle
export async function GET(_req: Request, { params }: { params: Promise<{ logement: string }> }) {
  const logement = (await params).logement.replace(/\.ics$/, "");
  if (!estLogement(logement)) return new Response("Inconnu", { status: 404 });
  const { rows } = await pool.query(
    `SELECT id, to_char(arrivee,'YYYYMMDD') a, to_char(depart,'YYYYMMDD') d, to_char(cree_le AT TIME ZONE 'UTC','YYYYMMDD"T"HH24MISS"Z"') c
     FROM reservations WHERE logement = $1 AND statut = 'payee' AND depart >= current_date`, [logement]);
  const lignes = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Pesaulhe//Reservations//FR",
    ...rows.flatMap((r: Record<string, string>) => ["BEGIN:VEVENT", `UID:${r.id}@pesaulhe`, `DTSTAMP:${r.c}`, `DTSTART;VALUE=DATE:${r.a}`, `DTEND;VALUE=DATE:${r.d}`, "SUMMARY:Réservé", "END:VEVENT"]),
    "END:VCALENDAR", ""];
  return new Response(lignes.join("\r\n"), { headers: { "Content-Type": "text/calendar; charset=utf-8" } });
}
