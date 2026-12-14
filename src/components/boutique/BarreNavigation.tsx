"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconeAccueil, IconeCatalogue, IconeCoeur, IconePanier } from "@/components/Icones";
import { nombreArticles, usePanier } from "@/lib/client/panier";

const ONGLETS = [
  { href: "/", libelle: "Accueil", Icone: IconeAccueil },
  { href: "/catalogue", libelle: "Catalogue", Icone: IconeCatalogue },
  { href: "/favoris", libelle: "Favoris", Icone: IconeCoeur },
  { href: "/panier", libelle: "Panier", Icone: IconePanier },
] as const;

export function BarreNavigation() {
  return <BarreNavigationVue chemin={usePathname()} />;
}

// Rendu sans onglet actif tant que l'URL n'est pas connue (prérendu).
export function BarreNavigationVue({ chemin }: { chemin: string }) {
  const nombre = nombreArticles(usePanier());
  return (
    <nav aria-label="Navigation principale" className="fixed inset-x-0 bottom-0 z-30 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
      <ul className="verre mx-auto flex max-w-md justify-around rounded-full px-2">
        {ONGLETS.map(({ href, libelle, Icone }) => {
          const actif = chemin !== "" && (href === "/" ? chemin === "/" : chemin.startsWith(href) || (href === "/catalogue" && chemin.startsWith("/produit")));
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={actif ? "page" : undefined}
                className={`relative flex min-w-16 flex-col items-center justify-center px-2 py-1.5 text-xs font-medium ${
                  actif ? "text-cuivre" : "text-encre-douce"
                }`}
              >
                <Icone className="size-6" />
                {libelle}
                {href === "/panier" && nombre > 0 && (
                  <span className="absolute right-2 top-0.5 flex min-w-5 items-center justify-center rounded-full bg-cuivre px-1 text-xs font-semibold text-sur-cuivre">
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
