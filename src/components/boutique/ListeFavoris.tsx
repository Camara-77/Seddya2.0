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
      <div className="neo-leger flex flex-col items-start gap-4 rounded-[22px] p-6">
        <p className="font-medium">Touchez le cœur sur un produit pour le retrouver ici.</p>
        <Link href="/catalogue" className="anime flex items-center rounded-full bg-cuivre px-6 font-semibold text-sur-cuivre hover:bg-cuivre-fonce">
          Voir le catalogue
        </Link>
      </div>
    );
  }
  return <GrilleProduits produits={favoris} />;
}
