import Link from "next/link";
import { Young_Serif, Figtree } from "next/font/google";

const titre = Young_Serif({ subsets: ["latin"], weight: "400" });
const texte = Figtree({ subsets: ["latin"] });
const img = "https://res.cloudinary.com/immerswrite/image/upload/";
const bouton = "inline-block rounded-full px-7 py-3.5 font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4";

const maisons = [
  { nom: "Pesaulhé", fond: "#2F6175", href: "/chambres", cta: "Voir les chambres",
    photo: "v1777293022/pesaulhe_hzuwff.jpg",
    texte: "Deux chambres d’hôtes, petit-déjeuner compris : La Roussanne, clin d’œil à la pêche de Monein, et Manseng’Folies, sous les toits.",
    prix: "La Roussanne 50 €, Manseng’Folies 60 € la nuit" },
  { nom: "Noulibos", fond: "#46613A", href: "/gite", cta: "Voir le gîte",
    photo: "v1777367278/noulibos_jc2vip.avif",
    texte: "Le gîte dans l’ancien corps de notre ferme familiale, toujours en activité. Cinq chambres, jusqu’à 12 personnes.",
    prix: "120 € la nuit, 2 nuits minimum, d’avril à novembre" },
];

export default function Home() {
  return (
    <div className={`${texte.className} bg-[#E8E9E3] text-[#24333B]`}>
      <header className="mx-auto grid max-w-6xl items-center gap-12 px-6 pb-14 pt-32 md:grid-cols-2">
        <div className="space-y-6">
          <h1 className={`${titre.className} text-6xl leading-tight md:text-7xl`} style={{ fontFamily: titre.style.fontFamily }}>Plabiengut<br />a noste</h1>
          <p className="text-xl">Bienvenue chez nous, en béarnais. Je suis Mylène. Avec Jean-Paul, entre vignes, Blondes d’Aquitaine et canards, nous vous ouvrons nos maisons à Monein.</p>
          <Link href="/reservation" className={`${bouton} bg-[#7A2E3B] text-white`}>Choisir mes dates</Link>
        </div>
        <figure>
          <figcaption className={`${titre.className} border-2 border-[#24333B] bg-[#8E938C] py-3 text-center text-3xl tracking-[0.3em]`}>1702</figcaption>
          <div className="bg-[#C9CCC4] px-5">
            <img src={`${img}v1777291127/vignes-vallees_qnyogb.webp`} alt="Vignes et vallées autour de Monein" className="aspect-[4/5] w-full object-cover" />
          </div>
        </figure>
      </header>
      <div aria-hidden="true" className="h-28 bg-[#24333B]" style={{ clipPath: "polygon(0 100%,0 70%,9% 45%,15% 62%,24% 20%,31% 55%,38% 40%,47% 68%,58% 5%,64% 38%,69% 28%,78% 66%,87% 35%,93% 54%,100% 30%,100% 100%)" }} />
      <section className="bg-[#24333B] pb-24 pt-12 text-white">
        <div className="mx-auto grid max-w-6xl gap-12 px-6 md:grid-cols-2">
          <h2 className="text-4xl leading-snug md:text-5xl" style={{ fontFamily: titre.style.fontFamily }}>Ici vivait Jean le berger, qui cohabita avec l’ours.</h2>
          <div className="space-y-6">
            <p>L’un des derniers occupants de Pesaulhé partageait son quotidien avec l’ours des Pyrénées béarnaises. En famille, nous avons restauré la maison et sa grange, jusqu’en 2016.</p>
            <img src={`${img}v1777377489/IMGP3287-3500_l7dvvl.jpg`} alt="La maison Pesaulhé" className="w-full" />
            <Link href="/histoire" className="underline underline-offset-4">Lire notre histoire</Link>
          </div>
        </div>
      </section>
      <section className="mx-auto grid max-w-6xl gap-12 px-6 py-20 md:grid-cols-2">
        {maisons.map((m) => (
          <article key={m.nom} className="space-y-5 rounded-b rounded-t-[16rem] p-5 pb-9 text-white" style={{ background: m.fond }}>
            <img src={img + m.photo} alt={m.nom} className="aspect-square w-full rounded-t-[15rem] object-cover" />
            <h2 className="text-4xl" style={{ fontFamily: titre.style.fontFamily }}>{m.nom}</h2>
            <p>{m.texte}</p>
            <p className="font-semibold">{m.prix}</p>
            <Link href={m.href} className={`${bouton} bg-white text-[#24333B]`}>{m.cta}</Link>
          </article>
        ))}
      </section>
    </div>
  );
}
