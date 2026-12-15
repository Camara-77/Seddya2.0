import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { Chargement, EtatVide, PageAdmin, SectionRepliable } from "@/components/admin/Champs";
import { StockParCategorie } from "@/components/admin/StockParCategorie";
import { IcPlus, IcStock } from "@/components/admin/Icones";
import { categoriesAdmin, mouvementsStock, produitsAdmin, type MouvementStock } from "@/lib/admin/lecture";
import { grouperStock } from "@/lib/admin/stock";

const date = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Dakar" });
const MOTIFS = { reassort: "Stock renouvelé", commande: "Commande", correction: "Correction" };

function Historique({ mouvements }: { mouvements: MouvementStock[] | null }) {
  if (!mouvements) return null;
  return (
    <SectionRepliable titre="Historique du stock" icone={<IcStock className="size-5" />} description="Les 50 derniers ajouts et retraits.">
      {mouvements.length === 0 ? (
        <p className="text-sm text-encre-douce">Rien pour l’instant. Chaque changement de stock apparaîtra ici.</p>
      ) : (
        <ul className="flex flex-col divide-y divide-bordure">
          {mouvements.map((m) => (
            <li key={m.id} className="flex items-center gap-3 py-3">
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="font-medium">{[m.produit_nom, m.variante_libelle].filter(Boolean).join(" · ")}</span>
                <span className="text-sm text-encre-douce">{MOTIFS[m.motif]} · {date.format(new Date(m.created_at))}</span>
              </span>
              <span className={`font-semibold tabular-nums ${m.quantite > 0 ? "text-vert" : "text-cuivre"}`}>{m.quantite > 0 ? `+${m.quantite}` : `−${-m.quantite}`}</span>
              <span className="w-20 text-right text-sm tabular-nums text-encre-douce">reste {m.stock_apres}</span>
            </li>
          ))}
        </ul>
      )}
    </SectionRepliable>
  );
}

async function Stock() {
  await connection();
  const [tous, categories, mouvements] = await Promise.all([produitsAdmin(), categoriesAdmin(), mouvementsStock()]);
  const produits = tous.filter((p) => p.variants.length > 0);
  if (produits.length === 0) {
    return (
      <EtatVide
        icone={<IcStock className="size-8" />}
        titre="Aucun stock à suivre pour l’instant"
        texte={
          tous.length === 0
            ? "Créez d’abord un produit : à l’étape 5, indiquez son prix et son stock (ou un prix et un stock par couleur)."
            : "Vos produits n’ont pas encore de prix. Ouvrez un produit et remplissez l’étape 5 « Prix et couleurs »."
        }
        action={
          <Link href={tous.length ? `/admin/produits/${tous[0].id}` : "/admin/produits/nouveau"} className="flex items-center gap-2 rounded-full bg-cuivre px-5 font-semibold text-sur-cuivre">
            <IcPlus className="size-4" /> {tous.length ? "Indiquer un prix" : "Créer un produit"}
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
          {epuises} article{epuises > 1 ? "s" : ""} en rupture (stock à 0) : les clients ne peuvent plus {epuises > 1 ? "les" : "le"} commander.
        </p>
      )}
      <StockParCategorie groupes={grouperStock(produits, categories)} />
      <Historique mouvements={mouvements} />
    </>
  );
}

export default function PageStock() {
  return (
    <PageAdmin
      titre="Stock"
      sousTitre="Le stock baisse tout seul quand vous validez une commande."
      action={
        <Link href="/admin/stock/renouveler" className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-cuivre px-5 font-semibold text-sur-cuivre hover:bg-cuivre-fonce sm:w-auto">
          <IcPlus className="size-5" /> Renouveler le stock
        </Link>
      }
    >
      <Suspense fallback={<Chargement />}>
        <Stock />
      </Suspense>
    </PageAdmin>
  );
}
