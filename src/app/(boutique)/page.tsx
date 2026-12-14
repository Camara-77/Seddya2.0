import Link from "next/link";
import { PucesCategories } from "@/components/boutique/PucesCategories";
import { GrilleProduits } from "@/components/boutique/CarteProduit";
import { Photo } from "@/components/Photo";
import { IcCoche, IcFleche, IcLivraison, IcTelephone } from "@/components/Pictos";
import { lireContenu, listerCategories, listerProduits } from "@/lib/donnees/source";

const ATOUTS = [
  { Icone: IcTelephone, titre: "Commande simple", texte: "Sur WhatsApp, par téléphone ou en ligne." },
  { Icone: IcCoche, titre: "Confirmation par appel", texte: "Nous vous rappelons avant la livraison." },
  { Icone: IcLivraison, titre: "Livraison à Dakar", texte: "Convenue avec vous, au bon moment." },
] as const;

export default async function Accueil() {
  const [contenu, categories, produits] = await Promise.all([lireContenu(), listerCategories(), listerProduits()]);
  const populaires = produits.filter((p) => p.misEnAvant);
  const { banniere } = contenu;

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-3 pt-3 md:gap-14 md:px-4 md:pt-6">
      {/* Bannière : photo en fond sur téléphone ; grille texte | photo sur ordinateur. */}
      <section className="relative isolate grid h-[min(64svh,540px)] min-h-96 overflow-hidden rounded-[28px] bg-encre text-sur-cuivre md:h-[440px] md:min-h-0 md:grid-cols-[1.05fr_1fr]">
        <div className="absolute inset-0 -z-10 md:relative md:inset-auto md:z-auto md:order-2 md:m-3 md:overflow-hidden md:rounded-[22px]">
          {banniere.imageUrl && (
            <Photo src={banniere.imageUrl} alt="" fill priority sizes="(min-width: 768px) 50vw, 100vw" className="object-cover object-[center_30%]" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-encre via-encre/40 to-encre/5 md:hidden" aria-hidden />
        </div>
        <div className="flex min-w-0 flex-col justify-end gap-4 p-5 pb-6 md:justify-center md:gap-5 md:p-12">
          {banniere.titre && (
            <h1 className="text-[2rem] font-semibold leading-[1.1] tracking-tight [overflow-wrap:anywhere] md:text-5xl">{banniere.titre}</h1>
          )}
          {banniere.texte && <p className="max-w-md text-base text-sur-cuivre/85 md:text-lg">{banniere.texte}</p>}
          <div className="flex flex-wrap gap-2 pt-1">
            <Link href="/catalogue" className="anime group inline-flex items-center gap-2 rounded-full bg-cuivre px-6 font-semibold text-sur-cuivre hover:bg-cuivre-fonce">
              Voir le catalogue
              <IcFleche className="anime size-5 group-hover:translate-x-0.5" />
            </Link>
            {populaires.length > 0 && (
              <Link href="#populaires" className="verre-sombre anime inline-flex items-center rounded-full px-5 font-medium hover:bg-encre/60">
                {contenu.textes.populaires}
              </Link>
            )}
          </div>
        </div>
      </section>

      <ul className="-mt-4 grid gap-3 sm:grid-cols-3 md:-mt-6" aria-label="Nos engagements">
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
          <h2 id="titre-categories" className="text-xl font-semibold md:text-2xl">Catégories</h2>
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
