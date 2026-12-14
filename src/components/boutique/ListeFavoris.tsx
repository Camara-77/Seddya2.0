"use client";

import Link from "next/link";
import { useFavoris } from "@/lib/client/favoris";
import type { Produit } from "@/lib/donnees/types";
import { GrilleProduits } from "./CarteProduit";

export function ListeFavoris({ produits }: { produits: Produit[] }) {
  const slugs = useFavoris();
  const favoris = produits.filter((p) => slugs.includes(p.slug));
  if (favoris.length === 0) {
    return (
      <div className="flex flex-col items-start gap-4 py-8">
        <p className="text-encre-douce">Touchez le cœur sur un produit pour le retrouver ici.</p>
        <Link href="/catalogue" className="flex items-center rounded-full bg-cuivre px-6 font-semibold text-sur-cuivre">
          Voir le catalogue
        </Link>
      </div>
    );
  }
  return <GrilleProduits produits={favoris} />;
}
