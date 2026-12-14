import type { ReactNode } from "react";
import { IcChevronBas } from "@/components/Pictos";

// Champs modernes partagés avec la boutique (icône, erreurs en ligne, compteur…).
export { Champ, Zone, Selection, Interrupteur, DeposerImage } from "@/components/formulaire/Champs";

export function Carte({ titre, icone, description, children }: { titre?: string; icone?: ReactNode; description?: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4 rounded-seddya border border-bordure bg-surface p-4 md:p-5">
      {titre && (
        <div className="flex items-start gap-3">
          {icone && <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-cuivre-doux text-cuivre">{icone}</span>}
          <div className="flex flex-col">
            <h2 className="text-lg font-semibold leading-tight">{titre}</h2>
            {description && <p className="text-sm text-encre-douce">{description}</p>}
          </div>
        </div>
      )}
      {children}
    </section>
  );
}

export function PageAdmin({ titre, sousTitre, action, children }: { titre: string; sousTitre?: string; action?: ReactNode; children: ReactNode }) {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-5 px-4 pt-5 pb-28 md:px-8 md:pt-8 md:pb-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">{titre}</h1>
          {sousTitre && <p className="text-sm text-encre-douce">{sousTitre}</p>}
        </div>
        {action}
      </div>
      {children}
    </main>
  );
}

// État vide illustré : grande pastille avec icône, titre et aide.
export function EtatVide({ icone, titre, texte, action }: { icone: ReactNode; titre: string; texte?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-seddya border border-dashed border-bordure bg-surface px-6 py-10 text-center">
      <span className="flex size-16 items-center justify-center rounded-full bg-cuivre-doux text-cuivre">{icone}</span>
      <p className="text-lg font-semibold">{titre}</p>
      {texte && <p className="max-w-sm text-sm text-encre-douce">{texte}</p>}
      {action}
    </div>
  );
}

export function Chargement() {
  return (
    <div role="status" className="flex flex-col gap-3" aria-label="Chargement">
      {[0, 1, 2].map((i) => (
        <div key={i} className="h-20 rounded-seddya bg-fond-doux motion-safe:animate-pulse" />
      ))}
    </div>
  );
}

// Section repliable (page Contenu) : titre clair, aide en une phrase, contenu caché tant qu'on ne l'ouvre pas.
export function SectionRepliable({
  titre,
  icone,
  description,
  ouvert,
  etat,
  children,
}: {
  titre: string;
  icone?: ReactNode;
  description?: string;
  ouvert?: boolean;
  etat?: { fait: boolean; libelle: string };
  children: ReactNode;
}) {
  return (
    <details open={ouvert} className="group rounded-seddya border border-bordure bg-surface">
      <summary className="flex min-h-16 cursor-pointer list-none items-center gap-3 p-4 md:px-5 [&::-webkit-details-marker]:hidden">
        {icone && <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-cuivre-doux text-cuivre">{icone}</span>}
        <span className="flex flex-1 flex-col">
          <span className="text-lg font-semibold leading-tight">{titre}</span>
          {description && <span className="text-sm text-encre-douce">{description}</span>}
        </span>
        {etat && (
          <span className={`hidden rounded-full px-3 py-1 text-xs font-semibold sm:inline ${etat.fait ? "bg-vert-doux text-vert" : "bg-gris-doux text-encre-douce"}`}>
            {etat.libelle}
          </span>
        )}
        <IcChevronBas className="size-5 shrink-0 text-encre-douce transition-transform group-open:rotate-180" />
      </summary>
      <div className="flex flex-col gap-4 border-t border-bordure p-4 md:p-5">{children}</div>
    </details>
  );
}
