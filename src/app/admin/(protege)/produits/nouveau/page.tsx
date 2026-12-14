import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { Chargement, PageAdmin } from "@/components/admin/Champs";
import { FormulaireProduit } from "@/components/admin/FormulaireProduit";
import { IcRetour } from "@/components/admin/Icones";
import { categoriesAdmin } from "@/lib/admin/lecture";

async function Nouveau() {
  await connection();
  const categories = await categoriesAdmin();
  return <FormulaireProduit categories={categories} />;
}

export default function PageNouveauProduit() {
  return (
    <PageAdmin
      titre="Nouveau produit"
      sousTitre="Remplissez les étapes dans l’ordre, puis cliquez sur « Enregistrer le produit »."
      action={<Link href="/admin/produits" className="flex min-h-11 items-center gap-1 text-sm font-medium text-cuivre"><IcRetour className="size-4" /> Tous les produits</Link>}
    >
      <Suspense fallback={<Chargement />}>
        <Nouveau />
      </Suspense>
    </PageAdmin>
  );
}
