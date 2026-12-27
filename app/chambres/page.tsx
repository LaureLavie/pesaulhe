"use client";
import { useState } from "react";
import { cn } from "@/lib/utils";

const chambres = [
  {
    slug: "roussanne",
    name: "La Roussanne",
    tagline: "Clin d'oeil sur la pêche de Monein.",
    price: "50€",
    capacity: "2 personnes",
    thumbnail:
      "https://res.cloudinary.com/immerswrite/image/upload/v1777293018/peches_myouyc.jpg",
    description:
      "Une pause paisible dans une ambiance d'autrefois. La Roussanne, c'est notre clin d’œil à la célèbre pêche de Monein. On y a installé un bel ensemble de meubles des années 30 que l'on a restaurés simplement pour garder leur authenticité. C'est une chambre calme et épurée, parfaite pour se reposer. Si vous aimez les réveils en douceur, vous allez l'adorer.",
    details: [
      "Lit double confortable",
      "Salle de bain privative avec douche à l'italienne",
      "Toilette séparée",
      "Petit-déjeuner inclus",
      "Espace salon avec canapé et frigo à coté de la chambre",
    ],
    gallery: [
      "https://res.cloudinary.com/immerswrite/image/upload/v1777293021/roussanne_ab8ja9.jpg",
      "https://res.cloudinary.com/immerswrite/image/upload/v1777293020/roussanne2_h8opqe.jpg",
      "https://res.cloudinary.com/immerswrite/image/upload/v1777293023/salle_bains_pesaulhe_z2lthl.jpg",
      "https://res.cloudinary.com/immerswrite/image/upload/v1777293016/salon_gnmfjv.jpg",
      "https://res.cloudinary.com/immerswrite/image/upload/v1777293020/petit_dej_mvv9jt.jpg",
    ],
  },
  {
    slug: "manseng-folies",
    name: "Manseng'Folies",
    tagline: "L'esprit du Vignoble du Jurançon",
    price: "60€",
    capacity: "5 personnes",
    thumbnail:
      "https://res.cloudinary.com/immerswrite/image/upload/v1777362072/mansengfoliesroom_keuxxy.avif",
    description:
      "Une grande chambre chaleureuse pour se sentir comme à la maison. Ici, on a voulu garder l'âme de la maison avec de beaux meubles en bois anciens auxquels on a redonné un coup de jeune. C'est une pièce spacieuse et mansardée où l'on se sent tout de suite bien. Le petit bonheur de cette chambre ? Son Velux tourné vers l'Ouest. Le soir, vous pourrez admirer les magnifiques lumières crépusculaires sur la campagne béarnaise directement depuis votre lit.",
    details: [
      "2 Lits doubles",
      "1 Lit simple",
      "Salle de bain avec douche italienne juste à côté de la chambre",
      "Toilette séparée",
      "un bureau pour travailler",
      "espace salon avec canapé et frigo à coté de la chambre",
      "petit-déjeuner inclus",
    ],
    gallery: [
      "https://res.cloudinary.com/immerswrite/image/upload/v1777364358/634824834_hkxn66.jpg",
      "https://res.cloudinary.com/immerswrite/image/upload/v1777293022/mansengfloies_wvb6mc.jpg",
      "https://res.cloudinary.com/immerswrite/image/upload/v1777293024/manseng_folies_oiwqpj.jpg",
      "https://res.cloudinary.com/immerswrite/image/upload/v1777293023/salle_bains_pesaulhe_z2lthl.jpg",
      "https://res.cloudinary.com/immerswrite/image/upload/v1777293016/salon_gnmfjv.jpg",
      "https://res.cloudinary.com/immerswrite/image/upload/v1777293020/petit_dej_mvv9jt.jpg",
    ],
  },
];

function ChambreDetail({ chambre }: { chambre: (typeof chambres)[0] }) {
  const [photo, setPhoto] = useState(0);
  return (
    <section id="detail-chambre" className="mt-10 grid gap-8 border-t border-border pt-10 md:grid-cols-2">
      <div className="space-y-3">
        <div className="aspect-[4/3] overflow-hidden shadow-frame">
          <img src={chambre.gallery[photo]} alt={chambre.name} className="h-full w-full object-cover" />
        </div>
        <div className="flex gap-2">
          {chambre.gallery.map((src, i) => (
            <button key={src} type="button" onClick={() => setPhoto(i)} aria-label={`Photo ${i + 1}`}
              className={cn("aspect-[3/2] flex-1 overflow-hidden", photo === i ? "ring-2 ring-accent" : "opacity-60 hover:opacity-100")}>
              <img src={src} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      </div>
      <div className="space-y-6">
        <h2 className="font-display text-3xl italic">{chambre.name}</h2>
        <p className="text-sm leading-relaxed text-foreground/80">{chambre.description}</p>
        <ul className="list-disc space-y-1 pl-5 text-sm text-foreground/70">
          {chambre.details.map((d) => <li key={d}>{d}</li>)}
        </ul>
        <div className="flex flex-col gap-3 sm:flex-row">
          <a href="/reservation" className="btn-hero btn-sm">Réserver cette chambre</a>
          <a href="/contact" className="btn-outline btn-sm">Nous contacter</a>
        </div>
      </div>
    </section>
  );
}

export default function ChambresPage() {
  const [ouverte, setOuverte] = useState<string | null>(null);
  const chambre = chambres.find((c) => c.slug === ouverte);

  return (
    <main className="mx-auto max-w-5xl px-4 pb-20 pt-32 sm:px-6">
      <div className="mb-10 text-center">
        <h1 className="font-display text-4xl italic sm:text-5xl">Les Chambres d'Hôtes</h1>
        <p className="mt-4 text-sm text-muted-foreground">Touchez une chambre pour la découvrir.</p>
      </div>

      {/* Deux blocs côte à côte, sur ordinateur comme sur mobile */}
      <div className="grid grid-cols-2 gap-3 sm:gap-8">
        {chambres.map((c) => (
          <button key={c.slug} type="button" aria-expanded={ouverte === c.slug} aria-controls="detail-chambre"
            onClick={() => setOuverte(ouverte === c.slug ? null : c.slug)}
            className={cn("flex flex-col border text-left shadow-soft hover:shadow-editorial",
              ouverte === c.slug ? "border-accent ring-1 ring-accent" : "border-border")}>
            <img src={c.thumbnail} alt="" className="aspect-[4/3] w-full object-cover" />
            <span className="flex flex-1 flex-col gap-1 p-3 sm:p-5">
              <span className="font-display text-xl italic sm:text-3xl">{c.name}</span>
              <span className="hidden text-sm text-muted-foreground sm:block">{c.tagline}</span>
              <span className="text-xs sm:text-sm">{c.capacity}</span>
              <span className="mt-auto pt-2 font-display text-lg italic text-accent">{c.price} / nuit</span>
            </span>
          </button>
        ))}
      </div>

      {chambre && <ChambreDetail key={chambre.slug} chambre={chambre} />}
    </main>
  );
}
