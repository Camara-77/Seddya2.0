import type { ReactNode } from "react";
import { CLASSE_DESCRIPTION, CLASSE_TITRE, type TailleTexte } from "@/lib/banniere";

// Textes d'une photo de la bannière, centrés en bas sur un dégradé (boutique et aperçu du back-office).
// Le parent doit être un conteneur (« @container ») et porter la photo en fond.
export function TexteSlide({
  titre,
  description,
  tailleTitre = "moyen",
  tailleDescription = "moyen",
  balise: Titre = "p",
  bouton,
}: {
  titre: string;
  description: string;
  tailleTitre?: TailleTexte;
  tailleDescription?: TailleTexte;
  balise?: "h1" | "h2" | "p";
  bouton: ReactNode;
}) {
  const avecTexte = Boolean(titre || description);
  return (
    <>
      <div
        aria-hidden
        className={`absolute inset-x-0 bottom-0 -z-10 bg-gradient-to-t ${avecTexte ? "h-full from-encre via-encre/60 to-transparent" : "h-1/2 from-encre/70 to-transparent"}`}
      />
      <div className="flex min-w-0 flex-col items-center gap-3 px-5 pt-16 pb-16 text-center text-sur-cuivre">
        {titre && <Titre className={`max-w-3xl text-balance font-semibold leading-[1.1] tracking-tight [overflow-wrap:anywhere] ${CLASSE_TITRE[tailleTitre]}`}>{titre}</Titre>}
        {description && <p className={`max-w-2xl whitespace-pre-line text-pretty leading-snug [overflow-wrap:anywhere] ${CLASSE_DESCRIPTION[tailleDescription]}`}>{description}</p>}
        <div className="pt-1">{bouton}</div>
      </div>
    </>
  );
}
