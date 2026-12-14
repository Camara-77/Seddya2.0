import { Champ, Interrupteur, Selection, Zone } from "./Champs";
import { IcDossier, IcProduits, IcTexte } from "./Icones";
import { ChampSlug } from "./ChampSlug";
import type { CategorieAdmin, ProduitAdmin } from "@/lib/admin/lecture";

export function ChampsProduit({ produit, categories }: { produit?: ProduitAdmin; categories: CategorieAdmin[] }) {
  return (
    <>
      <Champ libelle="Nom du produit" icone={<IcProduits />} name="nom" required minLength={2} maxLength={120} defaultValue={produit?.nom} placeholder="Thermos Azim 2 L" messageErreur="Indiquez le nom du produit." />
      <div className="grid gap-4 sm:grid-cols-2">
        <Selection libelle="Catégorie" icone={<IcDossier />} name="category_id" defaultValue={produit?.category_id ?? ""}>
          <option value="">Sans catégorie</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.nom}</option>
          ))}
        </Selection>
        <ChampSlug actuel={produit?.slug} />
      </div>
      <Zone libelle="Description" icone={<IcTexte />} name="description" rows={6} maxLength={5000} defaultValue={produit?.description} />
      <div className="flex flex-col gap-1 rounded-seddya bg-fond px-3 py-2">
        <Interrupteur name="mis_en_avant" defaultChecked={produit?.mis_en_avant} libelle="Mettre en avant" description="Affiché dans « Populaires » sur l’accueil." />
        <Interrupteur name="pub_meta" defaultChecked={produit?.pub_meta} libelle="Mettre en pub Meta" description="Ajouté au catalogue Facebook / Instagram (si visible)." />
      </div>
    </>
  );
}
