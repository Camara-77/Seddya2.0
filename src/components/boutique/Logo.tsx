import Link from "next/link";
import { Photo } from "@/components/Photo";
import type { ContenuSite } from "@/lib/donnees/types";

// Pastille en verre dépoli, en haut à gauche. Le fichier vient de site_content.logo.
export function Logo({ logo, sombre = false }: { logo: ContenuSite["logo"]; sombre?: boolean }) {
  return (
    <Link
      href="/"
      aria-label={`${logo.alt} — accueil`}
      className={`${sombre ? "verre-sombre" : "verre"} inline-flex h-12 items-center rounded-full px-4`}
    >
      {logo.url ? (
        <Photo src={logo.url} alt={logo.alt} width={120} height={32} className="h-8 w-auto" priority />
      ) : (
        <span className={`text-lg font-semibold tracking-tight ${sombre ? "" : "text-cuivre"}`}>{logo.alt}</span>
      )}
    </Link>
  );
}
