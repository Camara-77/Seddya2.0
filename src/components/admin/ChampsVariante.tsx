import { Champ } from "./Champs";
import type { VarianteAdmin } from "@/lib/admin/lecture";

const TEINTE_NEUTRE = "#808080";

export function ChampsVariante({ v }: { v?: VarianteAdmin }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
      <Champ libelle="Couleur" name="couleur" maxLength={60} defaultValue={v?.couleur ?? ""} placeholder="Cuivre" />
      <div className="flex flex-col gap-1">
        <label className="flex flex-col gap-1">
          <span className="text-sm font-medium">Teinte</span>
          <input type="color" name="teinte" defaultValue={v?.teinte ?? TEINTE_NEUTRE} className="h-11 w-full rounded-seddya border border-bordure bg-surface" />
        </label>
        <label className="flex items-center gap-2 text-xs">
          <input type="checkbox" name="sans_teinte" defaultChecked={!v?.teinte} className="size-4 accent-cuivre" />
          Sans teinte
        </label>
      </div>
      <Champ libelle="Contenance" name="contenance" maxLength={60} defaultValue={v?.contenance ?? ""} placeholder="1 L" />
      <Champ libelle="Prix (FCFA)" name="prix_fcfa" required inputMode="numeric" pattern="[0-9 .]*" defaultValue={v?.prix_fcfa} />
      <Champ libelle="Stock" name="stock" required type="number" min={0} inputMode="numeric" defaultValue={v?.stock ?? 0} />
    </div>
  );
}
