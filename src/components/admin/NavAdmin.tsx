"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ONGLETS = [
  { href: "/admin", libelle: "Ventes" },
  { href: "/admin/commandes", libelle: "Commandes" },
  { href: "/admin/produits", libelle: "Produits" },
  { href: "/admin/stock", libelle: "Stock" },
  { href: "/admin/contenu", libelle: "Contenu" },
] as const;

export function NavAdmin() {
  const chemin = usePathname();
  return (
    <nav aria-label="Back-office" className="fixed inset-x-0 bottom-0 z-30 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
      <ul className="verre defilement-x mx-auto flex max-w-xl rounded-full px-1">
        {ONGLETS.map(({ href, libelle }) => {
          const actif = href === "/admin" ? chemin === "/admin" : chemin.startsWith(href);
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                aria-current={actif ? "page" : undefined}
                className={`flex items-center justify-center whitespace-nowrap px-3 text-sm font-medium ${actif ? "text-cuivre" : "text-encre-douce"}`}
              >
                {libelle}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
