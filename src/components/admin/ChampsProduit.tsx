import { Champ, Zone } from "./Champs";
import type { CategorieAdmin, ProduitAdmin } from "@/lib/admin/lecture";

export function ChampsProduit({ produit, categories }: { produit?: ProduitAdmin; categories: CategorieAdmin[] }) {
  return (
    <>
      <Champ libelle="Nom" name="nom" required maxLength={120} defaultValue={produit?.nom} />
      <Champ
        libelle="Adresse (slug)"
        name="slug"
        maxLength={80}
        defaultValue={produit?.slug}
        aide="Laissez vide pour la créer depuis le nom. Exemple : thermos-azim-2l"
      />
      <label className="flex flex-col gap-1">
        <span className="text-sm font-medium">Catégorie</span>
        <select name="category_id" defaultValue={produit?.category_id ?? ""} className="rounded-seddya border border-bordure bg-surface px-3">
          <option value="">Sans catégorie</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.nom}</option>
          ))}
        </select>
      </label>
      <Zone libelle="Description" name="description" rows={6} maxLength={5000} defaultValue={produit?.description} />
      <label className="flex items-center gap-3">
        <input type="checkbox" name="mis_en_avant" defaultChecked={produit?.mis_en_avant} className="size-5 accent-cuivre" />
        <span>Mettre en avant dans « Populaires »</span>
      </label>
      <label className="flex items-center gap-3">
        <input type="checkbox" name="pub_meta" defaultChecked={produit?.pub_meta} className="size-5 accent-cuivre" />
        <span>Mettre en pub Meta (ajouté au catalogue Facebook / Instagram)</span>
      </label>
    </>
  );
}
