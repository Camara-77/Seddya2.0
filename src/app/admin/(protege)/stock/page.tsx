import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { Chargement, EtatVide, PageAdmin } from "@/components/admin/Champs";
import { LigneStock } from "@/components/admin/LigneStock";
import { Photo } from "@/components/Photo";
import { IcPlus, IcStock } from "@/components/admin/Icones";
import { produitsAdmin } from "@/lib/admin/lecture";
import { libelleVariante } from "@/lib/format";

async function Stock() {
  await connection();
  const tous = await produitsAdmin();
  const produits = tous.filter((p) => p.variants.length > 0);
  if (produits.length === 0) {
    return (
      <EtatVide
        icone={<IcStock className="size-8" />}
        titre="Aucune variante à suivre"
        texte={
          tous.length === 0
            ? "Le stock se règle par variante (couleur, contenance…). Créez d’abord un produit, puis ajoutez-lui une variante avec un prix."
            : "Vos produits n’ont pas encore de variante. Ouvrez un produit et ajoutez une variante avec son prix et son stock."
        }
        action={
          <Link href={tous.length ? `/admin/produits/${tous[0].id}` : "/admin/produits/nouveau"} className="flex items-center gap-2 rounded-full bg-cuivre px-5 font-semibold text-sur-cuivre">
            <IcPlus className="size-4" /> {tous.length ? "Ajouter une variante" : "Créer un produit"}
          </Link>
        }
      />
    );
  }
  const epuises = produits.flatMap((p) => p.variants).filter((v) => v.stock === 0).length;
  return (
    <>
      {epuises > 0 && (
        <p className="rounded-seddya bg-cuivre-doux px-4 py-3 text-sm font-medium text-cuivre">
          {epuises} variante{epuises > 1 ? "s" : ""} épuisée{epuises > 1 ? "s" : ""} : les clients ne peuvent plus les commander.
        </p>
      )}
      <ul className="flex flex-col gap-3">
        {produits.map((p) => (
          <li key={p.id} className="rounded-seddya border border-bordure bg-surface p-4">
            <Link href={`/admin/produits/${p.id}`} className="flex items-center gap-3">
              <span className="relative size-12 shrink-0 overflow-hidden rounded-seddya bg-fond-doux">
                {p.product_images[0] && <Photo src={p.product_images[0].url} alt="" fill sizes="48px" className="object-cover" />}
              </span>
              <h2 className="font-semibold">{p.nom}</h2>
            </Link>
            <ul className="mt-1 flex flex-col divide-y divide-bordure">
              {p.variants.map((v) => (
                <li key={v.id}>
                  <LigneStock id={v.id} libelle={libelleVariante(v) || "Modèle unique"} stock={v.stock} />
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </>
  );
}

export default function PageStock() {
  return (
    <PageAdmin titre="Stock" sousTitre="Ajustez avec − et +, puis Enregistrer. Le stock baisse tout seul quand vous validez une commande.">
      <Suspense fallback={<Chargement />}>
        <Stock />
      </Suspense>
    </PageAdmin>
  );
}
