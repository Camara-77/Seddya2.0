import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { Carte, Chargement, PageAdmin } from "@/components/admin/Champs";
import { IcCible, IcCoche, IcCommandes, IcFleche, IcMessage, IcVentes } from "@/components/admin/Icones";
import { compteursAdmin, listerSlidesAdmin, produitsAdmin, ventes } from "@/lib/admin/lecture";
import { lireContenu } from "@/lib/donnees/source";
import { formaterPrix } from "@/lib/format";

// « Pour bien démarrer » : chaque étape se coche toute seule ; la liste disparaît quand tout est fait.
async function Demarrage() {
  const [c, slides, produits] = await Promise.all([lireContenu(), listerSlidesAdmin(), produitsAdmin()]);
  const etapes = [
    { fait: Boolean(c.logo.url), libelle: "Ajouter votre logo", lien: "/admin/contenu?ouvrir=logo", action: "Ajouter" },
    { fait: (slides?.filter((x) => x.actif).length ?? 0) >= 2, libelle: "Mettre 2 photos dans le carrousel de l’accueil", lien: "/admin/contenu?ouvrir=carrousel", action: "Ajouter" },
    { fait: produits.some((p) => p.visible), libelle: "Mettre en ligne votre premier produit", lien: "/admin/produits/nouveau", action: "Créer" },
    { fait: c.reseaux.length > 0, libelle: "Ajouter vos réseaux sociaux", lien: "/admin/contenu?ouvrir=reseaux", action: "Ajouter" },
  ];
  const faites = etapes.filter((e) => e.fait).length;
  if (faites === etapes.length) return null;
  return (
    <Carte titre="Pour bien démarrer" icone={<IcCoche />} description={`${faites} sur ${etapes.length} fait${faites > 1 ? "s" : ""}. Chaque étape se coche toute seule.`}>
      <ol className="flex flex-col divide-y divide-bordure">
        {etapes.map((e) => (
          <li key={e.libelle} className="flex min-h-14 items-center gap-3 py-2">
            <span
              className={`flex size-7 shrink-0 items-center justify-center rounded-full border-2 ${e.fait ? "border-vert bg-vert text-sur-cuivre" : "border-bordure"}`}
              aria-hidden="true"
            >
              {e.fait && <IcCoche className="size-5" />}
            </span>
            <span className={`flex-1 ${e.fait ? "text-encre-douce line-through" : "font-medium"}`}>
              {e.libelle}
              <span className="sr-only">{e.fait ? " (fait)" : " (à faire)"}</span>
            </span>
            {!e.fait && (
              <Link href={e.lien} className="flex min-h-11 items-center gap-1 rounded-full bg-cuivre px-4 text-sm font-semibold text-sur-cuivre hover:bg-cuivre-fonce">
                {e.action} <IcFleche className="size-4" />
              </Link>
            )}
          </li>
        ))}
      </ol>
    </Carte>
  );
}

async function Ventes() {
  await connection();
  const [periodes, compteurs] = await Promise.all([ventes(), compteursAdmin()]);
  return (
    <>
      <Demarrage />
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
              <IcCible className="size-4" /> Venues des pubs Facebook / Instagram : {p.meta.commandes} · {formaterPrix(p.meta.chiffreAffaires)}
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
    <PageAdmin titre="Tableau de bord" sousTitre="Vos ventes et ce qui vous attend aujourd’hui.">
      <Suspense fallback={<Chargement />}>
        <Ventes />
      </Suspense>
    </PageAdmin>
  );
}
