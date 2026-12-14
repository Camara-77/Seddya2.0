import Link from "next/link";
import { Photo } from "@/components/Photo";
import type { ContenuSite } from "@/lib/donnees/types";

// Logo par défaut du dépôt ; remplacé par site_content.logo quand il est renseigné dans le back-office.
const LOGO_PAR_DEFAUT = "/logo-seddya.png";

// Pastille en verre dépoli, en haut à gauche.
export function Logo({ logo }: { logo: ContenuSite["logo"] }) {
  const src = logo.url ?? LOGO_PAR_DEFAUT;
  const alt = logo.alt || "Seddya";
  return (
    <Link href="/" aria-label={`${alt} — accueil`} className="verre inline-flex h-11 items-center rounded-full px-4">
      <Photo src={src} alt={alt} width={81} height={24} className="h-6 w-auto" priority />
    </Link>
  );
}
