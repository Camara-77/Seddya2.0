"use server";

import { refresh, updateTag } from "next/cache";
import { clientAdmin } from "./garde";
import { echec, envoyerImage, executer, fichierImage, reussite, texte, type EtatAction } from "./outils";

type Valeur = Record<string, unknown>;

async function lireValeur(supabase: Awaited<ReturnType<typeof clientAdmin>>, cle: string): Promise<Valeur> {
  const { data } = await supabase.from("site_content").select("valeur").eq("cle", cle).maybeSingle();
  return (data?.valeur as Valeur | undefined) ?? {};
}

const SECTIONS = ["logo", "banniere", "textes", "footer", "mentions_legales", "whatsapp", "meta"] as const;
type Section = (typeof SECTIONS)[number];

export async function enregistrerContenu(_: EtatAction, fd: FormData): Promise<EtatAction> {
  return executer(async () => {
    const supabase = await clientAdmin();
    const cle = texte(fd, "cle", 40) as Section;
    if (!SECTIONS.includes(cle)) return echec("Section inconnue.");
    const actuelle = await lireValeur(supabase, cle);
    let valeur: Valeur;

    switch (cle) {
      case "logo": {
        const fichier = fichierImage(fd, "fichier");
        const envoi = fichier ? await envoyerImage(supabase, fichier, "logo") : null;
        valeur = { ...actuelle, alt: texte(fd, "alt", 80) || "Seddya", ...(envoi ? { url: envoi.url, chemin: envoi.chemin } : {}) };
        if (fd.get("retirer") === "on") valeur = { ...valeur, url: null, chemin: null };
        break;
      }
      case "banniere": {
        const fichier = fichierImage(fd, "fichier");
        const envoi = fichier ? await envoyerImage(supabase, fichier, "banniere") : null;
        valeur = {
          ...actuelle,
          titre: texte(fd, "titre", 160),
          texte: texte(fd, "texte", 300),
          ...(envoi ? { image_url: envoi.url } : {}),
        };
        break;
      }
      case "textes":
        valeur = {
          populaires: texte(fd, "populaires", 80),
          panier_vide: texte(fd, "panier_vide", 200),
          livraison: texte(fd, "livraison", 300),
          confirmation: texte(fd, "confirmation", 300),
        };
        break;
      case "footer":
        valeur = { ...actuelle, texte: texte(fd, "texte", 500) };
        break;
      case "mentions_legales":
        valeur = { texte: texte(fd, "texte", 20000) };
        break;
      case "meta": {
        const pixelId = texte(fd, "pixel_id", 30).replace(/\s/g, "");
        if (pixelId && !/^\d{5,20}$/.test(pixelId)) return echec("L’ID Pixel Meta ne contient que des chiffres (15 ou 16 en général).");
        valeur = { pixel_id: pixelId };
        break;
      }
      case "whatsapp": {
        const numero = texte(fd, "numero", 30).replace(/[^\d+]/g, "");
        if (numero && numero.replace(/\D/g, "").length < 8) return echec("Numéro trop court : indiquez-le avec l’indicatif (ex. 221 77 123 45 67).");
        valeur = { numero };
        break;
      }
    }

    const { error } = await supabase.from("site_content").upsert({ cle, valeur });
    if (error) return echec("Enregistrement impossible.");
    updateTag("contenu");
    return reussite("Enregistré : la boutique est à jour.");
  });
}

const STATUTS = ["recue", "validee", "livree", "annulee"] as const;

export async function changerStatut(_: EtatAction, fd: FormData): Promise<EtatAction> {
  return executer(async () => {
    const supabase = await clientAdmin();
    const statut = texte(fd, "statut", 20) as (typeof STATUTS)[number];
    if (!STATUTS.includes(statut)) return echec("Statut inconnu.");
    const { error } = await supabase.from("orders").update({ statut }).eq("id", texte(fd, "id", 40));
    if (error) return echec("Changement impossible.");
    refresh();
    return reussite("Statut mis à jour.");
  });
}
