"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Compteur } from "./Badges";
import { IcCommandes, IcContenu, IcMessage, IcProduits, IcStock, IcVentes } from "./Icones";

export type Compteurs = { commandes: number; messages: number };

const ONGLETS: { href: string; libelle: string; icone: (c: string) => ReactNode; compteur?: keyof Compteurs }[] = [
  { href: "/admin", libelle: "Ventes", icone: (c) => <IcVentes className={c} /> },
  { href: "/admin/commandes", libelle: "Commandes", icone: (c) => <IcCommandes className={c} />, compteur: "commandes" },
  { href: "/admin/produits", libelle: "Produits", icone: (c) => <IcProduits className={c} /> },
  { href: "/admin/stock", libelle: "Stock", icone: (c) => <IcStock className={c} /> },
  { href: "/admin/messages", libelle: "Messages", icone: (c) => <IcMessage className={c} />, compteur: "messages" },
  { href: "/admin/contenu", libelle: "Contenu", icone: (c) => <IcContenu className={c} /> },
];

const LIBELLES_COMPTEUR = { commandes: "nouvelles commandes", messages: "messages non lus" } as const;

function estActif(chemin: string, href: string) {
  return href === "/admin" ? chemin === "/admin" : chemin.startsWith(href);
}

// Barre latérale (tablette / ordinateur).
export function NavLaterale({ compteurs }: { compteurs: Compteurs }) {
  const chemin = usePathname();
  return (
    <nav aria-label="Back-office" className="flex flex-col gap-1">
      {ONGLETS.map((o) => {
        const actif = estActif(chemin, o.href);
        return (
          <Link
            key={o.href}
            href={o.href}
            aria-current={actif ? "page" : undefined}
            className={`flex items-center gap-3 rounded-seddya px-3 font-medium ${actif ? "bg-cuivre-doux text-cuivre" : "text-encre-douce hover:bg-fond-doux hover:text-encre"}`}
          >
            {o.icone("size-5")}
            {o.libelle}
            {o.compteur && <Compteur n={compteurs[o.compteur]} libelle={LIBELLES_COMPTEUR[o.compteur]} />}
          </Link>
        );
      })}
    </nav>
  );
}

// Barre du bas (téléphone).
export function NavBas({ compteurs }: { compteurs: Compteurs }) {
  const chemin = usePathname();
  return (
    <nav aria-label="Back-office" className="fixed inset-x-0 bottom-0 z-30 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] md:hidden">
      <ul className="verre defilement-x mx-auto flex max-w-xl rounded-seddya px-1">
        {ONGLETS.map((o) => {
          const actif = estActif(chemin, o.href);
          const n = o.compteur ? compteurs[o.compteur] : 0;
          return (
            <li key={o.href} className="min-w-16 flex-1">
              <Link
                href={o.href}
                aria-current={actif ? "page" : undefined}
                className={`relative flex min-h-14 flex-col items-center justify-center gap-0.5 px-1 text-xs font-medium ${actif ? "text-cuivre" : "text-encre-douce"}`}
              >
                {o.icone("size-5")}
                {o.libelle}
                {n > 0 && (
                  <span className="absolute top-1 right-1/2 translate-x-5 rounded-full bg-cuivre px-1.5 text-xs font-semibold leading-5 text-sur-cuivre">
                    {n > 99 ? "99+" : n}
                    <span className="sr-only"> {o.compteur && LIBELLES_COMPTEUR[o.compteur]}</span>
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
