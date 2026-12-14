import { Suspense } from "react";
import { connection } from "next/server";
import { BoutonEnvoi, Formulaire } from "@/components/admin/Formulaire";
import { Chargement, PageAdmin } from "@/components/admin/Champs";
import { majStock } from "@/lib/admin/actions-produits";
import { produitsAdmin } from "@/lib/admin/lecture";
import { libelleVariante } from "@/lib/format";

async function Stock() {
  await connection();
  const produits = (await produitsAdmin()).filter((p) => p.variants.length > 0);
  if (produits.length === 0) return <p className="text-encre-douce">Aucune variante pour le moment.</p>;
  return (
    <ul className="flex flex-col gap-3">
      {produits.map((p) => (
        <li key={p.id} className="rounded-seddya border border-bordure bg-surface p-4">
          <h2 className="font-semibold">{p.nom}</h2>
          <ul className="mt-2 flex flex-col divide-y divide-bordure">
            {p.variants.map((v) => (
              <li key={v.id} className="py-2">
                <Formulaire action={majStock} className="flex flex-wrap items-center gap-2">
                  <input type="hidden" name="id" value={v.id} />
                  <span className="mr-auto text-sm">
                    {libelleVariante(v) || "Variante"}
                    {v.stock === 0 && <span className="ml-2 font-semibold text-cuivre">Épuisé</span>}
                  </span>
                  <label className="flex items-center gap-2 text-sm">
                    <span className="sr-only">Stock de {libelleVariante(v)}</span>
                    <input name="stock" type="number" min={0} inputMode="numeric" defaultValue={v.stock} className="w-24 rounded-seddya border border-bordure px-3" />
                  </label>
                  <BoutonEnvoi variante="secondaire">OK</BoutonEnvoi>
                </Formulaire>
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ul>
  );
}

export default function PageStock() {
  return (
    <PageAdmin titre="Stock">
      <Suspense fallback={<Chargement />}>
        <Stock />
      </Suspense>
    </PageAdmin>
  );
}
