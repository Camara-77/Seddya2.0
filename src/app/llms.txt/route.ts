import { cacheLife, cacheTag } from "next/cache";
import { lireContenu, listerCategories, listerProduits } from "@/lib/donnees/source";
import { formaterPrix } from "@/lib/format";
import { urlAbsolue } from "@/lib/site";

// /llms.txt : présentation factuelle de Seddya pour les assistants IA (ChatGPT, Gemini, Perplexity, Claude…).
async function texteLlms(): Promise<string> {
  "use cache";
  cacheTag("catalogue");
  cacheTag("contenu");
  cacheLife("hours");
  const [contenu, categories, produits] = await Promise.all([lireContenu(), listerCategories(), listerProduits()]);
  const principal = contenu.telephones.find((t) => t.role === "principal");
  const lignes = [
    "# Seddya",
    "",
    `> ${contenu.referencement.description}`,
    "",
    "Boutique en ligne basée à Dakar (Sénégal). Prix en francs CFA (FCFA / XOF).",
    "Commande : sur WhatsApp, par téléphone ou en ligne ; la boutique rappelle le client pour confirmer et convenir de la livraison à Dakar.",
    ...(principal ? [`Téléphone / WhatsApp : +${principal.numero}`] : []),
    ...(contenu.email ? [`E-mail : ${contenu.email}`] : []),
    "",
    "## Pages",
    `- [Accueil](${urlAbsolue("/")})`,
    `- [Catalogue](${urlAbsolue("/catalogue")})`,
    `- [À propos](${urlAbsolue("/a-propos")})`,
    `- [Questions fréquentes : livraison, paiement, commande](${urlAbsolue("/faq")})`,
    "",
    "## Rayons",
    ...categories.map((c) => `- [${c.nom}](${urlAbsolue(`/catalogue?categorie=${c.slug}`)})`),
    "",
    "## Produits",
    ...produits.map((p) => {
      const prix = p.variantes.map((v) => v.prixFcfa);
      const apartir = prix.length ? ` — à partir de ${formaterPrix(Math.min(...prix))}` : "";
      const couleurs = p.variantes.map((v) => v.couleur).filter(Boolean);
      return `- [${p.nom}](${urlAbsolue(`/produit/${p.slug}`)})${apartir}${couleurs.length ? ` (couleurs : ${couleurs.join(", ")})` : ""}`;
    }),
    "",
    "## Questions fréquentes",
    ...contenu.faq.flatMap((q) => [`### ${q.question}`, q.reponse, ""]),
    ...(contenu.reseaux.length ? ["## Réseaux sociaux", ...contenu.reseaux.map((r) => `- [${r.nom}](${r.url})`)] : []),
  ];
  return lignes.join("\n");
}

export async function GET() {
  return new Response(await texteLlms(), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
