import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BoutonEnvoi, Formulaire } from "@/components/admin/Formulaire";
import { Carte, Champ, Chargement, DeposerImage, PageAdmin } from "@/components/admin/Champs";
import { VisibiliteProduit } from "@/components/admin/VisibiliteProduit";
import { IcCible, IcEnvoi, IcImage, IcLien, IcPlus, IcPrix, IcProduits, IcRetour, IcSupprimer, IcTexte, IcValider, IcVisible } from "@/components/admin/Icones";
import { ChampsProduit } from "@/components/admin/ChampsProduit";
import { ChampsVariante } from "@/components/admin/ChampsVariante";
import { Photo } from "@/components/Photo";
import { BoutonCopier } from "@/components/admin/BoutonCopier";
import {
  ajouterVariante,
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
      <Carte titre="Visibilité" icone={<IcVisible />}>
        <VisibiliteProduit id={produit.id} visible={produit.visible} />
        {!produit.visible && !pret && (
          <p className="text-sm text-encre-douce">Pour le publier : au moins 3 photos ({photos.length}/3) et une variante avec un prix.</p>
        )}
        {produit.visible && (
          <Link href={`/produit/${produit.slug}`} target="_blank" className="flex items-center gap-2 self-start text-sm font-medium text-cuivre">
            <IcLien className="size-4" /> Voir dans la boutique
          </Link>
        )}
      </Carte>

      <Carte titre="Publicité Meta" icone={<IcCible />}>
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

      <Carte titre={`Photos (${photos.length}/4)`} icone={<IcImage />} description="La première photo est la principale.">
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
            <DeposerImage libelle="Ajouter une photo" name="fichier" required />
            <Champ libelle="Description de la photo" icone={<IcTexte />} name="alt" maxLength={200} placeholder={produit.nom} aide="Lue par les lecteurs d’écran et Google." />
            <BoutonEnvoi icone={<IcEnvoi />} className="self-start">Envoyer la photo</BoutonEnvoi>
          </Formulaire>
        )}
      </Carte>

      <Carte titre="Variantes et prix" icone={<IcPrix />} description="Chaque couleur ou contenance a son prix et son stock.">
        {produit.variants.length === 0 && <p className="text-sm text-encre-douce">Aucune variante : ajoutez-en au moins une.</p>}
        <ul className="flex flex-col divide-y divide-bordure">
          {produit.variants.map((v) => (
            <li key={v.id} className="flex flex-col gap-2 py-3">
              <Formulaire action={modifierVariante} className="flex flex-col gap-3">
                <input type="hidden" name="id" value={v.id} />
                <ChampsVariante v={v} />
                <BoutonEnvoi variante="secondaire" icone={<IcValider />} className="self-start">Enregistrer</BoutonEnvoi>
              </Formulaire>
              <Formulaire action={supprimerVariante} confirmer="Supprimer cette variante ?">
                <input type="hidden" name="id" value={v.id} />
                <BoutonEnvoi variante="danger" icone={<IcSupprimer />} className="text-sm">Supprimer la variante</BoutonEnvoi>
              </Formulaire>
            </li>
          ))}
        </ul>
        <Formulaire action={ajouterVariante} className="flex flex-col gap-3 rounded-seddya bg-fond p-3">
          <h3 className="flex items-center gap-2 font-semibold"><IcPlus className="size-5 text-cuivre" /> Nouvelle variante</h3>
          <input type="hidden" name="product_id" value={produit.id} />
          <ChampsVariante />
          <BoutonEnvoi icone={<IcPlus />} className="self-start">Ajouter la variante</BoutonEnvoi>
        </Formulaire>
      </Carte>

      <Carte titre="Informations" icone={<IcProduits />}>
        <Formulaire action={modifierProduit} className="flex flex-col gap-4">
          <input type="hidden" name="id" value={produit.id} />
          <ChampsProduit produit={produit} categories={categories} />
          <BoutonEnvoi icone={<IcValider />} className="self-start">Enregistrer</BoutonEnvoi>
        </Formulaire>
      </Carte>
    </>
  );
}

export default function PageProduit({ params }: PageProps<"/admin/produits/[id]">) {
  return (
    <PageAdmin titre="Produit" action={<Link href="/admin/produits" className="flex items-center gap-1 text-sm font-medium text-cuivre"><IcRetour className="size-4" /> Tous les produits</Link>}>
      <Suspense fallback={<Chargement />}>
        <Edition params={params} />
      </Suspense>
    </PageAdmin>
  );
}
