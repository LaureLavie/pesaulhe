import type { Logement } from "./reservations";

function urlsPour(logement: string) {
  const propres: Record<string, string | undefined> = {
    roussanne: process.env.ICAL_ROUSSANNE,
    "manseng-folies": process.env.ICAL_MANSENG,
    gite: process.env.ICAL_GITE,
  };
  // Tant qu'un logement n'est pas configuré, on garde les anciens calendriers
  return (propres[logement] ?? [process.env.AIRBNB_ICAL_URL, process.env.BOOKING_ICAL_URL].join(","))
    .split(",").map(u => u.trim().replace(/^["']|["']$/g, "")).filter(Boolean);
}

const iso = (s: string) => `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6)}`;

/** Périodes occupées sur Airbnb / Booking. Lève une erreur si un calendrier ne répond pas. */
export async function occupationExterne(logement: Logement | string, fraicheur = 3600) {
  const textes = await Promise.all(urlsPour(logement).map(async (url, i) => {
    const r = await fetch(url, fraicheur ? { next: { revalidate: fraicheur } } : { cache: "no-store" });
    const t = await r.text();
    if (!r.ok || !t.includes("BEGIN:VCALENDAR")) throw new Error(`iCal indisponible : ${logement}, lien ${i + 1}, code ${r.status}`);
    return t;
  }));
  return textes.flatMap(t => t.split("BEGIN:VEVENT").slice(1).flatMap(bloc => {
    const a = bloc.match(/DTSTART[^:\r\n]*:(\d{8})/), d = bloc.match(/DTEND[^:\r\n]*:(\d{8})/);
    return a && d ? [{ arrivee: iso(a[1]), depart: iso(d[1]) }] : [];
  }));
}
