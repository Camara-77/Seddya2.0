import { Suspense } from "react";
import { PageBoutique } from "@/components/PageBoutique";

async function FicheProduit({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <p className="mt-4 text-encre-douce">Produit : {slug}</p>;
}

export default function Produit({ params }: PageProps<"/produit/[slug]">) {
  return (
    <PageBoutique titre="Fiche produit">
      <Suspense fallback={<p className="mt-4 text-encre-douce">Chargement…</p>}>
        <FicheProduit params={params} />
      </Suspense>
    </PageBoutique>
  );
}
