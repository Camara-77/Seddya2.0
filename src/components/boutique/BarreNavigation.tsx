"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { IcAccueil, IcCatalogue, IcCoeur, IcPanier } from "@/components/Pictos";
import { nombreArticles, usePanier } from "@/lib/client/panier";

const ONGLETS = [
  { href: "/", libelle: "Accueil", Icone: IcAccueil },
  { href: "/catalogue", libelle: "Catalogue", Icone: IcCatalogue },
  { href: "/favoris", libelle: "Favoris", Icone: IcCoeur },
  { href: "/panier", libelle: "Panier", Icone: IcPanier },
] as const;

export function BarreNavigation() {
  return <BarreNavigationVue chemin={usePathname()} />;
}

// Barre du bas, téléphone uniquement (sur ordinateur, la navigation est dans l'en-tête).
// Rendu sans onglet actif tant que l'URL n'est pas connue (prérendu).
export function BarreNavigationVue({ chemin }: { chemin: string }) {
  const nombre = nombreArticles(usePanier());
  return (
    <nav aria-label="Navigation principale" className="fixed inset-x-0 bottom-0 z-30 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden">
      <ul className="verre-flottant mx-auto flex max-w-md justify-around rounded-[28px] p-1">
        {ONGLETS.map(({ href, libelle, Icone }) => {
          const actif = chemin !== "" && (href === "/" ? chemin === "/" : chemin.startsWith(href) || (href === "/catalogue" && chemin.startsWith("/produit")));
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                aria-current={actif ? "page" : undefined}
                className={`anime relative flex flex-col items-center justify-center gap-0.5 rounded-3xl py-1.5 text-xs font-medium ${
                  actif ? "bg-surface/80 text-cuivre" : "text-encre-douce"
                }`}
              >
                <Icone className="size-6" {...(href === "/favoris" ? { plein: actif } : {})} />
                {libelle}
                {href === "/panier" && nombre > 0 && (
                  <span className="absolute left-1/2 top-0.5 ml-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-cuivre px-1 text-xs font-semibold leading-none text-sur-cuivre ring-2 ring-fond">
                    <span className="sr-only">, </span>
                    {nombre}
                    <span className="sr-only"> article{nombre > 1 ? "s" : ""}</span>
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
