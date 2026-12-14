import type { CSSProperties } from "react";
import type { LienReseau } from "@/lib/reseaux/reseaux";
import { LOGOS_RESEAUX } from "@/lib/reseaux/logos";

// Logos monochromes clairs (pied de page sombre) qui prennent la couleur de la marque au survol.
export function LiensReseaux({ reseaux }: { reseaux: LienReseau[] }) {
  if (reseaux.length === 0) return null;
  return (
    <ul className="flex flex-wrap gap-2" aria-label="Réseaux sociaux">
      {reseaux.map((r) => {
        const logo = LOGOS_RESEAUX[r.id];
        return (
          <li key={r.id}>
            <a
              href={r.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${r.nom} (nouvel onglet)`}
              title={r.nom}
              style={{ "--marque": logo.fond, "--marque-icone": logo.icone } as CSSProperties}
              className="anime flex size-11 items-center justify-center rounded-full bg-sur-cuivre/10 text-sur-cuivre ring-1 ring-sur-cuivre/15 hover:-translate-y-0.5 hover:bg-[var(--marque)] hover:text-[var(--marque-icone)] focus-visible:bg-[var(--marque)] focus-visible:text-[var(--marque-icone)]"
            >
              <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
                <path d={logo.d} />
              </svg>
            </a>
          </li>
        );
      })}
    </ul>
  );
}
