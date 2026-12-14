import type { Statut } from "@/lib/admin/lecture";

const STYLES: Record<Statut, { libelle: string; classe: string }> = {
  recue: { libelle: "Reçue", classe: "bg-cuivre-doux text-cuivre" },
  validee: { libelle: "Validée", classe: "bg-bleu-doux text-bleu" },
  livree: { libelle: "Livrée", classe: "bg-vert-doux text-vert" },
  annulee: { libelle: "Annulée", classe: "bg-gris-doux text-gris" },
};

export function BadgeStatut({ statut }: { statut: Statut }) {
  const s = STYLES[statut];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${s.classe}`}>
      <span aria-hidden="true" className="size-2 rounded-full bg-current" />
      {s.libelle}
    </span>
  );
}

export type StatutMessage = "nouveau" | "traite" | "archive";
const STYLES_MESSAGE: Record<StatutMessage, { libelle: string; classe: string }> = {
  nouveau: { libelle: "Nouveau", classe: "bg-cuivre-doux text-cuivre" },
  traite: { libelle: "Traité", classe: "bg-vert-doux text-vert" },
  archive: { libelle: "Archivé", classe: "bg-gris-doux text-gris" },
};

export function BadgeMessage({ statut }: { statut: StatutMessage }) {
  const s = STYLES_MESSAGE[statut];
  return <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${s.classe}`}>{s.libelle}</span>;
}

// Pastille de compteur (navigation).
export function Compteur({ n, libelle }: { n: number; libelle: string }) {
  if (n <= 0) return null;
  return (
    <span className="ml-auto inline-flex min-w-6 items-center justify-center rounded-full bg-cuivre px-1.5 text-xs font-semibold leading-6 text-sur-cuivre">
      {n > 99 ? "99+" : n}
      <span className="sr-only"> {libelle}</span>
    </span>
  );
}
