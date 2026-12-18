"use client";

import { useEffect, useId, useRef, useState } from "react";
import { IcCoche, IcLivraison, IcTelephone } from "@/components/Pictos";

const ATOUTS = [
  { Icone: IcTelephone, court: "Commande", titre: "Commande simple", texte: "Sur WhatsApp, par téléphone ou en ligne." },
  { Icone: IcCoche, court: "Confirmation", titre: "Confirmation par appel", texte: "Nous vous rappelons avant la livraison." },
  { Icone: IcLivraison, court: "Livraison", titre: "Livraison à Dakar", texte: "Convenue avec vous, au bon moment." },
] as const;

// Position de la bulle : collée au bord à gauche et à droite, centrée au milieu (jamais hors de l'écran).
const POSITION = ["left-0", "left-1/2 -translate-x-1/2", "right-0"];

// Nos engagements : trois icônes ; le détail s'affiche dans une bulle au survol, au clavier ou au toucher.
export function AtoutsPied() {
  const id = useId();
  const [ouvert, setOuvert] = useState<number | null>(null);
  const zone = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (ouvert === null) return;
    const fermer = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !zone.current?.contains(e.target as Node)) setOuvert(null);
    };
    document.addEventListener("pointerdown", fermer);
    document.addEventListener("keydown", fermer);
    return () => {
      document.removeEventListener("pointerdown", fermer);
      document.removeEventListener("keydown", fermer);
    };
  }, [ouvert]);

  return (
    <ul ref={zone} className="flex gap-3" aria-label="Nos engagements">
      {ATOUTS.map(({ Icone, court, titre, texte }, i) => (
        <li key={court} className="group relative flex flex-col items-center gap-1">
          <button
            type="button"
            aria-describedby={`${id}-${i}`}
            aria-expanded={ouvert === i}
            aria-label={titre}
            onClick={() => setOuvert((o) => (o === i ? null : i))}
            onKeyDown={(e) => e.key === "Escape" && setOuvert(null)}
            className="anime flex size-11 items-center justify-center rounded-full bg-sur-cuivre/10 text-cuivre-clair ring-1 ring-sur-cuivre/15 hover:bg-sur-cuivre/20"
          >
            <Icone className="size-5" />
          </button>
          <span aria-hidden className="text-xs text-sur-cuivre/70">{court}</span>
          <span
            id={`${id}-${i}`}
            role="tooltip"
            className={`pointer-events-none absolute bottom-full z-20 mb-2 w-56 rounded-xl bg-fond p-3 text-left text-encre transition duration-150 motion-reduce:transition-none ${POSITION[i]} ${
              ouvert === i
                ? "visible translate-y-0 opacity-100"
                : "invisible translate-y-1 opacity-0 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-has-[:focus-visible]:visible group-has-[:focus-visible]:translate-y-0 group-has-[:focus-visible]:opacity-100"
            }`}
          >
            <span className="block text-sm font-semibold">{titre}</span>
            <span className="block text-sm text-encre-douce">{texte}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
