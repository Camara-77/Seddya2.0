import { Suspense } from "react";
import Link from "next/link";
import { BoutonEnvoi, Formulaire } from "@/components/admin/Formulaire";
import { Chargement, PageAdmin } from "@/components/admin/Champs";
import { changerStatut } from "@/lib/admin/actions-site";
import { commandesAdmin, STATUTS, type Statut } from "@/lib/admin/lecture";
import { formaterPrix } from "@/lib/format";

const SOURCES = { whatsapp: "WhatsApp", appel: "Appel", formulaire: "Formulaire" } as const;
const date = new Intl.DateTimeFormat("fr-FR", { dateStyle: "short", timeStyle: "short", timeZone: "Africa/Dakar" });

async function Liste({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { statut: brut } = await searchParams;
  const statut = STATUTS.find((s) => s.valeur === brut)?.valeur ?? null;
  const commandes = await commandesAdmin(statut);

  return (
    <>
      <nav aria-label="Filtrer par statut" className="defilement-x -mx-4 flex gap-2 px-4">
        {[{ valeur: null as Statut | null, libelle: "Toutes" }, ...STATUTS].map((s) => (
          <Link
            key={s.libelle}
            href={s.valeur ? `/admin/commandes?statut=${s.valeur}` : "/admin/commandes"}
            aria-current={statut === s.valeur ? "page" : undefined}
            className={`flex shrink-0 items-center rounded-full border px-4 text-sm font-medium ${
              statut === s.valeur ? "border-cuivre bg-cuivre text-sur-cuivre" : "border-bordure bg-surface"
            }`}
          >
            {s.libelle}
          </Link>
        ))}
      </nav>

      {commandes.length === 0 ? (
        <p className="text-encre-douce">Aucune commande.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {commandes.map((c) => (
            <li key={c.id} className="flex flex-col gap-3 rounded-seddya border border-bordure bg-surface p-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-semibold">
                  Réf. {c.id.slice(0, 8).toUpperCase()} <span className="font-normal text-encre-douce">· {SOURCES[c.source]}{c.utm && ` · ${c.utm}`}</span>
                </p>
                <p className="text-sm text-encre-douce">{date.format(new Date(c.created_at))}</p>
              </div>
              <div className="text-sm">
                <p className="font-medium">{c.nom}</p>
                <a href={`tel:${c.telephone.replace(/[^\d+]/g, "")}`} className="inline-flex items-center text-cuivre underline">
                  {c.telephone}
                </a>
                {c.adresse && <p className="text-encre-douce">{c.adresse}</p>}
              </div>
              <details>
                <summary className="flex min-h-11 cursor-pointer items-center text-sm font-medium">
                  {c.order_items.length} article{c.order_items.length > 1 ? "s" : ""} · {formaterPrix(c.total_fcfa)}
                </summary>
                <ul className="mt-1 flex flex-col gap-1 text-sm">
                  {c.order_items.map((i) => (
                    <li key={i.id}>
                      {i.quantite} × {i.produit_nom}
                      {i.variante_libelle && ` (${i.variante_libelle})`} — {formaterPrix(i.prix_unitaire_fcfa * i.quantite)}
                    </li>
                  ))}
                </ul>
              </details>
              <Formulaire action={changerStatut} className="flex flex-wrap items-end gap-2">
                <input type="hidden" name="id" value={c.id} />
                <label className="flex flex-col gap-1">
                  <span className="text-sm font-medium">Statut</span>
                  <select name="statut" defaultValue={c.statut} className="rounded-seddya border border-bordure bg-surface px-3">
                    {STATUTS.map((s) => (
                      <option key={s.valeur} value={s.valeur}>{s.libelle}</option>
                    ))}
                  </select>
                </label>
                <BoutonEnvoi variante="secondaire">Mettre à jour</BoutonEnvoi>
              </Formulaire>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export default function PageCommandes({ searchParams }: PageProps<"/admin/commandes">) {
  return (
    <PageAdmin titre="Commandes">
      <Suspense fallback={<Chargement />}>
        <Liste searchParams={searchParams} />
      </Suspense>
    </PageAdmin>
  );
}
