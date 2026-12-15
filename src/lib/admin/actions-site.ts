"use server";

import { refresh, updateTag } from "next/cache";
import { clientAdmin } from "./garde";
import { telephoneSenegalValide } from "@/lib/commande/validation";
import { RESEAUX, emailValide, urlReseauValide } from "@/lib/reseaux/reseaux";
import { echec, envoyerImage, executer, fichierImage, reussite, texte, type EtatAction } from "./outils";

type Valeur = Record<string, unknown>;

async function lireValeur(supabase: Awaited<ReturnType<typeof clientAdmin>>, cle: string): Promise<Valeur> {
  const { data } = await supabase.from("site_content").select("valeur").eq("cle", cle).maybeSingle();
  return (data?.valeur as Valeur | undefined) ?? {};
}

const SECTIONS = ["logo", "banniere", "textes", "footer", "mentions_legales", "whatsapp", "meta", "telephones", "reseaux", "contact", "referencement", "a_propos", "faq"] as const;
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
      case "telephones": {
        const lire = (role: "principal" | "secondaire") => {
          const brut = texte(fd, `${role}_numero`, 30).replace(/\D/g, "");
          return {
            role,
            numero: brut.length === 9 ? `221${brut}` : brut,
            libelle: texte(fd, `${role}_libelle`, 40),
            whatsapp: fd.get(`${role}_whatsapp`) === "on",
            appel: fd.get(`${role}_appel`) === "on",
          };
        };
        const principal = lire("principal");
        const secondaire = lire("secondaire");
        if (!principal.numero) return echec("Le numéro principal est obligatoire : il reçoit les commandes WhatsApp.");
        for (const [n, nom] of [[principal, "principal"], [secondaire, "deuxième"]] as const) {
          if (n.numero && !telephoneSenegalValide(n.numero)) return echec(`Numéro ${nom} invalide : 9 chiffres sénégalais (ex. 77 123 45 67).`);
          if (n.numero && !n.whatsapp && !n.appel) return echec(`Cochez WhatsApp, Appel ou les deux pour le numéro ${nom}.`);
        }
        if (!principal.whatsapp) return echec("Le numéro principal doit accepter WhatsApp : il reçoit les commandes.");
        valeur = { principal, secondaire: secondaire.numero ? secondaire : null };
        // Garde l'ancienne clé « whatsapp » alignée (commandes WhatsApp).
        const { error: e } = await supabase.from("site_content").upsert({ cle: "whatsapp", valeur: { numero: principal.numero } });
        if (e) return echec("Enregistrement impossible.");
        break;
      }
      case "reseaux": {
        valeur = {};
        for (const r of RESEAUX) {
          const brut = texte(fd, r.id, 300);
          if (!brut) continue;
          const url = urlReseauValide(r.id, brut);
          if (!url) return echec(`Adresse ${r.nom} invalide : elle doit commencer par https:// et être sur ${r.domaines[0]}.`);
          valeur[r.id] = url;
        }
        break;
      }
      case "contact": {
        const email = texte(fd, "email", 254).toLowerCase();
        if (email && !emailValide(email)) return echec("Adresse e-mail invalide (ex. contact@seddya.com).");
        valeur = { ...actuelle, email };
        break;
      }
      case "referencement": {
        const brut = texte(fd, "google_verification", 300);
        // On accepte la balise entière collée depuis Google : on n'en garde que le code.
        const code = (brut.match(/content=["']([^"']+)["']/)?.[1] ?? brut).trim();
        if (code && !/^[\w-]{10,100}$/.test(code)) return echec("Code de vérification Google invalide : collez le code (ou la balise complète) donné par Search Console.");
        const ga = texte(fd, "ga_id", 30).replace(/\s/g, "").toUpperCase();
        if (ga && !/^(G|AW)-[A-Z0-9]{4,20}$/.test(ga)) return echec("Identifiant Google invalide : il commence par G- (Analytics) ou AW- (Ads).");
        valeur = { titre: texte(fd, "titre", 70), description: texte(fd, "description", 170), google_verification: code, ga_id: ga };
        break;
      }
      case "a_propos":
        valeur = { texte: texte(fd, "texte", 5000) };
        break;
      case "faq": {
        const questions = [];
        for (let i = 0; i < 8; i++) {
          const question = texte(fd, `q${i}`, 200);
          const reponse = texte(fd, `r${i}`, 1000);
          if (!question && !reponse) continue;
          if (!question || !reponse) return echec(`Question ${i + 1} : remplissez la question et la réponse (ou videz les deux).`);
          questions.push({ question, reponse });
        }
        valeur = { questions };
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
    if (error) {
      if (error.message.includes("Stock insuffisant")) return echec(`${error.message} : mettez le stock à jour avant de valider.`);
      return echec("Changement impossible.");
    }
    refresh();
    return reussite(
      { validee: "Commande validée : stock déduit.", livree: "Commande marquée livrée.", annulee: "Commande annulée.", recue: "Commande remise en « Reçue »." }[statut],
    );
  });
}

const STATUTS_MESSAGE = ["nouveau", "traite", "archive"] as const;

export async function changerStatutMessage(_: EtatAction, fd: FormData): Promise<EtatAction> {
  return executer(async () => {
    const supabase = await clientAdmin();
    const statut = texte(fd, "statut", 20) as (typeof STATUTS_MESSAGE)[number];
    if (!STATUTS_MESSAGE.includes(statut)) return echec("Statut inconnu.");
    const { error } = await supabase.from("support_messages").update({ statut }).eq("id", texte(fd, "id", 40));
    if (error) return echec("Changement impossible.");
    refresh();
    return reussite({ nouveau: "Marqué comme nouveau.", traite: "Marqué comme traité.", archive: "Message archivé." }[statut]);
  });
}
