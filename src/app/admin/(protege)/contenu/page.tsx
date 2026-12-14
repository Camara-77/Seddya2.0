import { Suspense } from "react";
import { connection } from "next/server";
import { BoutonEnvoi, Formulaire } from "@/components/admin/Formulaire";
import { Carte, Champ, Chargement, PageAdmin, Zone } from "@/components/admin/Champs";
import { Photo } from "@/components/Photo";
import { enregistrerContenu } from "@/lib/admin/actions-site";
import { lireContenu } from "@/lib/donnees/source";

const FORMATS = "image/jpeg,image/png,image/webp";

async function Contenu() {
  await connection();
  const c = await lireContenu();
  return (
    <>
      <Carte titre="Logo">
        {c.logo.url && (
          <div className="flex h-16 items-center rounded-seddya bg-fond px-4">
            <Photo src={c.logo.url} alt={c.logo.alt} width={160} height={48} className="h-12 w-auto" />
          </div>
        )}
        <Formulaire action={enregistrerContenu} className="flex flex-col gap-3">
          <input type="hidden" name="cle" value="logo" />
          <label className="flex flex-col gap-1">
            <span className="text-sm font-medium">Fichier du logo (PNG transparent conseillé, 5 Mo max)</span>
            <input type="file" name="fichier" accept={FORMATS} className="py-2" />
          </label>
          <Champ libelle="Nom affiché si le logo ne charge pas" name="alt" defaultValue={c.logo.alt} maxLength={80} />
          {c.logo.url && (
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="retirer" className="size-5 accent-cuivre" /> Retirer le logo (afficher le nom)
            </label>
          )}
          <BoutonEnvoi className="self-start">Enregistrer le logo</BoutonEnvoi>
        </Formulaire>
      </Carte>

      <Carte titre="Bannière de l’accueil">
        {c.banniere.imageUrl && (
          <div className="relative aspect-[3/2] overflow-hidden rounded-seddya bg-fond-doux">
            <Photo src={c.banniere.imageUrl} alt="" fill sizes="600px" className="object-cover" />
          </div>
        )}
        <Formulaire action={enregistrerContenu} className="flex flex-col gap-3">
          <input type="hidden" name="cle" value="banniere" />
          <label className="flex flex-col gap-1">
            <span className="text-sm font-medium">Nouvelle image (laisser vide pour garder l’actuelle)</span>
            <input type="file" name="fichier" accept={FORMATS} className="py-2" />
          </label>
          <Champ libelle="Titre" name="titre" defaultValue={c.banniere.titre} maxLength={160} />
          <Champ libelle="Sous-titre" name="texte" defaultValue={c.banniere.texte} maxLength={300} />
          <BoutonEnvoi className="self-start">Enregistrer la bannière</BoutonEnvoi>
        </Formulaire>
      </Carte>

      <Carte titre="Numéro WhatsApp">
        <Formulaire action={enregistrerContenu} className="flex flex-col gap-3">
          <input type="hidden" name="cle" value="whatsapp" />
          <Champ
            libelle="Numéro avec indicatif"
            name="numero"
            type="tel"
            inputMode="tel"
            defaultValue={c.whatsapp.numero}
            placeholder="221 77 123 45 67"
            aide="Reçoit les commandes WhatsApp et sert au bouton « Appeler »."
          />
          <BoutonEnvoi className="self-start">Enregistrer le numéro</BoutonEnvoi>
        </Formulaire>
      </Carte>

      <Carte titre="Pixel Meta (pubs Facebook / Instagram)">
        <Formulaire action={enregistrerContenu} className="flex flex-col gap-3">
          <input type="hidden" name="cle" value="meta" />
          <Champ
            libelle="ID Pixel Meta"
            name="pixel_id"
            inputMode="numeric"
            pattern="[0-9]{5,20}"
            maxLength={20}
            defaultValue={c.meta.pixelId}
            placeholder="123456789012345"
            aide="Dans Meta Events Manager > Sources de données. Laissez vide pour désactiver le Pixel."
          />
          <BoutonEnvoi className="self-start">Enregistrer le Pixel</BoutonEnvoi>
        </Formulaire>
      </Carte>

      <Carte titre="Textes des pages">
        <Formulaire action={enregistrerContenu} className="flex flex-col gap-3">
          <input type="hidden" name="cle" value="textes" />
          <Champ libelle="Titre de la section produits (accueil)" name="populaires" defaultValue={c.textes.populaires} maxLength={80} />
          <Champ libelle="Panier vide" name="panier_vide" defaultValue={c.textes.panierVide} maxLength={200} />
          <Zone libelle="Note de livraison (panier)" name="livraison" rows={2} defaultValue={c.textes.livraison} maxLength={300} />
          <Zone libelle="Message après une commande sans WhatsApp" name="confirmation" rows={2} defaultValue={c.textes.confirmation} maxLength={300} />
          <BoutonEnvoi className="self-start">Enregistrer les textes</BoutonEnvoi>
        </Formulaire>
      </Carte>

      <Carte titre="Pied de page">
        <Formulaire action={enregistrerContenu} className="flex flex-col gap-3">
          <input type="hidden" name="cle" value="footer" />
          <Zone libelle="Texte" name="texte" rows={2} defaultValue={c.footer.texte} maxLength={500} />
          <BoutonEnvoi className="self-start">Enregistrer</BoutonEnvoi>
        </Formulaire>
      </Carte>

      <Carte titre="Mentions légales">
        <Formulaire action={enregistrerContenu} className="flex flex-col gap-3">
          <input type="hidden" name="cle" value="mentions_legales" />
          <Zone libelle="Texte complet" name="texte" rows={10} defaultValue={c.mentionsLegales.texte} maxLength={20000} />
          <BoutonEnvoi className="self-start">Enregistrer</BoutonEnvoi>
        </Formulaire>
      </Carte>
    </>
  );
}

export default function PageContenu() {
  return (
    <PageAdmin titre="Contenu du site">
      <Suspense fallback={<Chargement />}>
        <Contenu />
      </Suspense>
    </PageAdmin>
  );
}
