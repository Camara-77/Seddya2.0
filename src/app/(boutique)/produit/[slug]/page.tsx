import { Suspense } from "react";
import { notFound } from "next/navigation";
import { FicheProduit } from "@/components/fiche/FicheProduit";
import { produitParSlug } from "@/lib/donnees/source";

async function Fiche({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const produit = await produitParSlug(slug);
  if (!produit) notFound();
  return <FicheProduit produit={produit} />;
}

export default function Produit({ params }: PageProps<"/produit/[slug]">) {
  return (
    <Suspense fallback={<p className="p-8 text-encre-douce">Chargement…</p>}>
      <Fiche params={params} />
    </Suspense>
  );
}
