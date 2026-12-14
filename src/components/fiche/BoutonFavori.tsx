"use client";

import { IconeCoeur } from "@/components/Icones";
import { basculerFavori, useFavoris } from "@/lib/client/favoris";

export function BoutonFavori({ slug, nom }: { slug: string; nom: string }) {
  const actif = useFavoris().includes(slug);
  return (
    <button
      type="button"
      onClick={() => basculerFavori(slug)}
      aria-pressed={actif}
      aria-label={actif ? `Retirer ${nom} des favoris` : `Ajouter ${nom} aux favoris`}
      className={`verre flex size-11 items-center justify-center rounded-full ${actif ? "text-cuivre" : "text-encre"}`}
    >
      <IconeCoeur className="size-6" plein={actif} />
    </button>
  );
}
