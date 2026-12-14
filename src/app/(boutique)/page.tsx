import Link from "next/link";
import { Logo } from "@/components/boutique/Logo";
import { PucesCategories } from "@/components/boutique/PucesCategories";
import { GrilleProduits } from "@/components/boutique/CarteProduit";
import { Photo } from "@/components/Photo";
import { lireContenu, listerCategories, listerProduits } from "@/lib/donnees/source";

export default async function Accueil() {
  const [contenu, categories, produits] = await Promise.all([lireContenu(), listerCategories(), listerProduits()]);
  const populaires = produits.filter((p) => p.misEnAvant);
  const { banniere } = contenu;

  return (
    <main className="flex flex-col gap-6">
      <section className="relative isolate flex h-[46svh] min-h-80 flex-col justify-between overflow-hidden bg-encre px-4 pb-6 pt-3 text-sur-cuivre md:h-[420px]">
        {banniere.imageUrl && (
          <Photo src={banniere.imageUrl} alt="" fill priority sizes="100vw" className="-z-10 object-cover object-[center_30%]" />
        )}
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-encre/70 via-encre/10 to-transparent" aria-hidden />
        <div className="mx-auto w-full max-w-6xl">
          <Logo logo={contenu.logo} />
        </div>
        <div className="mx-auto flex w-full max-w-6xl flex-col items-start gap-3">
          {banniere.titre && <h1 className="max-w-xl text-3xl font-semibold leading-tight md:text-5xl">{banniere.titre}</h1>}
          {banniere.texte && <p className="max-w-md">{banniere.texte}</p>}
          <Link href="/catalogue" className="verre-sombre inline-flex items-center rounded-full px-6 font-semibold">
            Voir le catalogue
          </Link>
        </div>
      </section>

      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4">
        {categories.length > 0 && <PucesCategories categories={categories} />}
        <section aria-labelledby="populaires" className="flex flex-col gap-4">
          <div className="flex items-baseline justify-between">
            <h2 id="populaires" className="text-xl font-semibold">{contenu.textes.populaires}</h2>
            <Link href="/catalogue" className="flex items-center text-sm font-medium text-cuivre">Tout voir</Link>
          </div>
          {populaires.length > 0 ? (
            <GrilleProduits produits={populaires} />
          ) : (
            <p className="text-encre-douce">Les produits arrivent bientôt.</p>
          )}
        </section>
        <footer className="flex flex-wrap items-center gap-x-4 pt-4 text-sm text-encre-douce">
          {contenu.footer.texte && <p>{contenu.footer.texte}</p>}
          <Link href="/mentions-legales" className="flex items-center underline">Mentions légales</Link>
        </footer>
      </div>
    </main>
  );
}
