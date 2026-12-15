import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FicheProduit } from "@/components/fiche/FicheProduit";
import { JsonLd } from "@/components/seo/JsonLd";
import { listerCategories, produitParSlug } from "@/lib/donnees/source";
import type { Produit } from "@/lib/donnees/types";
import { resume, urlAbsolue } from "@/lib/site";

// Produit, offres (prix en francs CFA, disponibilité selon le stock) et fil d'Ariane, pour Google et les IA.
function donneesProduit(p: Produit, categorie?: { nom: string; slug: string }) {
  const url = urlAbsolue(`/produit/${p.slug}`);
  const offre = (v: Produit["variantes"][number]) => ({
    "@type": "Offer",
    price: v.prixFcfa,
    priceCurrency: "XOF",
    availability: v.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    itemCondition: "https://schema.org/NewCondition",
    url,
    seller: { "@type": "Organization", name: "Seddya" },
    ...(v.couleur ? { name: v.couleur } : {}),
  });
  const prix = p.variantes.map((v) => v.prixFcfa);
  return [
    {
      "@context": "https://schema.org",
      "@type": "Product",
      name: p.nom,
      description: resume(p.description, 500) || p.nom,
      image: p.images.map((i) => urlAbsolue(i.url)),
      sku: p.slug,
      brand: { "@type": "Brand", name: "Seddya" },
      ...(categorie ? { category: categorie.nom } : {}),
      ...(p.variantes.some((v) => v.couleur) ? { color: p.variantes.map((v) => v.couleur).filter(Boolean).join(", ") } : {}),
      offers:
        p.variantes.length > 1
          ? { "@type": "AggregateOffer", priceCurrency: "XOF", lowPrice: Math.min(...prix), highPrice: Math.max(...prix), offerCount: p.variantes.length, offers: p.variantes.map(offre) }
          : p.variantes[0]
            ? offre(p.variantes[0])
            : undefined,
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Accueil", item: urlAbsolue("/") },
        { "@type": "ListItem", position: 2, name: "Catalogue", item: urlAbsolue("/catalogue") },
        ...(categorie ? [{ "@type": "ListItem", position: 3, name: categorie.nom, item: urlAbsolue(`/catalogue?categorie=${categorie.slug}`) }] : []),
        { "@type": "ListItem", position: categorie ? 4 : 3, name: p.nom, item: url },
      ],
    },
  ];
}

async function Fiche({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [produit, categories] = await Promise.all([produitParSlug(slug), listerCategories()]);
  if (!produit) notFound();
  const categorie = categories.find((c) => c.slug === produit.categorieSlug);
  return (
    <main>
      <JsonLd donnees={donneesProduit(produit, categorie)} />
      <FicheProduit produit={produit} />
    </main>
  );
}

export async function generateMetadata({ params }: PageProps<"/produit/[slug]">): Promise<Metadata> {
  const produit = await produitParSlug((await params).slug);
  if (!produit) return { title: "Produit introuvable", robots: { index: false } };
  const description = resume(produit.description) || `${produit.nom}, disponible chez Seddya à Dakar.`;
  const canonical = `/produit/${produit.slug}`;
  const images = produit.images.slice(0, 4).map((i) => ({ url: i.url, alt: i.alt }));
  return {
    title: produit.nom,
    description,
    alternates: { canonical },
    openGraph: { type: "website", title: `${produit.nom} · Seddya`, description, url: canonical, images },
    twitter: { card: "summary_large_image", title: produit.nom, description, images: images.map((i) => i.url) },
  };
}

export default function Produit({ params }: PageProps<"/produit/[slug]">) {
  return (
    <Suspense fallback={<p className="p-8 text-encre-douce" role="status">Chargement…</p>}>
      <Fiche params={params} />
    </Suspense>
  );
}
