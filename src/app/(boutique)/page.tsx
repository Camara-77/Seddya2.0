import Link from "next/link";
import { PucesCategories } from "@/components/boutique/PucesCategories";
import { GrilleProduits } from "@/components/boutique/CarteProduit";
import { BanniereCarrousel } from "@/components/boutique/BanniereCarrousel";
import { IcCoche, IcFleche, IcLivraison, IcTelephone } from "@/components/Pictos";
import { lireContenu, listerCategories, listerProduits } from "@/lib/donnees/source";

const ATOUTS = [
  { Icone: IcTelephone, titre: "Commande simple", court: "WhatsApp ou appel", texte: "Sur WhatsApp, par téléphone ou en ligne." },
  { Icone: IcCoche, titre: "Confirmation par appel", court: "Appel de confirmation", texte: "Nous vous rappelons avant la livraison." },
  { Icone: IcLivraison, titre: "Livraison à Dakar", court: "Livraison Dakar", texte: "Convenue avec vous, au bon moment." },
] as const;

export default async function Accueil() {
  const [contenu, categories, produits] = await Promise.all([lireContenu(), listerCategories(), listerProduits()]);
  const populaires = produits.filter((p) => p.misEnAvant);

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-3 pt-3 md:gap-14 md:px-4 md:pt-6">
      <BanniereCarrousel slides={contenu.slides} />

      {/* Téléphone : une seule ligne, après les produits, pour que les catégories soient juste sous la bannière. */}
      <ul className="defilement-x -mx-3 order-last flex gap-2 px-3 md:hidden" aria-label="Nos engagements">
        {ATOUTS.map(({ Icone, court }) => (
          <li key={court} className="flex h-11 shrink-0 items-center gap-2 rounded-full border border-bordure bg-surface px-3.5 text-sm font-medium">
            <Icone className="size-4 text-cuivre" /> {court}
          </li>
        ))}
      </ul>
      <ul className="hidden gap-3 md:-mt-6 md:grid md:grid-cols-3" aria-label="Nos engagements">
        {ATOUTS.map(({ Icone, titre, texte }) => (
          <li key={titre} className="neo-leger flex items-center gap-3 rounded-[20px] p-3">
            <span className="neo-creux flex size-11 shrink-0 items-center justify-center rounded-full text-cuivre">
              <Icone className="size-5" />
            </span>
            <span className="flex flex-col">
              <span className="text-sm font-semibold">{titre}</span>
              <span className="text-xs text-encre-douce">{texte}</span>
            </span>
          </li>
        ))}
      </ul>

      {categories.length > 0 && (
        <section aria-labelledby="titre-categories" className="flex flex-col gap-3">
          <h2 id="titre-categories" className="sr-only text-xl font-semibold md:not-sr-only md:text-2xl">Catégories</h2>
          <PucesCategories categories={categories} />
        </section>
      )}

      <section aria-labelledby="titre-populaires" id="populaires" className="flex scroll-mt-24 flex-col gap-4">
        <div className="flex items-end justify-between gap-3">
          <h2 id="titre-populaires" className="text-xl font-semibold md:text-2xl">{contenu.textes.populaires}</h2>
          <Link href="/catalogue" className="group flex items-center gap-1 text-sm font-semibold text-cuivre">
            Tout voir <IcFleche className="anime size-4 group-hover:translate-x-0.5" />
          </Link>
        </div>
        {populaires.length > 0 ? (
          <GrilleProduits produits={populaires} badgePopulaire={false} />
        ) : (
          <p className="text-encre-douce">Les produits arrivent bientôt.</p>
        )}
      </section>
    </main>
  );
}
