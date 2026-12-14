import Link from "next/link";
import { Photo } from "@/components/Photo";
import type { ContenuSite } from "@/lib/donnees/types";

// Logo par défaut du dépôt ; remplacé par site_content.logo quand il est renseigné dans le back-office.
const LOGO_PAR_DEFAUT = "/logo-seddya.png";

// Logo Seddya, toujours à gauche de l'en-tête.
export function Logo({ logo }: { logo: ContenuSite["logo"] }) {
  const src = logo.url ?? LOGO_PAR_DEFAUT;
  const alt = logo.alt || "Seddya";
  return (
    <Link href="/" aria-label={`${alt} — accueil`} className="flex h-11 shrink-0 items-center rounded-full px-2">
      <Photo src={src} alt={alt} width={95} height={28} className="h-7 w-auto" priority />
    </Link>
  );
}
