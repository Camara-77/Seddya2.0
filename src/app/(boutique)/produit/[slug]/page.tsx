import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FicheProduit } from "@/components/fiche/FicheProduit";
import { produitParSlug } from "@/lib/donnees/source";

async function Fiche({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const produit = await produitParSlug(slug);
  if (!produit) notFound();
  return <FicheProduit produit={produit} />;
}

export async function generateMetadata({ params }: PageProps<"/produit/[slug]">): Promise<Metadata> {
  const produit = await produitParSlug((await params).slug);
  if (!produit) return { title: "Produit introuvable" };
  return {
    title: produit.nom,
    description: produit.description.slice(0, 160) || undefined,
    openGraph: produit.images[0] ? { images: [produit.images[0].url] } : undefined,
  };
}

export default function Produit({ params }: PageProps<"/produit/[slug]">) {
  return (
    <Suspense fallback={<p className="p-8 text-encre-douce" role="status">Chargement…</p>}>
      <Fiche params={params} />
    </Suspense>
  );
}
