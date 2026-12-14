"use server";

import { headers } from "next/headers";
import { autoriser } from "@/lib/commande/limite";
import { telephoneSenegalValide } from "@/lib/commande/validation";
import { createPublicClient, supabaseConfigure } from "@/lib/supabase/public";

export type DemandeSupport = { telephone?: string; email?: string; message?: string; piege?: string };
export type ResultatSupport = { ok: true } | { ok: false; erreur: string };

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const MESSAGES_PUBLICS = [
  "Indiquez un téléphone ou un e-mail",
  "Téléphone invalide",
  "E-mail invalide",
  "Message entre 10 et 1000 caractères",
  "Trop de messages : réessayez dans quelques minutes",
];
const propre = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function envoyerMessageSupport(d: DemandeSupport): Promise<ResultatSupport> {
  const telephone = propre(d.telephone, 20);
  const email = propre(d.email, 254).toLowerCase();
  const message = propre(d.message, 1000);

  if (!telephone && !email) return { ok: false, erreur: "Indiquez votre téléphone ou votre e-mail." };
  if (telephone && !telephoneSenegalValide(telephone)) return { ok: false, erreur: "Numéro sénégalais invalide (ex. 77 123 45 67)." };
  if (email && !EMAIL.test(email)) return { ok: false, erreur: "Adresse e-mail invalide." };
  if (message.length < 10) return { ok: false, erreur: "Votre message doit faire au moins 10 caractères." };

  // Robot : réponse normale, rien n'est enregistré.
  if (propre(d.piege, 200)) return { ok: true };

  const entetes = await headers();
  const ip = entetes.get("x-forwarded-for")?.split(",")[0]?.trim() || entetes.get("x-real-ip") || "inconnue";
  if (!autoriser(`support:${ip}`, Date.now(), 3)) {
    return { ok: false, erreur: "Trop de messages : réessayez dans quelques minutes." };
  }

  if (!supabaseConfigure()) return { ok: true };
  const { error } = await createPublicClient().rpc("creer_message_support", {
    p_telephone: telephone || null,
    p_email: email || null,
    p_message: message,
  });
  if (error) {
    // Fonction absente : la mise à jour maj-0005.sql n'a pas encore été appliquée.
    if (error.code === "PGRST202" || error.code === "42883") return { ok: false, erreur: "L’assistance en ligne n’est pas encore ouverte. Contactez-nous par WhatsApp en attendant." };
    const connu = MESSAGES_PUBLICS.find((m) => error.message.includes(m));
    return { ok: false, erreur: connu ? `${connu}.` : "Le message n’a pas pu être envoyé. Réessayez." };
  }
  return { ok: true };
}
