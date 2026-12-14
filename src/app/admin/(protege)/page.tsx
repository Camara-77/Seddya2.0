import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { Carte, Chargement, PageAdmin } from "@/components/admin/Champs";
import { ventes } from "@/lib/admin/lecture";
import { formaterPrix } from "@/lib/format";

async function Ventes() {
  await connection();
  const periodes = await ventes();
  return (
    <>
      <ul className="grid gap-3 sm:grid-cols-3">
        {periodes.map((p) => (
          <li key={p.libelle} className="rounded-seddya border border-bordure bg-surface p-4">
            <p className="text-sm text-encre-douce">{p.libelle}</p>
            <p className="mt-1 text-2xl font-semibold text-cuivre">{formaterPrix(p.chiffreAffaires)}</p>
            <p className="text-sm">{p.commandes} commande{p.commandes > 1 ? "s" : ""}</p>
            <p className="mt-2 border-t border-bordure pt-2 text-sm text-encre-douce">
              Venues de Meta : {p.meta.commandes} · {formaterPrix(p.meta.chiffreAffaires)}
            </p>
          </li>
        ))}
      </ul>
      <Carte>
        <p className="text-sm text-encre-douce">Les commandes annulées ne sont pas comptées.</p>
        <Link href="/admin/commandes?statut=recue" className="flex items-center font-medium text-cuivre">
          Voir les commandes à traiter
        </Link>
      </Carte>
    </>
  );
}

export default function PageVentes() {
  return (
    <PageAdmin titre="Ventes">
      <Suspense fallback={<Chargement />}>
        <Ventes />
      </Suspense>
    </PageAdmin>
  );
}
