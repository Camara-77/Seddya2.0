import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { BoutonEnvoi, Formulaire } from "@/components/admin/Formulaire";
import { Carte, Champ, Chargement, EtatVide, PageAdmin } from "@/components/admin/Champs";
import { IcAnnuler, IcCible, IcDossier, IcMasque, IcPlus, IcProduits, IcVisible } from "@/components/admin/Icones";
import { Photo } from "@/components/Photo";
import { BoutonCopier } from "@/components/admin/BoutonCopier";
import { creerCategorie, supprimerCategorie } from "@/lib/admin/actions-produits";
import { categoriesAdmin, produitsAdmin } from "@/lib/admin/lecture";
import { formaterPrix, prixMin } from "@/lib/format";

async function Liste() {
  await connection();
  const [produits, categories] = await Promise.all([produitsAdmin(), categoriesAdmin()]);
  return (
    <>
      {produits.length === 0 ? (
        <EtatVide
          icone={<IcProduits className="size-8" />}
          titre="Aucun produit pour l’instant"
          texte="Créez votre premier produit : nom, puis 3 photos et une variante avec son prix pour le rendre visible."
          action={
            <Link href="/admin/produits/nouveau" className="flex items-center gap-2 rounded-full bg-cuivre px-5 font-semibold text-sur-cuivre">
              <IcPlus className="size-4" /> Nouveau produit
            </Link>
          }
        />
      ) : (
        <ul className="flex flex-col divide-y divide-bordure rounded-seddya border border-bordure bg-surface">
          {produits.map((p) => (
            <li key={p.id}>
              <Link href={`/admin/produits/${p.id}`} className="flex items-center gap-3 p-3">
                <span className="relative size-14 shrink-0 overflow-hidden rounded-seddya bg-fond-doux">
                  {p.product_images[0] && <Photo src={p.product_images[0].url} alt="" fill sizes="56px" className="object-cover" />}
                </span>
                <span className="flex flex-1 flex-col">
                  <span className="font-medium">{p.nom}</span>
                  <span className="text-sm text-encre-douce">
                    {p.variants.length ? formaterPrix(prixMin(p.variants.map((v) => ({ prixFcfa: v.prix_fcfa })))) : "Sans prix"} ·{" "}
                    {p.product_images.length} photo{p.product_images.length > 1 ? "s" : ""}
                  </span>
                </span>
                {p.pub_meta && (
                  <span className="hidden items-center gap-1 rounded-full bg-bleu-doux px-3 py-1 text-xs font-semibold text-bleu sm:inline-flex">
                    <IcCible className="size-3.5" /> Meta
                  </span>
                )}
                <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${p.visible ? "bg-vert-doux text-vert" : "bg-gris-doux text-gris"}`}>
                  {p.visible ? <IcVisible className="size-3.5" /> : <IcMasque className="size-3.5" />}
                  {p.visible ? "Visible" : "Masqué"}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <Carte titre="Catalogue Meta" icone={<IcCible />} description="Facebook / Instagram">
        <p className="text-sm text-encre-douce">
          {produits.filter((p) => p.visible && p.pub_meta).length} produit(s) visibles cochés « Mettre en pub Meta ». À coller
          dans Meta Commerce Manager comme flux de données : <code className="break-all">/api/meta-catalogue.csv</code>
        </p>
        <div>
          <BoutonCopier chemin="/api/meta-catalogue.csv" libelle="Copier l’URL du flux" />
        </div>
      </Carte>

      <Carte titre="Catégories" icone={<IcDossier />}>
        <ul className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <li key={c.id}>
              <Formulaire action={supprimerCategorie} confirmer={`Supprimer la catégorie « ${c.nom} » ?`} className="flex items-center gap-1 rounded-full border border-bordure pl-4">
                <input type="hidden" name="id" value={c.id} />
                <span className="text-sm">{c.nom}</span>
                <button type="submit" aria-label={`Supprimer ${c.nom}`} className="flex items-center justify-center rounded-full text-encre-douce hover:text-cuivre"><IcAnnuler className="size-4" /></button>
              </Formulaire>
            </li>
          ))}
        </ul>
        <Formulaire action={creerCategorie} className="flex flex-wrap items-end gap-2">
          <div className="flex-1">
            <Champ libelle="Nouvelle catégorie" icone={<IcDossier />} name="nom" required maxLength={60} placeholder="Thermos" messageErreur="Indiquez un nom de catégorie." />
          </div>
          <BoutonEnvoi variante="secondaire" icone={<IcPlus />} className="mb-0.5 min-h-12">Ajouter</BoutonEnvoi>
        </Formulaire>
      </Carte>
    </>
  );
}

export default function PageProduits() {
  return (
    <PageAdmin
      titre="Produits"
      action={
        <Link href="/admin/produits/nouveau" className="flex items-center gap-2 rounded-full bg-cuivre px-4 font-semibold text-sur-cuivre">
          <IcPlus className="size-4" />
          Nouveau produit
        </Link>
      }
    >
      <Suspense fallback={<Chargement />}>
        <Liste />
      </Suspense>
    </PageAdmin>
  );
}
