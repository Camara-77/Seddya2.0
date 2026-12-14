"use server";

import { createPublicClient, supabaseConfigure } from "@/lib/supabase/public";
import { lireContenu, listerProduits } from "@/lib/donnees/source";
import type { ArticleCommande } from "@/lib/donnees/types";
import { formaterPrix, libelleVariante } from "@/lib/format";
import { lienWhatsApp } from "./whatsapp";

export type DemandeCommande = {
  source: "whatsapp" | "formulaire";
  articles: ArticleCommande[];
  nom?: string;
  telephone?: string;
  adresse?: string;
};

export type ResultatCommande =
  | { ok: true; reference: string; totalFcfa: number; lienWhatsApp: string | null }
  | { ok: false; erreur: string };

const nettoyer = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function passerCommande(demande: DemandeCommande): Promise<ResultatCommande> {
  const source = demande.source === "formulaire" ? "formulaire" : "whatsapp";
  const articles = (Array.isArray(demande.articles) ? demande.articles : [])
    .slice(0, 50)
    .filter((a) => typeof a?.variantId === "string" && Number.isInteger(a.quantite) && a.quantite > 0 && a.quantite <= 99);
  if (articles.length === 0) return { ok: false, erreur: "Votre panier est vide." };

  const nom = nettoyer(demande.nom, 120);
  const telephone = nettoyer(demande.telephone, 30);
  const adresse = nettoyer(demande.adresse, 300);
  if (source === "formulaire" && (!nom || !telephone)) {
    return { ok: false, erreur: "Indiquez votre nom et votre numéro de téléphone." };
  }

  // Prix relus côté serveur : on ne fait jamais confiance au prix envoyé par le navigateur.
  const produits = await listerProduits();
  const variantes = new Map(
    produits.flatMap((p) => p.variantes.map((v) => [v.id, { produit: p, variante: v }] as const)),
  );
  const lignes = articles.flatMap((a) => {
    const trouve = variantes.get(a.variantId);
    return trouve ? [{ ...trouve, quantite: a.quantite }] : [];
  });
  if (lignes.length !== articles.length) {
    return { ok: false, erreur: "Un article n’est plus disponible. Mettez votre panier à jour." };
  }
  const totalFcfa = lignes.reduce((s, l) => s + l.variante.prixFcfa * l.quantite, 0);

  let reference: string;
  if (supabaseConfigure()) {
    const { data, error } = await createPublicClient().rpc("creer_commande", {
      p_nom: nom || "Client WhatsApp",
      p_telephone: telephone || "via WhatsApp",
      p_adresse: adresse,
      p_source: source,
      p_articles: articles.map((a) => ({ variant_id: a.variantId, quantite: a.quantite })),
    });
    if (error || typeof data !== "string") {
      return { ok: false, erreur: "La commande n’a pas pu être enregistrée. Réessayez." };
    }
    reference = data.slice(0, 8).toUpperCase();
  } else {
    reference = `DEMO-${Date.now().toString(36).toUpperCase()}`;
  }

  if (source === "formulaire") return { ok: true, reference, totalFcfa, lienWhatsApp: null };

  const contenu = await lireContenu();
  const message = [
    `Bonjour Seddya, je souhaite commander (réf. ${reference}) :`,
    ...lignes.map((l) => {
      const libelle = libelleVariante(l.variante);
      return `• ${l.quantite} × ${l.produit.nom}${libelle ? ` (${libelle})` : ""} — ${formaterPrix(l.variante.prixFcfa * l.quantite)}`;
    }),
    `Total : ${formaterPrix(totalFcfa)}`,
  ].join("\n");

  return { ok: true, reference, totalFcfa, lienWhatsApp: lienWhatsApp(contenu.whatsapp.numero, message) };
}
