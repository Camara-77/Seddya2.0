import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { Carte, Chargement, PageAdmin } from "@/components/admin/Champs";
import { IcCible, IcCommandes, IcMessage, IcVentes } from "@/components/admin/Icones";
import { compteursAdmin, ventes } from "@/lib/admin/lecture";
import { formaterPrix } from "@/lib/format";

async function Ventes() {
  await connection();
  const [periodes, compteurs] = await Promise.all([ventes(), compteursAdmin()]);
  return (
    <>
      <div className="grid gap-3 sm:grid-cols-2">
        <Link href="/admin/commandes?statut=recue" className={`flex items-center gap-4 rounded-seddya border p-4 ${compteurs.commandes ? "border-cuivre bg-cuivre-doux" : "border-bordure bg-surface"}`}>
          <span className="flex size-12 items-center justify-center rounded-full bg-cuivre text-sur-cuivre"><IcCommandes /></span>
          <span className="flex flex-col">
            <span className="text-3xl font-semibold tabular-nums">{compteurs.commandes}</span>
            <span className="text-sm text-encre-douce">commande{compteurs.commandes > 1 ? "s" : ""} à traiter</span>
          </span>
        </Link>
        <Link href="/admin/messages" className={`flex items-center gap-4 rounded-seddya border p-4 ${compteurs.messages ? "border-cuivre bg-cuivre-doux" : "border-bordure bg-surface"}`}>
          <span className="flex size-12 items-center justify-center rounded-full bg-encre text-sur-cuivre"><IcMessage /></span>
          <span className="flex flex-col">
            <span className="text-3xl font-semibold tabular-nums">{compteurs.messages}</span>
            <span className="text-sm text-encre-douce">message{compteurs.messages > 1 ? "s" : ""} non lu{compteurs.messages > 1 ? "s" : ""}</span>
          </span>
        </Link>
      </div>

      <ul className="grid gap-3 md:grid-cols-3">
        {periodes.map((p, i) => (
          <li key={p.libelle} className={`flex flex-col gap-1 rounded-seddya p-5 ${i === 0 ? "bg-encre text-sur-cuivre" : "border border-bordure bg-surface"}`}>
            <p className={`flex items-center gap-2 text-sm font-medium ${i === 0 ? "text-sur-cuivre/80" : "text-encre-douce"}`}>
              <IcVentes className="size-4" /> {p.libelle}
            </p>
            <p className={`text-3xl font-semibold tabular-nums md:text-4xl ${i === 0 ? "" : "text-cuivre"}`}>{formaterPrix(p.chiffreAffaires)}</p>
            <p className="text-sm">{p.commandes} commande{p.commandes > 1 ? "s" : ""}</p>
            <p className={`mt-2 flex items-center gap-2 border-t pt-2 text-sm ${i === 0 ? "border-sur-cuivre/20 text-sur-cuivre/80" : "border-bordure text-encre-douce"}`}>
              <IcCible className="size-4" /> Meta : {p.meta.commandes} · {formaterPrix(p.meta.chiffreAffaires)}
            </p>
          </li>
        ))}
      </ul>
      <Carte>
        <p className="text-sm text-encre-douce">Les commandes annulées ne sont pas comptées. Heure de Dakar.</p>
      </Carte>
    </>
  );
}

export default function PageVentes() {
  return (
    <PageAdmin titre="Tableau de bord" sousTitre="Ventes et activités à traiter.">
      <Suspense fallback={<Chargement />}>
        <Ventes />
      </Suspense>
    </PageAdmin>
  );
}
