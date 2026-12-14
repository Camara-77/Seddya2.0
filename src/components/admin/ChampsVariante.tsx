import { Champ } from "./Champs";
import { IcCouleur, IcMesure, IcPrix, IcStock } from "./Icones";
import type { VarianteAdmin } from "@/lib/admin/lecture";

const TEINTE_NEUTRE = "#808080";

export function ChampsVariante({ v }: { v?: VarianteAdmin }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_auto_1fr_1fr_8rem]">
      <Champ libelle="Couleur" icone={<IcCouleur />} name="couleur" maxLength={60} defaultValue={v?.couleur ?? ""} placeholder="Cuivre" />
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium" htmlFor={`teinte-${v?.id ?? "nouvelle"}`}>Teinte</label>
        <div className="champ-cadre gap-2 px-2">
          <input id={`teinte-${v?.id ?? "nouvelle"}`} type="color" name="teinte" defaultValue={v?.teinte ?? TEINTE_NEUTRE} className="w-12! cursor-pointer" />
          <label className="flex items-center gap-2 pr-2 text-sm whitespace-nowrap">
            <input type="checkbox" name="sans_teinte" defaultChecked={!v?.teinte} className="min-h-0! w-4! size-4 accent-cuivre" />
            Aucune
          </label>
        </div>
      </div>
      <Champ libelle="Contenance / taille" icone={<IcMesure />} name="contenance" maxLength={60} defaultValue={v?.contenance ?? ""} placeholder="1 L" />
      <Champ
        libelle="Prix (FCFA)"
        icone={<IcPrix />}
        name="prix_fcfa"
        required
        inputMode="numeric"
        pattern="[0-9 .]*"
        defaultValue={v?.prix_fcfa}
        placeholder="12 500"
        messageErreur="Prix en chiffres, sans centimes."
      />
      <Champ libelle="Stock" icone={<IcStock />} name="stock" required type="number" min={0} max={100000} inputMode="numeric" defaultValue={v?.stock ?? 0} messageErreur="Nombre entier, 0 ou plus." />
    </div>
  );
}
