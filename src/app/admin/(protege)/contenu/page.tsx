import { Suspense } from "react";
import { connection } from "next/server";
import { BoutonEnvoi, Formulaire } from "@/components/admin/Formulaire";
import { Carte, Champ, Chargement, DeposerImage, Interrupteur, PageAdmin, Zone } from "@/components/admin/Champs";
import { ImportLogo } from "@/components/admin/ImportLogo";
import { GestionSlides } from "@/components/admin/GestionSlides";
import { FormulaireEmail, FormulaireReseaux } from "@/components/admin/FormulaireReseaux";
import { listerSlidesAdmin } from "@/lib/admin/lecture";
import { IcCible, IcContenu, IcEmail, IcImage, IcLien, IcMagasin, IcTelephone, IcTexte, IcValider } from "@/components/admin/Icones";
import { enregistrerContenu } from "@/lib/admin/actions-site";
import { lireContenu } from "@/lib/donnees/source";
import type { NumeroContact } from "@/lib/donnees/types";
import { formaterTelephone } from "@/lib/format";

function BlocNumero({ role, n, titre, aide }: { role: NumeroContact["role"]; n?: NumeroContact; titre: string; aide: string }) {
  return (
    <fieldset className="flex flex-col gap-3 rounded-seddya border border-bordure bg-fond p-4">
      <legend className="px-1 font-semibold">{titre}</legend>
      <p className="-mt-1 text-sm text-encre-douce">{aide}</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <Champ
          libelle="Numéro"
          icone={<IcTelephone />}
          prefixe="+221"
          name={`${role}_numero`}
          type="tel"
          inputMode="tel"
          autoComplete="off"
          required={role === "principal"}
          pattern="\s*(\+?221)?[\s.]*(7[05678]|3[03])([\s.]*\d){7}\s*"
          defaultValue={n ? formaterTelephone(n.numero) : ""}
          placeholder="77 123 45 67"
          messageErreur="Numéro sénégalais à 9 chiffres (ex. 77 123 45 67)."
          aide="Sans l’indicatif : il est ajouté automatiquement."
        />
        <Champ libelle="Libellé (facultatif)" icone={<IcTexte />} name={`${role}_libelle`} maxLength={40} defaultValue={n?.libelle ?? ""} placeholder={role === "principal" ? "Commandes" : "Service client"} />
      </div>
      <div className="flex flex-wrap gap-x-8">
        <Interrupteur name={`${role}_whatsapp`} defaultChecked={n ? n.whatsapp : role === "principal"} libelle="WhatsApp" description={role === "principal" ? "Reçoit les commandes." : "Bouton WhatsApp en pied de page."} />
        <Interrupteur name={`${role}_appel`} defaultChecked={n ? n.appel : true} libelle="Appel" description="Proposé sur « Appeler »." />
      </div>
    </fieldset>
  );
}

async function Contenu() {
  await connection();
  const [c, slides] = await Promise.all([lireContenu(), listerSlidesAdmin()]);
  const principal = c.telephones.find((t) => t.role === "principal");
  const secondaire = c.telephones.find((t) => t.role === "secondaire");
  return (
    <>
      <Carte titre="Bannière de l’accueil (carrousel)" icone={<IcImage />} description="Jusqu’à 10 photos qui défilent en haut de l’accueil. Ajoutez vos photos, puis réglez les textes si vous voulez.">
        {slides ? (
          <GestionSlides slides={slides} />
        ) : (
          <p className="rounded-seddya bg-cuivre-doux p-3 text-sm font-medium text-cuivre">
            Pour gérer plusieurs slides, appliquez d’abord la mise à jour supabase/maj-0006.sql dans Supabase (SQL Editor, puis Run).
          </p>
        )}
        {!slides && (
          <Formulaire action={enregistrerContenu} className="mt-4 flex flex-col gap-4">
            <input type="hidden" name="cle" value="banniere" />
            <DeposerImage libelle="Image de la bannière" name="fichier" apercuActuel={c.banniere.imageUrl} aide="Laissez vide pour garder l’image actuelle. JPEG, PNG ou WebP · 5 Mo max." />
            <Champ libelle="Titre" icone={<IcTexte />} name="titre" defaultValue={c.banniere.titre} maxLength={160} compteur />
            <Champ libelle="Sous-titre" icone={<IcTexte />} name="texte" defaultValue={c.banniere.texte} maxLength={300} compteur />
            <BoutonEnvoi icone={<IcValider />} className="self-start">Enregistrer la bannière</BoutonEnvoi>
          </Formulaire>
        )}
      </Carte>

      <Carte titre="Numéros de téléphone" icone={<IcTelephone />} description="Affichés dans le panier et le pied de page de la boutique.">
        <Formulaire action={enregistrerContenu} className="flex flex-col gap-4">
          <input type="hidden" name="cle" value="telephones" />
          <BlocNumero role="principal" n={principal} titre="Numéro WhatsApp principal" aide="Reçoit les commandes « Commander sur WhatsApp »." />
          <BlocNumero role="secondaire" n={secondaire} titre="Deuxième numéro" aide="Facultatif : laissez vide pour ne pas l’afficher." />
          <BoutonEnvoi icone={<IcValider />} className="self-start">Enregistrer les numéros</BoutonEnvoi>
        </Formulaire>
      </Carte>

      <Carte titre="Logo" icone={<IcMagasin />} description="Affiché en haut à gauche de la boutique.">
        <ImportLogo url={c.logo.url} alt={c.logo.alt} />
      </Carte>

      <Carte titre="Réseaux sociaux" icone={<IcLien />} description="Logos affichés dans le pied de page de la boutique.">
        <FormulaireReseaux reseaux={c.reseaux} />
      </Carte>

      <Carte titre="E-mail de la boutique" icone={<IcEmail />}>
        <FormulaireEmail email={c.email} />
      </Carte>

      <Carte titre="Pixel Meta" icone={<IcCible />} description="Mesure les visites et commandes venues des pubs Facebook / Instagram.">
        <Formulaire action={enregistrerContenu} className="flex flex-col gap-4">
          <input type="hidden" name="cle" value="meta" />
          <Champ
            libelle="ID Pixel Meta"
            icone={<IcCible />}
            name="pixel_id"
            inputMode="numeric"
            pattern="[0-9]{5,20}"
            maxLength={20}
            defaultValue={c.meta.pixelId}
            placeholder="123456789012345"
            messageErreur="Uniquement des chiffres (15 ou 16 en général)."
            aide="Dans Meta Events Manager > Sources de données. Laissez vide pour désactiver le Pixel."
          />
          <BoutonEnvoi icone={<IcValider />} className="self-start">Enregistrer le Pixel</BoutonEnvoi>
        </Formulaire>
      </Carte>

      <Carte titre="Textes des pages" icone={<IcContenu />}>
        <Formulaire action={enregistrerContenu} className="flex flex-col gap-4">
          <input type="hidden" name="cle" value="textes" />
          <Champ libelle="Titre de la section produits (accueil)" icone={<IcTexte />} name="populaires" defaultValue={c.textes.populaires} maxLength={80} />
          <Champ libelle="Panier vide" icone={<IcTexte />} name="panier_vide" defaultValue={c.textes.panierVide} maxLength={200} compteur />
          <Zone libelle="Note de livraison (panier)" name="livraison" rows={2} defaultValue={c.textes.livraison} maxLength={300} />
          <Zone libelle="Message après une commande sans WhatsApp" name="confirmation" rows={2} defaultValue={c.textes.confirmation} maxLength={300} />
          <BoutonEnvoi icone={<IcValider />} className="self-start">Enregistrer les textes</BoutonEnvoi>
        </Formulaire>
      </Carte>

      <Carte titre="Pied de page" icone={<IcTexte />}>
        <Formulaire action={enregistrerContenu} className="flex flex-col gap-4">
          <input type="hidden" name="cle" value="footer" />
          <Zone libelle="Texte" name="texte" rows={2} defaultValue={c.footer.texte} maxLength={500} />
          <BoutonEnvoi icone={<IcValider />} className="self-start">Enregistrer</BoutonEnvoi>
        </Formulaire>
      </Carte>

      <Carte titre="Mentions légales" icone={<IcTexte />}>
        <Formulaire action={enregistrerContenu} className="flex flex-col gap-4">
          <input type="hidden" name="cle" value="mentions_legales" />
          <Zone libelle="Texte complet" name="texte" rows={10} defaultValue={c.mentionsLegales.texte} maxLength={20000} />
          <BoutonEnvoi icone={<IcValider />} className="self-start">Enregistrer</BoutonEnvoi>
        </Formulaire>
      </Carte>
    </>
  );
}

export default function PageContenu() {
  return (
    <PageAdmin titre="Contenu du site" sousTitre="Chaque enregistrement met la boutique à jour immédiatement.">
      <Suspense fallback={<Chargement />}>
        <Contenu />
      </Suspense>
    </PageAdmin>
  );
}
