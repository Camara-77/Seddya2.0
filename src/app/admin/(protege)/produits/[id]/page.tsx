import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BoutonEnvoi, Formulaire } from "@/components/admin/Formulaire";
import { Carte, Champ, Chargement, PageAdmin } from "@/components/admin/Champs";
import { ChampsProduit } from "@/components/admin/ChampsProduit";
import { ChampsVariante } from "@/components/admin/ChampsVariante";
import { Photo } from "@/components/Photo";
import { BoutonCopier } from "@/components/admin/BoutonCopier";
import {
  ajouterVariante,
  changerVisibilite,
  envoyerPhoto,
  modifierProduit,
  modifierVariante,
  photoPrincipale,
  supprimerPhoto,
  supprimerVariante,
} from "@/lib/admin/actions-produits";
import { categoriesAdmin, produitAdmin } from "@/lib/admin/lecture";

async function Edition({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [produit, categories] = await Promise.all([produitAdmin(id), categoriesAdmin()]);
  if (!produit) notFound();
  const photos = produit.product_images;
  const pret = photos.length >= 3 && produit.variants.length > 0;

  return (
    <>
      <Carte titre="Visibilité">
        <p className={produit.visible ? "font-medium text-cuivre" : "text-encre-douce"}>
          {produit.visible ? "Visible dans la boutique." : "Masqué : les clients ne le voient pas."}
          {produit.visible && (
            <Link href={`/produit/${produit.slug}`} target="_blank" className="ml-2 underline">Voir</Link>
          )}
        </p>
        {!produit.visible && !pret && (
          <p className="text-sm text-encre-douce">Pour le publier : au moins 3 photos ({photos.length}/3) et une variante avec un prix.</p>
        )}
        <Formulaire action={changerVisibilite} className="flex flex-wrap gap-2">
          <input type="hidden" name="id" value={produit.id} />
          <input type="hidden" name="visible" value={produit.visible ? "0" : "1"} />
          <BoutonEnvoi variante={produit.visible ? "secondaire" : "principal"}>
            {produit.visible ? "Masquer le produit" : "Rendre visible"}
          </BoutonEnvoi>
        </Formulaire>
      </Carte>

      <Carte titre="Publicité Meta">
        <p className="text-sm text-encre-douce">
          {produit.pub_meta
            ? produit.visible
              ? "Ce produit est dans le catalogue Meta."
              : "Coché pour Meta, mais masqué : il entrera dans le catalogue une fois visible."
            : "Cochez « Mettre en pub Meta » dans Informations pour l’ajouter au catalogue Meta."}
        </p>
        <div>
          <BoutonCopier
            chemin={`/produit/${produit.slug}?utm_source=meta&utm_medium=paid&utm_campaign=${produit.slug}`}
            libelle="Copier le lien pub"
          />
        </div>
      </Carte>

      <Carte titre={`Photos (${photos.length}/4)`}>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {photos.map((p, i) => (
            <li key={p.id} className="flex flex-col gap-2">
              <span className="relative aspect-square overflow-hidden rounded-seddya bg-fond-doux">
                <Photo src={p.url} alt={p.alt} fill sizes="200px" className="object-cover" />
                {i === 0 && <span className="verre absolute left-2 top-2 rounded-full px-2 text-xs font-semibold">Principale</span>}
              </span>
              <div className="flex flex-wrap">
                {i > 0 && (
                  <Formulaire action={photoPrincipale}>
                    <input type="hidden" name="id" value={p.id} />
                    <BoutonEnvoi variante="discret" className="px-2 text-sm">En premier</BoutonEnvoi>
                  </Formulaire>
                )}
                <Formulaire action={supprimerPhoto} confirmer="Supprimer cette photo ?">
                  <input type="hidden" name="id" value={p.id} />
                  <BoutonEnvoi variante="discret" className="px-2 text-sm">Supprimer</BoutonEnvoi>
                </Formulaire>
              </div>
            </li>
          ))}
        </ul>
        {photos.length < 4 && (
          <Formulaire action={envoyerPhoto} className="flex flex-col gap-3">
            <input type="hidden" name="product_id" value={produit.id} />
            <label className="flex flex-col gap-1">
              <span className="text-sm font-medium">Ajouter une photo (JPEG, PNG, WebP — 5 Mo max)</span>
              <input type="file" name="fichier" accept="image/jpeg,image/png,image/webp" required className="py-2" />
            </label>
            <Champ libelle="Description de la photo (accessibilité)" name="alt" maxLength={200} placeholder={produit.nom} />
            <BoutonEnvoi variante="secondaire">Envoyer la photo</BoutonEnvoi>
          </Formulaire>
        )}
      </Carte>

      <Carte titre="Variantes et prix">
        {produit.variants.length === 0 && <p className="text-sm text-encre-douce">Aucune variante : ajoutez-en au moins une.</p>}
        <ul className="flex flex-col divide-y divide-bordure">
          {produit.variants.map((v) => (
            <li key={v.id} className="flex flex-col gap-2 py-3">
              <Formulaire action={modifierVariante} className="flex flex-col gap-3">
                <input type="hidden" name="id" value={v.id} />
                <ChampsVariante v={v} />
                <BoutonEnvoi variante="secondaire" className="self-start">Enregistrer</BoutonEnvoi>
              </Formulaire>
              <Formulaire action={supprimerVariante} confirmer="Supprimer cette variante ?">
                <input type="hidden" name="id" value={v.id} />
                <BoutonEnvoi variante="discret" className="px-0 text-sm">Supprimer la variante</BoutonEnvoi>
              </Formulaire>
            </li>
          ))}
        </ul>
        <Formulaire action={ajouterVariante} className="flex flex-col gap-3 rounded-seddya bg-fond p-3">
          <h3 className="font-medium">Nouvelle variante</h3>
          <input type="hidden" name="product_id" value={produit.id} />
          <ChampsVariante />
          <BoutonEnvoi className="self-start">Ajouter la variante</BoutonEnvoi>
        </Formulaire>
      </Carte>

      <Carte titre="Informations">
        <Formulaire action={modifierProduit} className="flex flex-col gap-4">
          <input type="hidden" name="id" value={produit.id} />
          <ChampsProduit produit={produit} categories={categories} />
          <BoutonEnvoi className="self-start">Enregistrer</BoutonEnvoi>
        </Formulaire>
      </Carte>
    </>
  );
}

export default function PageProduit({ params }: PageProps<"/admin/produits/[id]">) {
  return (
    <PageAdmin titre="Produit" action={<Link href="/admin/produits" className="flex items-center text-sm font-medium text-cuivre">← Tous les produits</Link>}>
      <Suspense fallback={<Chargement />}>
        <Edition params={params} />
      </Suspense>
    </PageAdmin>
  );
}
