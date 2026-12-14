"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { IcCoche, IcPanierAjout } from "@/components/Pictos";
import { ajouterAuPanier } from "@/lib/client/panier";
import { suivre } from "@/lib/client/meta";
import type { Variante } from "@/lib/donnees/types";
import { libelleVariante } from "@/lib/format";

type Props = {
  produit: { slug: string; nom: string; image: string | null };
  /** Variante à ajouter directement ; null : il faut choisir sur la fiche. */
  variante: Variante | null;
  lien: string;
};

const bouton =
  "anime relative z-10 flex size-11 shrink-0 items-center justify-center rounded-full bg-encre text-sur-cuivre hover:bg-cuivre active:scale-90";

// Bouton rond « Ajouter » des cartes produits.
export function AjoutRapide({ produit, variante, lien }: Props) {
  const [ajoute, setAjoute] = useState(false);

  useEffect(() => {
    if (!ajoute) return;
    const t = window.setTimeout(() => setAjoute(false), 1800);
    return () => window.clearTimeout(t);
  }, [ajoute]);

  if (!variante) {
    return (
      <Link href={lien} aria-label={`Choisir les options de ${produit.nom}`} className={bouton}>
        <IcPanierAjout className="size-5" />
      </Link>
    );
  }

  return (
    <>
      <button
        type="button"
        aria-label={`Ajouter ${produit.nom} au panier`}
        onClick={() => {
          ajouterAuPanier({
            variantId: variante.id,
            produitSlug: produit.slug,
            nom: produit.nom,
            libelle: libelleVariante(variante),
            prixFcfa: variante.prixFcfa,
            image: produit.image,
          });
          suivre("AddToCart", {
            content_ids: [produit.slug],
            content_name: produit.nom,
            content_type: "product",
            value: variante.prixFcfa,
            currency: "XOF",
          });
          setAjoute(true);
        }}
        className={`${bouton} ${ajoute ? "bg-vert hover:bg-vert" : ""}`}
      >
        {ajoute ? <IcCoche className="size-5" /> : <IcPanierAjout className="size-5" />}
      </button>
      <span role="status" className="sr-only">{ajoute ? `${produit.nom} ajouté au panier` : ""}</span>
    </>
  );
}
