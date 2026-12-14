import type { NextRequest } from "next/server";
import { listerProduits } from "@/lib/donnees/source";

// Flux catalogue Meta (Commerce Manager) : produits visibles cochés « Mettre en pub Meta ».
// Une ligne par produit, au prix le plus bas de ses variantes.

const COLONNES = ["id", "title", "description", "availability", "condition", "price", "link", "image_link", "brand"] as const;

// Échappement CSV + neutralisation des formules de tableur (=, +, -, @ en début de cellule).
function cellule(valeur: string): string {
  const sure = /^[=+\-@\t\r]/.test(valeur) ? `'${valeur}` : valeur;
  return `"${sure.replace(/"/g, '""').replace(/\r?\n/g, " ")}"`;
}

export async function GET(request: NextRequest) {
  const origine = request.nextUrl.origin;
  const absolu = (url: string) => (url.startsWith("/") ? `${origine}${url}` : url);
  const produits = (await listerProduits()).filter((p) => p.pubMeta && p.variantes.length > 0);

  const lignes = produits.map((p) => {
    const prix = Math.min(...p.variantes.map((v) => v.prixFcfa));
    const enStock = p.variantes.some((v) => v.stock > 0);
    const valeurs: Record<(typeof COLONNES)[number], string> = {
      id: p.slug,
      title: p.nom.slice(0, 150),
      description: (p.description || p.nom).slice(0, 5000),
      availability: enStock ? "in stock" : "out of stock",
      condition: "new",
      price: `${prix} XOF`,
      link: `${origine}/produit/${p.slug}?utm_source=meta&utm_medium=paid&utm_campaign=${p.slug}`,
      image_link: p.images[0] ? absolu(p.images[0].url) : "",
      brand: "Seddya",
    };
    return COLONNES.map((c) => cellule(valeurs[c])).join(",");
  });

  const csv = [COLONNES.join(","), ...lignes].join("\n") + "\n";
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'inline; filename="meta-catalogue.csv"',
      "Cache-Control": "public, max-age=0, s-maxage=600",
    },
  });
}
