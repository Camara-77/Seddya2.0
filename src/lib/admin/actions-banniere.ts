"use server";

import { refresh, updateTag } from "next/cache";
import { clientAdmin, type ClientAdmin } from "./garde";
import { BUCKET, cheminDepuisUrl, echec, envoyerImage, executer, fichierImage, reussite, texte, type EtatAction } from "./outils";
import { lienSlideValide } from "@/lib/reseaux/reseaux";
import { SLIDES_MAX } from "@/lib/banniere";



function publier() {
  updateTag("contenu");
  refresh();
}

function champsSlide(fd: FormData): { ok: true; valeurs: Record<string, unknown> } | { ok: false; message: string } {
  const lienBrut = texte(fd, "lien", 300);
  const lien = lienSlideValide(lienBrut);
  if (lienBrut && !lien) return { ok: false, message: "Lien invalide : une page du site (ex. /catalogue) ou une adresse en https://." };
  return {
    ok: true,
    valeurs: {
      titre: texte(fd, "titre", 160),
      sous_titre: texte(fd, "sous_titre", 300),
      bouton: texte(fd, "bouton", 40),
      lien,
      actif: fd.get("actif") === "on",
    },
  };
}

async function supprimerFichier(supabase: ClientAdmin, url: string | null) {
  const chemin = url ? cheminDepuisUrl(url) : null;
  if (chemin) await supabase.storage.from(BUCKET).remove([chemin]);
}

export async function ajouterSlide(_: EtatAction, fd: FormData): Promise<EtatAction> {
  return executer(async () => {
    const supabase = await clientAdmin();
    const { data: existantes, error } = await supabase.from("banner_slides").select("ordre");
    if (error) return echec("Appliquez d’abord la mise à jour maj-0006.sql dans Supabase.");
    if ((existantes ?? []).length >= SLIDES_MAX) return echec(`${SLIDES_MAX} slides maximum : supprimez-en une d’abord.`);
    const champs = champsSlide(fd);
    if (!champs.ok) return echec(champs.message);
    const fichier = fichierImage(fd, "fichier");
    if (!fichier) return echec("Choisissez une photo pour la slide.");
    const { url } = await envoyerImage(supabase, fichier, "banniere");
    const ordre = Math.max(0, ...(existantes ?? []).map((s) => s.ordre as number)) + 1;
    const { error: e2 } = await supabase.from("banner_slides").insert({ ...champs.valeurs, image_url: url, ordre });
    if (e2) {
      await supprimerFichier(supabase, url);
      return echec(e2.message.includes("10 slides") ? `${SLIDES_MAX} slides maximum.` : "Slide non enregistrée. Réessayez.");
    }
    publier();
    return reussite("Slide ajoutée à la bannière.");
  });
}

export async function modifierSlide(_: EtatAction, fd: FormData): Promise<EtatAction> {
  return executer(async () => {
    const supabase = await clientAdmin();
    const id = texte(fd, "id", 40);
    const { data: actuelle, error } = await supabase.from("banner_slides").select("image_url").eq("id", id).single();
    if (error || !actuelle) return echec("Slide introuvable.");
    const champs = champsSlide(fd);
    if (!champs.ok) return echec(champs.message);
    const fichier = fichierImage(fd, "fichier");
    const envoi = fichier ? await envoyerImage(supabase, fichier, "banniere") : null;
    const { error: e2 } = await supabase
      .from("banner_slides")
      .update({ ...champs.valeurs, ...(envoi ? { image_url: envoi.url } : {}) })
      .eq("id", id);
    if (e2) return echec("Modification impossible.");
    if (envoi) await supprimerFichier(supabase, actuelle.image_url as string | null);
    publier();
    return reussite("Slide enregistrée.");
  });
}

export async function supprimerSlide(_: EtatAction, fd: FormData): Promise<EtatAction> {
  return executer(async () => {
    const supabase = await clientAdmin();
    const id = texte(fd, "id", 40);
    const { data, error } = await supabase.from("banner_slides").delete().eq("id", id).select("image_url").maybeSingle();
    if (error || !data) return echec("Suppression impossible.");
    await supprimerFichier(supabase, data.image_url as string | null);
    publier();
    return reussite("Slide supprimée.");
  });
}

// Échange l'ordre avec la slide voisine (vers le haut ou le bas).
export async function deplacerSlide(_: EtatAction, fd: FormData): Promise<EtatAction> {
  return executer(async () => {
    const supabase = await clientAdmin();
    const id = texte(fd, "id", 40);
    const sens = texte(fd, "sens", 10) === "haut" ? -1 : 1;
    const { data, error } = await supabase.from("banner_slides").select("id, ordre").order("ordre").order("created_at");
    if (error || !data) return echec("Déplacement impossible.");
    const i = data.findIndex((s) => s.id === id);
    const j = i + sens;
    if (i < 0 || j < 0 || j >= data.length) return reussite("Déjà à cette place.");
    // Renumérote 1..n dans le nouvel ordre (corrige aussi d'éventuels doublons).
    const ordre = [...data];
    [ordre[i], ordre[j]] = [ordre[j], ordre[i]];
    for (const [n, s] of ordre.entries()) {
      if (s.ordre !== n + 1) {
        const { error: e } = await supabase.from("banner_slides").update({ ordre: n + 1 }).eq("id", s.id);
        if (e) return echec("Déplacement impossible.");
      }
    }
    publier();
    return reussite(sens < 0 ? "Slide montée." : "Slide descendue.");
  });
}
