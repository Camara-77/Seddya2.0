import Link from "next/link";
import { PucesCategories } from "@/components/boutique/PucesCategories";
import { GrilleProduits } from "@/components/boutique/CarteProduit";
import { BanniereCarrousel } from "@/components/boutique/BanniereCarrousel";
import { IcFleche } from "@/components/Pictos";
import { lireContenu, listerCategories, listerProduits } from "@/lib/donnees/source";


export default async function Accueil() {
  const [contenu, categories, produits] = await Promise.all([lireContenu(), listerCategories(), listerProduits()]);
  const populaires = produits.filter((p) => p.misEnAvant);

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-3 pt-3 md:gap-14 md:px-4 md:pt-6">
      <BanniereCarrousel slides={contenu.slides} />


      {categories.length > 0 && (
        <section aria-labelledby="titre-categories" className="flex flex-col gap-3">
          <h2 id="titre-categories" className="text-lg font-semibold md:text-2xl">Catégories</h2>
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
