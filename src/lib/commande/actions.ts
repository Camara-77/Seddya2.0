"use server";

import { createPublicClient, supabaseConfigure } from "@/lib/supabase/public";
import { lireContenu, listerProduits } from "@/lib/donnees/source";
import type { ArticleCommande } from "@/lib/donnees/types";
import { formaterPrix, libelleVariante } from "@/lib/format";
import { headers } from "next/headers";
import { lienWhatsApp } from "./whatsapp";
import { autoriser } from "./limite";
import { LIGNES_MAX, LIMITES, QUANTITE_MAX, messagePublic, telephoneSenegalValide } from "./validation";

export type DemandeCommande = {
  source: "whatsapp" | "formulaire";
  articles: ArticleCommande[];
  nom?: string;
  telephone?: string;
  adresse?: string;
  /** Champ piège invisible : rempli uniquement par les robots. */
  piege?: string;
  /** Provenance publicitaire (ex. meta/paid/thermos-azim-2l), revalidée par la base. */
  utm?: string;
};

export type ResultatCommande =
  | { ok: true; reference: string; totalFcfa: number; lienWhatsApp: string | null }
  | { ok: false; erreur: string };

const nettoyer = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function passerCommande(demande: DemandeCommande): Promise<ResultatCommande> {
  const source = demande.source === "formulaire" ? "formulaire" : "whatsapp";
  const brut = Array.isArray(demande.articles) ? demande.articles : [];
  if (brut.length === 0) return { ok: false, erreur: "Votre panier est vide." };
  if (brut.length > LIGNES_MAX) return { ok: false, erreur: "Trop d’articles différents dans le panier." };
  const valides = brut.every(
    (a) => typeof a?.variantId === "string" && a.variantId.length <= 64 && Number.isInteger(a.quantite) && a.quantite >= 1 && a.quantite <= QUANTITE_MAX,
  );
  if (!valides) return { ok: false, erreur: `Quantité invalide (1 à ${QUANTITE_MAX} par article).` };
  const articles = brut.map((a) => ({ variantId: a.variantId, quantite: a.quantite }));

  const nom = nettoyer(demande.nom, LIMITES.nom[1]);
  const telephone = nettoyer(demande.telephone, LIMITES.telephone[1]);
  const adresse = nettoyer(demande.adresse, LIMITES.adresse[1]);
  if (source === "formulaire") {
    if (nom.length < LIMITES.nom[0]) return { ok: false, erreur: "Indiquez votre nom." };
    if (!telephoneSenegalValide(telephone)) return { ok: false, erreur: "Numéro de téléphone sénégalais invalide (ex. 77 123 45 67)." };
    if (adresse.length < LIMITES.adresse[0]) return { ok: false, erreur: "Indiquez votre adresse de livraison." };
  }

  // Robot détecté : on répond comme si tout allait bien, sans rien enregistrer.
  if (nettoyer(demande.piege, 200)) {
    return { ok: true, reference: "OK", totalFcfa: 0, lienWhatsApp: null };
  }

  const entetes = await headers();
  const ip = entetes.get("x-forwarded-for")?.split(",")[0]?.trim() || entetes.get("x-real-ip") || "inconnue";
  if (!autoriser(ip)) return { ok: false, erreur: "Trop de commandes : réessayez dans quelques minutes." };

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
  const epuise = lignes.find((l) => l.quantite > l.variante.stock);
  if (epuise) return { ok: false, erreur: `Stock insuffisant pour ${epuise.produit.nom}.` };
  const totalFcfa = lignes.reduce((s, l) => s + l.variante.prixFcfa * l.quantite, 0);

  let reference: string;
  if (supabaseConfigure()) {
    const { data, error } = await createPublicClient().rpc("creer_commande", {
      p_nom: nom || "Client WhatsApp",
      p_telephone: telephone || "via WhatsApp",
      p_adresse: adresse,
      p_source: source,
      p_articles: articles.map((a) => ({ variant_id: a.variantId, quantite: a.quantite })),
      p_utm: nettoyer(demande.utm, 100).toLowerCase().replace(/[^a-z0-9_./-]/g, "") || null,
    });
    if (error || typeof data !== "string") {
      const message = messagePublic(error?.message);
      return { ok: false, erreur: message ? `${message}.` : "La commande n’a pas pu être enregistrée. Réessayez." };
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
