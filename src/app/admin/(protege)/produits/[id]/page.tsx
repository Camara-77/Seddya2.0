import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Carte, Chargement, PageAdmin } from "@/components/admin/Champs";
import { FormulaireProduit } from "@/components/admin/FormulaireProduit";
import { SupprimerProduit } from "@/components/admin/SupprimerProduit";
import { BoutonCopier } from "@/components/admin/BoutonCopier";
import { IcCible, IcLien, IcRetour, IcSupprimer } from "@/components/admin/Icones";
import { categoriesAdmin, produitAdmin } from "@/lib/admin/lecture";

async function Edition({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [produit, categories] = await Promise.all([produitAdmin(id), categoriesAdmin()]);
  if (!produit) notFound();
  // Clé : le formulaire repart des données enregistrées dès que photos ou couleurs changent.
  const version = [...produit.product_images.map((p) => p.id), ...produit.variants.map((v) => v.id), produit.visible].join(",");

  return (
    <>
      {produit.visible && (
        <Link href={`/produit/${produit.slug}`} target="_blank" className="flex min-h-11 items-center gap-2 self-start text-sm font-medium text-cuivre">
          <IcLien className="size-4" /> Voir ce produit sur la boutique
        </Link>
      )}
      <FormulaireProduit key={version} produit={produit} categories={categories} />

      {produit.pub_meta && (
        <Carte titre="Lien pour vos publicités" icone={<IcCible />} description="À coller dans vos pubs Facebook / Instagram : il mène directement à ce produit.">
          <div>
            <BoutonCopier chemin={`/produit/${produit.slug}?utm_source=meta&utm_medium=paid&utm_campaign=${produit.slug}`} libelle="Copier le lien de pub" />
          </div>
        </Carte>
      )}

      <Carte titre="Supprimer le produit" icone={<IcSupprimer />} description="Action définitive. Pour le cacher seulement, décochez « Visible sur la boutique ».">
        <SupprimerProduit id={produit.id} nom={produit.nom} />
      </Carte>
    </>
  );
}

export default function PageProduit({ params }: PageProps<"/admin/produits/[id]">) {
  return (
    <PageAdmin titre="Modifier le produit" action={<Link href="/admin/produits" className="flex min-h-11 items-center gap-1 text-sm font-medium text-cuivre"><IcRetour className="size-4" /> Tous les produits</Link>}>
      <Suspense fallback={<Chargement />}>
        <Edition params={params} />
      </Suspense>
    </PageAdmin>
  );
}
