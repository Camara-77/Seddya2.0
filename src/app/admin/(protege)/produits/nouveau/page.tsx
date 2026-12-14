import { Suspense } from "react";
import { connection } from "next/server";
import { BoutonEnvoi, Formulaire } from "@/components/admin/Formulaire";
import { Carte, Chargement, PageAdmin } from "@/components/admin/Champs";
import { ChampsProduit } from "@/components/admin/ChampsProduit";
import { IcPlus } from "@/components/admin/Icones";
import { creerProduit } from "@/lib/admin/actions-produits";
import { categoriesAdmin } from "@/lib/admin/lecture";

async function Nouveau() {
  await connection();
  const categories = await categoriesAdmin();
  return (
    <Carte>
      <Formulaire action={creerProduit} className="flex flex-col gap-4">
        <ChampsProduit categories={categories} />
        <p className="text-sm text-encre-douce">Le produit est créé masqué. Vous ajouterez ensuite ses photos et ses variantes.</p>
        <BoutonEnvoi icone={<IcPlus />} className="self-start">Créer le produit</BoutonEnvoi>
      </Formulaire>
    </Carte>
  );
}

export default function PageNouveauProduit() {
  return (
    <PageAdmin titre="Nouveau produit" sousTitre="Étape 1 : les informations. Photos et variantes ensuite.">
      <Suspense fallback={<Chargement />}>
        <Nouveau />
      </Suspense>
    </PageAdmin>
  );
}
