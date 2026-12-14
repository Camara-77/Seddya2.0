"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { IcCoeur, IcPanier, IcRecherche } from "@/components/Pictos";
import { nombreArticles, usePanier } from "@/lib/client/panier";
import type { Categorie, ContenuSite } from "@/lib/donnees/types";
import { Logo } from "./Logo";

type Props = { logo: ContenuSite["logo"]; categories: Categorie[] };

// Catégories affichées dans la barre (ordinateur) ; les autres restent dans le catalogue.
const CATEGORIES_EN_TETE = 4;

export function EnTeteBoutique(props: Props) {
  const chemin = usePathname();
  const categorie = useSearchParams().get("categorie");
  return <EnTeteBoutiqueVue {...props} chemin={chemin} categorie={categorie} />;
}

// En-tête collant en verre dépoli : logo à gauche, navigation au centre (ordinateur), icônes à droite.
// Rendu sans lien actif tant que l'URL n'est pas connue (prérendu).
export function EnTeteBoutiqueVue({ logo, categories, chemin = "", categorie = null }: Props & { chemin?: string; categorie?: string | null }) {
  const nombre = nombreArticles(usePanier());
  const liens = [
    { href: "/", libelle: "Accueil", actif: chemin === "/" },
    { href: "/catalogue", libelle: "Catalogue", actif: chemin === "/catalogue" && !categorie },
    ...categories.slice(0, CATEGORIES_EN_TETE).map((c) => ({
      href: `/catalogue?categorie=${c.slug}`,
      libelle: c.nom,
      actif: chemin === "/catalogue" && categorie === c.slug,
    })),
  ];
  const icone = "anime flex size-11 items-center justify-center rounded-full hover:bg-surface/70";

  return (
    <header className="sticky top-0 z-30 px-3 pt-2 md:px-4 md:pt-3">
      <div className="verre-flottant mx-auto flex h-14 max-w-6xl items-center gap-2 rounded-full pl-2 pr-1.5 md:h-16 md:pl-3">
        <Logo logo={logo} />
        <nav aria-label="Rubriques" className="mx-auto hidden md:block">
          <ul className="flex items-center gap-1">
            {liens.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  aria-current={l.actif ? "page" : undefined}
                  className={`anime flex items-center rounded-full px-4 text-sm font-medium ${
                    l.actif ? "bg-surface text-cuivre" : "text-encre-douce hover:bg-surface/70 hover:text-encre"
                  }`}
                >
                  {l.libelle}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="ml-auto flex items-center gap-0.5 md:ml-0">
          <form role="search" action="/catalogue" className="champ-recherche mr-1 hidden w-60 pl-3.5 pr-1 xl:flex">
            <IcRecherche className="size-5 text-encre" />
            <label htmlFor="recherche-entete" className="sr-only">Rechercher un produit</label>
            <input id="recherche-entete" name="q" type="search" placeholder="Rechercher…" enterKeyHint="search" maxLength={60} />
          </form>
          <Link href="/catalogue?recherche=1#recherche" aria-label="Rechercher un produit" className={`${icone} xl:hidden`}>
            <IcRecherche className="size-[22px]" />
          </Link>
          <Link href="/favoris" aria-label="Favoris" aria-current={chemin === "/favoris" ? "page" : undefined} className={`${icone} hidden md:flex`}>
            <IcCoeur className="size-[22px]" plein={chemin === "/favoris"} />
          </Link>
          <Link
            href="/panier"
            aria-current={chemin === "/panier" ? "page" : undefined}
            className="anime relative flex size-11 items-center justify-center rounded-full bg-encre text-sur-cuivre hover:bg-cuivre"
          >
            <IcPanier className="size-[22px]" />
            <span className="sr-only">Panier{nombre > 0 ? `, ${nombre} article${nombre > 1 ? "s" : ""}` : ""}</span>
            {nombre > 0 && (
              <span aria-hidden="true" className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-cuivre px-1 text-xs font-semibold leading-none text-sur-cuivre ring-2 ring-fond">
                {nombre}
              </span>
            )}
          </Link>
        </div>
      </div>
    </header>
  );
}
