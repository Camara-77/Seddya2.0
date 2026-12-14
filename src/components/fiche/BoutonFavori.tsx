"use client";

import { IcCoeur } from "@/components/Pictos";
import { basculerFavori, useFavoris } from "@/lib/client/favoris";

export function BoutonFavori({ slug, nom, className = "" }: { slug: string; nom: string; className?: string }) {
  const actif = useFavoris().includes(slug);
  return (
    <button
      type="button"
      onClick={() => basculerFavori(slug)}
      aria-pressed={actif}
      aria-label={actif ? `Retirer ${nom} des favoris` : `Ajouter ${nom} aux favoris`}
      className={`verre anime flex size-11 items-center justify-center rounded-full active:scale-90 ${actif ? "text-cuivre" : "text-encre"} ${className}`}
    >
      <IcCoeur className="size-[22px]" plein={actif} />
    </button>
  );
}
