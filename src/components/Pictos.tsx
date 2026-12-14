// Pictogrammes partagés (back-office et formulaires) (tracés inspirés de Lucide, SVG en ligne, sans dépendance).
// Aucun logo de marque n'est redessiné ici : l'icône « message » est une bulle générique.
import type { ReactNode } from "react";

type P = { className?: string };

function Icone({ className = "size-5", children }: P & { children: ReactNode }) {
  return (
    <svg
      width={24}
      height={24}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      {children}
    </svg>
  );
}

export const IcVentes = (p: P) => (<Icone {...p}><path d="M3 3v18h18" /><path d="m7 15 4-4 3 3 5-6" /></Icone>);
export const IcCommandes = (p: P) => (<Icone {...p}><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" /><path d="M3 6h18" /><path d="M16 10a4 4 0 0 1-8 0" /></Icone>);
export const IcProduits = (p: P) => (<Icone {...p}><path d="m7.5 4.3 9 5.2" /><path d="M21 8a2 2 0 0 0-1-1.7l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.7l7 4a2 2 0 0 0 2 0l7-4a2 2 0 0 0 1-1.7z" /><path d="M3.3 7 12 12l8.7-5" /><path d="M12 22V12" /></Icone>);
export const IcStock = (p: P) => (<Icone {...p}><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></Icone>);
export const IcContenu = (p: P) => (<Icone {...p}><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" /></Icone>);
export const IcTelephone = (p: P) => (<Icone {...p}><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" /></Icone>);
export const IcMessage = (p: P) => (<Icone {...p}><path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 8.6 8.6 0 0 1-3.8-.9L3 21l1.9-5A8.4 8.4 0 0 1 12 3a8.5 8.5 0 0 1 9 8.5z" /></Icone>);
export const IcValider = (p: P) => (<Icone {...p}><path d="M20 6 9 17l-5-5" /></Icone>);
export const IcLivraison = (p: P) => (<Icone {...p}><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2" /><path d="M15 18H9" /><path d="M19 18h2a1 1 0 0 0 1-1v-3.6a1 1 0 0 0-.2-.6l-3.5-4.4A1 1 0 0 0 17.5 8H14" /><circle cx="17" cy="18" r="2" /><circle cx="7" cy="18" r="2" /></Icone>);
export const IcAnnuler = (p: P) => (<Icone {...p}><path d="M18 6 6 18" /><path d="m6 6 12 12" /></Icone>);
export const IcPlus = (p: P) => (<Icone {...p}><path d="M5 12h14" /><path d="M12 5v14" /></Icone>);
export const IcMoins = (p: P) => (<Icone {...p}><path d="M5 12h14" /></Icone>);
export const IcEnvoi = (p: P) => (<Icone {...p}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="m17 8-5-5-5 5" /><path d="M12 3v12" /></Icone>);
export const IcImage = (p: P) => (<Icone {...p}><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="9" cy="9" r="2" /><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21" /></Icone>);
export const IcSupprimer = (p: P) => (<Icone {...p}><path d="M3 6h18" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" /><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></Icone>);
export const IcCopier = (p: P) => (<Icone {...p}><rect x="8" y="8" width="14" height="14" rx="2" /><path d="M4 16a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2" /></Icone>);
export const IcVisible = (p: P) => (<Icone {...p}><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></Icone>);
export const IcMasque = (p: P) => (<Icone {...p}><path d="M9.9 4.2A10 10 0 0 1 12 4c6.4 0 10 8 10 8a18 18 0 0 1-2.2 3.2" /><path d="M6.6 6.6A18 18 0 0 0 2 12s3.6 8 10 8a9.7 9.7 0 0 0 5.4-1.6" /><path d="m2 2 20 20" /></Icone>);
export const IcCloche = (p: P) => (<Icone {...p}><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0" /></Icone>);
export const IcSortie = (p: P) => (<Icone {...p}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><path d="m16 17 5-5-5-5" /><path d="M21 12H9" /></Icone>);
export const IcLien = (p: P) => (<Icone {...p}><path d="M15 3h6v6" /><path d="M10 14 21 3" /><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" /></Icone>);
export const IcEtoile = (p: P) => (<Icone {...p}><path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z" /></Icone>);
export const IcCible = (p: P) => (<Icone {...p}><circle cx="12" cy="12" r="10" /><circle cx="12" cy="12" r="6" /><circle cx="12" cy="12" r="2" /></Icone>);
export const IcRetour = (p: P) => (<Icone {...p}><path d="m15 18-6-6 6-6" /></Icone>);
export const IcMagasin = (p: P) => (<Icone {...p}><path d="m2 7 4.4-4.4A2 2 0 0 1 7.8 2h8.4a2 2 0 0 1 1.4.6L22 7" /><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" /><path d="M2 7h20v3a2 2 0 0 1-2 2 2.7 2.7 0 0 1-2-1 2.7 2.7 0 0 1-4 0 2.7 2.7 0 0 1-4 0 2.7 2.7 0 0 1-4 0 2.7 2.7 0 0 1-2 1 2 2 0 0 1-2-2z" /></Icone>);
export const IcEmail = (p: P) => (<Icone {...p}><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 7-10 6L2 7" /></Icone>);
export const IcArchive = (p: P) => (<Icone {...p}><rect x="2" y="3" width="20" height="5" rx="1" /><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8" /><path d="M10 12h4" /></Icone>);
export const IcBoite = (p: P) => (<Icone {...p}><path d="M22 12h-6l-2 3h-4l-2-3H2" /><path d="M5.5 5.1 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.5-6.9A2 2 0 0 0 16.8 4H7.2a2 2 0 0 0-1.7 1.1z" /></Icone>);
export const IcLocalisation = (p: P) => (<Icone {...p}><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z" /><circle cx="12" cy="10" r="3" /></Icone>);
export const IcReinitialiser = (p: P) => (<Icone {...p}><path d="M3 12a9 9 0 1 0 9-9 9.8 9.8 0 0 0-6.7 2.7L3 8" /><path d="M3 3v5h5" /></Icone>);
export const IcPersonne = (p: P) => (<Icone {...p}><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></Icone>);
export const IcCadenas = (p: P) => (<Icone {...p}><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></Icone>);
export const IcPrix = (p: P) => (<Icone {...p}><path d="M12.6 2.6A2 2 0 0 0 11.2 2H4a2 2 0 0 0-2 2v7.2a2 2 0 0 0 .6 1.4l8.7 8.7a2.4 2.4 0 0 0 3.4 0l6.6-6.6a2.4 2.4 0 0 0 0-3.4z" /><circle cx="7.5" cy="7.5" r="1" /></Icone>);
export const IcTexte = (p: P) => (<Icone {...p}><path d="M4 7V4h16v3" /><path d="M9 20h6" /><path d="M12 4v16" /></Icone>);
export const IcCouleur = (p: P) => (<Icone {...p}><circle cx="13.5" cy="6.5" r="1" /><circle cx="17.5" cy="10.5" r="1" /><circle cx="8.5" cy="7.5" r="1" /><circle cx="6.5" cy="12.5" r="1" /><path d="M12 2a10 10 0 0 0 0 20 1.7 1.7 0 0 0 1.7-1.7c0-.4-.2-.8-.4-1.1a1.7 1.7 0 0 1 1.2-2.9h2A5.6 5.6 0 0 0 22 10.8C22 6 17.5 2 12 2z" /></Icone>);
export const IcMesure = (p: P) => (<Icone {...p}><path d="M8 2h8" /><path d="M9 2v2.8a4 4 0 0 1-.7 2.2L7.7 8A4 4 0 0 0 7 10.2V20a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-9.8a4 4 0 0 0-.7-2.2l-.6-1A4 4 0 0 1 15 4.8V2" /></Icone>);
export const IcDossier = (p: P) => (<Icone {...p}><path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.7-.9l-.8-1.2A2 2 0 0 0 7.9 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2z" /></Icone>);
export const IcAlerte = (p: P) => (<Icone {...p}><circle cx="12" cy="12" r="10" /><path d="M12 8v4" /><path d="M12 16h.01" /></Icone>);
export const IcCoche = (p: P) => (<Icone {...p}><circle cx="12" cy="12" r="10" /><path d="m9 12 2 2 4-4" /></Icone>);
export const IcInfo = (p: P) => (<Icone {...p}><circle cx="12" cy="12" r="10" /><path d="M12 16v-4" /><path d="M12 8h.01" /></Icone>);
export const IcChevronBas = (p: P) => (<Icone {...p}><path d="m6 9 6 6 6-6" /></Icone>);
export const IcSlug = (p: P) => (<Icone {...p}><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7" /><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" /></Icone>);

// Boutique : navigation, panier, recherche.
export const IcAccueil = (p: P) => (<Icone {...p}><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" /></Icone>);
export const IcCatalogue = (p: P) => (<Icone {...p}><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></Icone>);
export const IcCoeur = ({ plein, ...p }: P & { plein?: boolean }) => (
  <Icone {...p}><path fill={plein ? "currentColor" : "none"} d="M12 20s-7.5-4.6-9.2-9.3C1.6 7.3 3.9 4 7.2 4c2 0 3.6 1.1 4.8 2.8C13.2 5.1 14.8 4 16.8 4c3.3 0 5.6 3.3 4.4 6.7C19.5 15.4 12 20 12 20z" /></Icone>
);
export const IcPanier = (p: P) => (<Icone {...p}><circle cx="9" cy="20" r="1.3" /><circle cx="18" cy="20" r="1.3" /><path d="M2.5 3h2.3l2.6 12.2a1.5 1.5 0 0 0 1.5 1.2h8.9a1.5 1.5 0 0 0 1.4-1.1L21.5 7H6" /></Icone>);
export const IcPanierAjout = (p: P) => (<Icone {...p}><circle cx="9" cy="20" r="1.3" /><circle cx="18" cy="20" r="1.3" /><path d="M2.5 3h2.3l2.6 12.2a1.5 1.5 0 0 0 1.5 1.2h8.9a1.5 1.5 0 0 0 1.4-1.1L21.5 7H17" /><path d="M12 4v6" /><path d="M9 7h6" /></Icone>);
export const IcRecherche = (p: P) => (<Icone {...p}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></Icone>);
export const IcFleche = (p: P) => (<Icone {...p}><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></Icone>);
