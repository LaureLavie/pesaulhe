// Règles et tarifs côté serveur : le navigateur n'envoie jamais de prix
export const LOGEMENTS = {
  roussanne: { nom: "La Roussanne", prix: 50, capacite: 2, minNuits: 1, mois: null },
  "manseng-folies": { nom: "Manseng'Folies", prix: 60, capacite: 5, minNuits: 1, mois: null },
  gite: { nom: "Gîte Noulibos", prix: 120, capacite: 12, minNuits: 2, mois: [4, 11] },
} as const;
export type Logement = keyof typeof LOGEMENTS;
export const estLogement = (s: unknown): s is Logement => typeof s === "string" && Object.hasOwn(LOGEMENTS, s);

function jour(s: unknown) {
  if (typeof s !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return null;
  const d = new Date(`${s}T00:00:00Z`);
  return !isNaN(+d) && d.toISOString().startsWith(s) ? d : null;
}

export function calculer(logement: Logement, arrivee: unknown, depart: unknown, personnes: number) {
  const l = LOGEMENTS[logement];
  const a = jour(arrivee), d = jour(depart);
  const aujourdhui = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Paris" });
  if (!a || !d || (arrivee as string) < aujourdhui) return { erreur: "Dates invalides." };
  const nuits = Math.round((+d - +a) / 86400000);
  if (nuits < l.minNuits || nuits > 30) return { erreur: `Séjour de ${l.minNuits} à 30 nuits.` };
  if (+a - Date.now() > 540 * 86400000) return { erreur: "Réservation possible jusqu'à 18 mois à l'avance." };
  if (l.mois)
    for (let t = +a; t < +d; t += 86400000) {
      const m = new Date(t).getUTCMonth() + 1;
      if (m < l.mois[0] || m > l.mois[1]) return { erreur: "Le gîte est ouvert d'avril à novembre." };
    }
  if (!Number.isInteger(personnes) || personnes < 1 || personnes > l.capacite) return { erreur: `${l.capacite} personnes maximum.` };
  return { nuits, montant: nuits * l.prix * 100 };
}
