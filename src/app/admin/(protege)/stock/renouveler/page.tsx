import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { Chargement, EtatVide, PageAdmin } from "@/components/admin/Champs";
import { IcPlus, IcRetour, IcStock } from "@/components/admin/Icones";
import { Reassort } from "@/components/admin/Reassort";
import { categoriesAdmin, mouvementsStock, produitsAdmin } from "@/lib/admin/lecture";
import { grouperStock } from "@/lib/admin/stock";

async function Contenu({ recherche }: { recherche: PageProps<"/admin/stock/renouveler">["searchParams"] }) {
  await connection();
  const [params, produits, categories, mouvements] = await Promise.all([recherche, produitsAdmin(), categoriesAdmin(), mouvementsStock(1)]);
  const groupes = grouperStock(produits, categories);
  if (!mouvements) {
    return (
      <EtatVide
        icone={<IcStock className="size-8" />}
        titre="Encore une étape avant d’utiliser ce bouton"
        texte="Ouvrez le fichier maj-0008, copiez tout, collez-le dans Supabase (SQL Editor, « New query »), cliquez sur « Run », puis rechargez cette page. En attendant, « Corriger » dans la page Stock fonctionne."
      />
    );
  }
  if (groupes.length === 0) {
    return <EtatVide icone={<IcStock className="size-8" />} titre="Aucun article pour l’instant" texte="Créez d’abord un produit avec son prix." />;
  }
  const demandee = typeof params.categorie === "string" ? params.categorie : "";
  const categorie = groupes.some((g) => g.id === demandee) ? demandee : "";
  return <Reassort key={categorie} groupes={groupes} categorieInitiale={categorie} />;
}

export default function PageRenouveler({ searchParams }: PageProps<"/admin/stock/renouveler">) {
  return (
    <PageAdmin
      titre="Renouveler le stock"
      sousTitre="Tapez la quantité reçue pour chaque article. Elle s’ajoute au stock actuel."
      action={
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/stock" className="flex min-h-11 items-center gap-2 rounded-full border border-bordure bg-surface px-4 text-sm font-semibold"><IcRetour className="size-4" /> Retour au stock</Link>
          <Link href="/admin/produits/nouveau" className="flex min-h-11 items-center gap-2 rounded-full border border-bordure bg-surface px-4 text-sm font-semibold"><IcPlus className="size-4" /> Nouveau produit</Link>
        </div>
      }
    >
      <Suspense fallback={<Chargement />}>
        <Contenu recherche={searchParams} />
      </Suspense>
    </PageAdmin>
  );
}
