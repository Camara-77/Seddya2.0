import { Suspense } from "react";
import { connection } from "next/server";
import { BoutonEnvoi, Formulaire } from "@/components/admin/Formulaire";
import { Champ, Chargement, DeposerImage, Interrupteur, PageAdmin, SectionRepliable, Zone } from "@/components/admin/Champs";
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

async function Contenu({ recherche }: { recherche: Promise<Record<string, string | string[] | undefined>> }) {
  await connection();
  const { ouvrir } = await recherche;
  const ouverte = (cle: string) => ouvrir === cle;
  const [c, slides] = await Promise.all([lireContenu(), listerSlidesAdmin()]);
  const principal = c.telephones.find((t) => t.role === "principal");
  const secondaire = c.telephones.find((t) => t.role === "secondaire");
  const nbSlides = slides?.filter((x) => x.actif).length ?? 0;
  return (
    <>
      <SectionRepliable
        titre="Carrousel de l’accueil"
        icone={<IcImage />}
        description="Les grandes photos qui défilent en haut de la boutique (10 maximum)."
        ouvert={!ouvrir || ouverte("carrousel")}
        etat={{ fait: nbSlides >= 2, libelle: `${nbSlides} photo${nbSlides > 1 ? "s" : ""}` }}
      >
        {slides ? (
          <GestionSlides slides={slides} />
        ) : (
          <>
            <p className="rounded-seddya bg-cuivre-doux p-3 text-sm font-medium text-cuivre">
              Le carrousel n’est pas encore activé : il faut appliquer une mise à jour de la base (demandez-la à votre assistant). En attendant, vous pouvez changer la bannière unique ci-dessous.
            </p>
            <Formulaire action={enregistrerContenu} className="flex flex-col gap-4">
              <input type="hidden" name="cle" value="banniere" />
              <DeposerImage libelle="Image de la bannière" name="fichier" apercuActuel={c.banniere.imageUrl} aide="Laissez vide pour garder l’image actuelle. JPEG, PNG ou WebP · 5 Mo max." />
              <Champ libelle="Titre" icone={<IcTexte />} name="titre" defaultValue={c.banniere.titre} maxLength={160} compteur />
              <Champ libelle="Sous-titre" icone={<IcTexte />} name="texte" defaultValue={c.banniere.texte} maxLength={300} compteur />
              <BoutonEnvoi icone={<IcValider />} className="self-start">Enregistrer la bannière</BoutonEnvoi>
            </Formulaire>
          </>
        )}
      </SectionRepliable>

      <SectionRepliable titre="Logo" ouvert={ouverte("logo")} icone={<IcMagasin />} description="Affiché en haut à gauche de la boutique." etat={{ fait: Boolean(c.logo.url), libelle: c.logo.url ? "Ajouté" : "Logo par défaut" }}>
        <ImportLogo url={c.logo.url} alt={c.logo.alt} />
      </SectionRepliable>

      <SectionRepliable titre="Numéros de téléphone" ouvert={ouverte("numeros")} icone={<IcTelephone />} description="Pour recevoir les commandes WhatsApp et les appels des clients." etat={{ fait: Boolean(principal), libelle: principal ? "Réglé" : "À régler" }}>
        <Formulaire action={enregistrerContenu} className="flex flex-col gap-4">
          <input type="hidden" name="cle" value="telephones" />
          <BlocNumero role="principal" n={principal} titre="Numéro WhatsApp principal" aide="Reçoit les commandes « Commander sur WhatsApp »." />
          <BlocNumero role="secondaire" n={secondaire} titre="Deuxième numéro" aide="Facultatif : laissez vide pour ne pas l’afficher." />
          <BoutonEnvoi icone={<IcValider />} className="self-start">Enregistrer les numéros</BoutonEnvoi>
        </Formulaire>
      </SectionRepliable>

      <SectionRepliable titre="E-mail de la boutique" ouvert={ouverte("email")} icone={<IcEmail />} description="Affiché en bas de la boutique pour que les clients vous écrivent." etat={{ fait: Boolean(c.email), libelle: c.email ? "Réglé" : "Facultatif" }}>
        <FormulaireEmail email={c.email} />
      </SectionRepliable>

      <SectionRepliable titre="Réseaux sociaux" ouvert={ouverte("reseaux")} icone={<IcLien />} description="Les logos Facebook, Instagram, TikTok… en bas de la boutique." etat={{ fait: c.reseaux.length > 0, libelle: c.reseaux.length ? `${c.reseaux.length} réseau${c.reseaux.length > 1 ? "x" : ""}` : "Aucun" }}>
        <FormulaireReseaux reseaux={c.reseaux} />
      </SectionRepliable>

      <SectionRepliable titre="Textes du site" icone={<IcContenu />} description="Petites phrases affichées sur l’accueil et dans le panier.">
        <Formulaire action={enregistrerContenu} className="flex flex-col gap-4">
          <input type="hidden" name="cle" value="textes" />
          <Champ libelle="Titre de la liste de produits (accueil)" icone={<IcTexte />} name="populaires" defaultValue={c.textes.populaires} maxLength={80} placeholder="Populaires" />
          <Champ libelle="Message quand le panier est vide" icone={<IcTexte />} name="panier_vide" defaultValue={c.textes.panierVide} maxLength={200} compteur />
          <Zone libelle="Information sur la livraison (dans le panier)" name="livraison" rows={2} defaultValue={c.textes.livraison} maxLength={300} />
          <Zone libelle="Message affiché après une commande en ligne" name="confirmation" rows={2} defaultValue={c.textes.confirmation} maxLength={300} aide="Vu par le client qui commande sans passer par WhatsApp." />
          <BoutonEnvoi icone={<IcValider />} className="self-start">Enregistrer les textes</BoutonEnvoi>
        </Formulaire>
      </SectionRepliable>

      <SectionRepliable titre="Pied de page" icone={<IcTexte />} description="La courte présentation affichée tout en bas de la boutique.">
        <Formulaire action={enregistrerContenu} className="flex flex-col gap-4">
          <input type="hidden" name="cle" value="footer" />
          <Zone libelle="Texte de présentation" name="texte" rows={2} defaultValue={c.footer.texte} maxLength={500} />
          <BoutonEnvoi icone={<IcValider />} className="self-start">Enregistrer le pied de page</BoutonEnvoi>
        </Formulaire>
      </SectionRepliable>

      <SectionRepliable titre="Mentions légales" icone={<IcTexte />} description="La page d’informations légales de la boutique (nom, adresse, contact…).">
        <Formulaire action={enregistrerContenu} className="flex flex-col gap-4">
          <input type="hidden" name="cle" value="mentions_legales" />
          <Zone libelle="Texte complet" name="texte" rows={10} defaultValue={c.mentionsLegales.texte} maxLength={20000} />
          <BoutonEnvoi icone={<IcValider />} className="self-start">Enregistrer les mentions légales</BoutonEnvoi>
        </Formulaire>
      </SectionRepliable>

      <SectionRepliable titre="Suivi des publicités Facebook / Instagram" icone={<IcCible />} description="Facultatif : pour mesurer les ventes venues de vos pubs (Pixel Meta)." etat={{ fait: Boolean(c.meta.pixelId), libelle: c.meta.pixelId ? "Activé" : "Facultatif" }}>
        <Formulaire action={enregistrerContenu} className="flex flex-col gap-4">
          <input type="hidden" name="cle" value="meta" />
          <Champ
            libelle="Numéro du Pixel Meta"
            icone={<IcCible />}
            name="pixel_id"
            inputMode="numeric"
            pattern="[0-9]{5,20}"
            maxLength={20}
            defaultValue={c.meta.pixelId}
            placeholder="123456789012345"
            messageErreur="Uniquement des chiffres (15 ou 16 en général)."
            aide="Le Pixel est un petit outil de Facebook qui compte les visites venues de vos pubs. Son numéro se trouve dans Meta Events Manager. Laissez vide si vous ne faites pas de pub."
          />
          <BoutonEnvoi icone={<IcValider />} className="self-start">Enregistrer le Pixel</BoutonEnvoi>
        </Formulaire>
      </SectionRepliable>
    </>
  );
}

export default function PageContenu({ searchParams }: PageProps<"/admin/contenu">) {
  return (
    <PageAdmin titre="Contenu du site" sousTitre="Cliquez sur une rubrique pour l’ouvrir. Chaque « Enregistrer » met la boutique à jour tout de suite.">
      <Suspense fallback={<Chargement />}>
        <Contenu recherche={searchParams} />
      </Suspense>
    </PageAdmin>
  );
}
