"use client";

import { useEffect, useLayoutEffect, useState, useTransition, type FormEvent } from "react";
import Link from "next/link";
import { Photo } from "@/components/Photo";
import { passerCommande, verifierPanier, type ResultatCommande } from "@/lib/commande/actions";
import { achatDirect, nombreArticles, panier, totalPanier, usePanier, type LignePanier, type ListeArticles } from "@/lib/client/panier";
import { preparerWhatsApp } from "@/lib/client/whatsapp";
import { QUANTITE_MAX } from "@/lib/commande/validation";
import { lireUtm, suivre } from "@/lib/client/meta";
import type { NumeroContact, TextesPages } from "@/lib/donnees/types";
import { formaterPrix, formaterTelephone, telephoneInternational } from "@/lib/format";
import { Champ, Spinner, Zone } from "@/components/formulaire/Champs";
import { IcCoche, IcEnvoi as IcEnvoiMessage, IcFleche, IcLocalisation, IcMessage, IcMoins, IcPanier, IcPersonne, IcPlus, IcSupprimer, IcTelephone } from "@/components/Pictos";

type Confirmation = Extract<ResultatCommande, { ok: true }>;

type Props = { telephones: NumeroContact[]; textes: TextesPages };

export const Panier = (props: Props) => <Commande {...props} liste={panier} />;

// « Commander » depuis une fiche : même écran pour un seul article, sans toucher au panier.
export const AchatDirect = (props: Props) => <Commande {...props} liste={achatDirect} />;

function Commande({ telephones, textes, liste }: Props & { liste: ListeArticles }) {
  const lignes = liste.useLignes();
  const dansPanier = nombreArticles(usePanier());
  const direct = liste === achatDirect;
  const [enCours, demarrer] = useTransition();
  const [erreur, setErreur] = useState<string | null>(null);
  const [formulaire, setFormulaire] = useState(false);
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);

  const [avis, setAvis] = useState<string | null>(null);
  const cleIds = lignes.map((l) => l.variantId).join(",");

  // Next garde l'état des pages quittées : sans cette remise à zéro, l'ancienne confirmation
  // resterait affichée à la place du panier au retour.
  useLayoutEffect(
    () => () => {
      setConfirmation(null);
      setErreur(null);
      setAvis(null);
      setFormulaire(false);
    },
    [],
  );

  // À l'ouverture du panier (et quand son contenu change) : on relit les articles dans la boutique.
  useEffect(() => {
    if (!cleIds) return;
    const ids = cleIds.split(",");
    let actif = true;
    verifierPanier(ids)
      .then((verifies) => {
        if (!actif) return;
        const retires = liste.synchroniser(verifies, ids);
        if (retires > 0) setAvis(retires > 1 ? `${retires} articles ne sont plus disponibles : ils ont été retirés de votre panier.` : "Un article n’est plus disponible : il a été retiré de votre panier.");
      })
      .catch(() => {});
    return () => {
      actif = false;
    };
  }, [cleIds, liste]);

  // Échec : message clair, et les articles indisponibles sont retirés pour pouvoir recommander tout de suite.
  const echec = (r: Extract<ResultatCommande, { ok: false }>) => {
    if (r.indisponibles?.length) liste.retirer(r.indisponibles);
    setErreur(r.erreur);
  };

  const total = totalPanier(lignes);
  // Erreur du serveur rattachée au bon champ (ex. « Téléphone invalide »).
  const erreurChamp = (debut: string) => (formulaire && erreur?.startsWith(debut) ? erreur : null);
  const articles = lignes.map((l) => ({ variantId: l.variantId, quantite: l.quantite }));
  const evenement = () => ({
    content_ids: lignes.map((l) => l.produitSlug),
    content_type: "product",
    num_items: lignes.reduce((s, l) => s + l.quantite, 0),
    value: total,
    currency: "XOF",
  });

  // Le panier n'est vidé qu'après une commande réussie, et seulement si elle vient du panier.
  function reussite(r: Confirmation) {
    liste.vider();
    setFormulaire(false);
    setConfirmation(r);
    window.scrollTo({ top: 0 });
  }

  function commanderWhatsApp() {
    setErreur(null);
    const whatsapp = preparerWhatsApp();
    suivre("InitiateCheckout", evenement());
    demarrer(async () => {
      const r = await passerCommande({ source: "whatsapp", articles, utm: lireUtm() }).catch(() => null);
      if (!r?.ok || !r.lienWhatsApp) whatsapp.annuler();
      if (!r) return setErreur("Connexion impossible : vérifiez votre réseau puis réessayez, ou appelez-nous.");
      if (!r.ok) return echec(r);
      suivre("Contact", evenement());
      if (r.lienWhatsApp) whatsapp.ouvrir(r.lienWhatsApp);
      reussite(r);
    });
  }

  function envoyerFormulaire(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErreur(null);
    const data = new FormData(event.currentTarget);
    demarrer(async () => {
      const r = await passerCommande({
        source: "formulaire",
        articles,
        nom: String(data.get("nom") ?? ""),
        telephone: String(data.get("telephone") ?? ""),
        adresse: String(data.get("adresse") ?? ""),
        piege: String(data.get("site_web") ?? ""),
        utm: lireUtm(),
      }).catch(() => null);
      if (!r) return setErreur("Connexion impossible : vérifiez votre réseau puis réessayez, ou appelez-nous.");
      if (!r.ok) return echec(r);
      suivre("Lead", evenement());
      reussite(r);
    });
  }

  const voirPanier = direct && dansPanier > 0 && (
    <Link href="/panier" className="anime flex min-h-12 items-center justify-center gap-2 rounded-full border border-bordure px-6 font-semibold hover:text-cuivre">
      <IcPanier className="size-5" />
      Voir mon panier ({dansPanier})
    </Link>
  );

  // Dès qu'un nouvel article arrive, la liste reprend la place de la confirmation.
  if (confirmation && lignes.length === 0) {
    return (
      <section className="neo-leger flex flex-col items-start gap-4 rounded-[22px] p-6" aria-live="polite">
        <span className="flex size-12 items-center justify-center rounded-full bg-vert-doux text-vert"><IcCoche className="size-6" /></span>
        <h2 className="text-xl font-semibold">Votre commande est envoyée</h2>
        <p>
          Référence <strong>{confirmation.reference}</strong> — total {formaterPrix(confirmation.totalFcfa)}.
        </p>
        <p className="text-encre-douce">
          {confirmation.lienWhatsApp ? "Dans WhatsApp, envoyez le message déjà prêt pour convenir de la livraison et du paiement. Si WhatsApp ne s’est pas ouvert, utilisez le bouton ci-dessous." : textes.confirmation}
        </p>
        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap">
          <Link href="/catalogue" className="anime flex min-h-12 items-center justify-center gap-2 rounded-full bg-cuivre px-6 font-semibold text-sur-cuivre hover:bg-cuivre-fonce">
            Continuer mes achats <IcFleche className="size-5" />
          </Link>
          {confirmation.lienWhatsApp && (
            <a href={confirmation.lienWhatsApp} target="_blank" rel="noopener noreferrer" className="anime flex min-h-12 items-center justify-center gap-2 rounded-full border border-bordure px-6 font-semibold hover:text-cuivre">
              <IcMessage className="size-5" />
              Ouvrir WhatsApp
            </a>
          )}
          {voirPanier}
        </div>
      </section>
    );
  }

  if (lignes.length === 0) {
    return (
      <div className="neo-leger flex flex-col items-start gap-4 rounded-[22px] p-6">
        <span className="neo-creux flex size-14 items-center justify-center rounded-full text-cuivre"><IcPanier className="size-6" /></span>
        <p className="font-medium">{direct ? "Aucun article choisi." : textes.panierVide}</p>
        <Link href="/catalogue" className="anime group flex items-center gap-2 rounded-full bg-cuivre px-6 font-semibold text-sur-cuivre hover:bg-cuivre-fonce">
          Voir le catalogue <IcFleche className="anime size-5 group-hover:translate-x-0.5" />
        </Link>
        {voirPanier}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 md:grid md:grid-cols-[1fr_380px] md:items-start md:gap-8">
      <ul className="flex flex-col gap-3" aria-label={direct ? "Article à commander" : "Articles du panier"}>
        {lignes.map((l) => (
          <LigneArticle key={l.variantId} ligne={l} changerQuantite={liste.changerQuantite} />
        ))}
      </ul>

      <div className="flex flex-col gap-5 md:sticky md:top-24">
      <dl className="neo-leger flex flex-col gap-2 rounded-[22px] p-5">
        <div className="flex justify-between text-sm text-encre-douce">
          <dt>Articles</dt>
          <dd>{lignes.reduce((s, l) => s + l.quantite, 0)}</dd>
        </div>
        <div className="flex items-baseline justify-between text-lg font-semibold">
          <dt>Total</dt>
          <dd className="text-2xl text-cuivre">{formaterPrix(total)}</dd>
        </div>
        <p className="text-sm text-encre-douce">{textes.livraison}</p>
      </dl>

      {avis && !erreur && <p role="status" className="rounded-2xl bg-fond-doux px-4 py-3 text-sm font-medium">{avis}</p>}
      {erreur && <p role="alert" className="rounded-2xl bg-fond-doux px-4 py-3 font-medium text-cuivre">{erreur}</p>}

      <div className="flex flex-col gap-3">
        <button
          type="button"
          onClick={commanderWhatsApp}
          disabled={enCours}
          className="anime flex min-h-14 items-center justify-center gap-2 rounded-full bg-cuivre px-6 text-lg font-semibold text-sur-cuivre hover:bg-cuivre-fonce active:scale-[0.98] disabled:opacity-60"
        >
          {enCours && !formulaire ? <Spinner /> : <IcMessage className="size-5" />}
          {enCours && !formulaire ? "Envoi…" : "Commander sur WhatsApp"}
        </button>
        <div className="flex flex-wrap gap-3">
          {telephones.map((t) => (
            <a
              key={t.role}
              href={`tel:+${telephoneInternational(t.numero)}`}
              onClick={() => suivre("Contact", evenement())}
              aria-label={`Appeler ${t.libelle || ""} ${formaterTelephone(t.numero)}`}
              className="neo-leger anime flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full px-4 font-medium hover:text-cuivre"
            >
              <IcTelephone className="size-5" />
              {telephones.length > 1 ? t.libelle || formaterTelephone(t.numero) : "Appeler"}
            </a>
          ))}
          <button
            type="button"
            onClick={() => setFormulaire((v) => !v)}
            aria-expanded={formulaire}
            className="neo-leger anime flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full px-4 font-medium hover:text-cuivre"
          >
            <IcPersonne className="size-5" />
            Sans WhatsApp
          </button>
        </div>
        {voirPanier}
      </div>

      {formulaire && (
        <form onSubmit={envoyerFormulaire} className="relative flex flex-col gap-4 rounded-[22px] border border-bordure bg-surface p-5">
          <h2 className="text-lg font-semibold">Vos coordonnées</h2>
          <Champ
            libelle="Nom complet"
            icone={<IcPersonne />}
            name="nom"
            autoComplete="name"
            required
            minLength={2}
            maxLength={80}
            placeholder="Awa Diop"
            messageErreur="Indiquez votre nom (2 caractères minimum)."
            erreur={erreurChamp("Nom")}
          />
          <Champ
            libelle="Téléphone"
            icone={<IcTelephone />}
            prefixe="+221"
            name="telephone"
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            required
            maxLength={20}
            pattern="\s*(\+?221)?[\s.]*(7[05678]|3[03])([\s.]*\d){7}\s*"
            placeholder="77 123 45 67"
            messageErreur="Numéro sénégalais à 9 chiffres (ex. 77 123 45 67)."
            aide="Nous vous appelons pour confirmer la livraison."
            erreur={erreurChamp("Téléphone")}
          />
          <Zone
            libelle="Adresse de livraison"
            icone={<IcLocalisation />}
            name="adresse"
            autoComplete="street-address"
            required
            rows={2}
            minLength={5}
            maxLength={300}
            placeholder="Quartier, rue, point de repère"
            messageErreur="Indiquez votre adresse (5 caractères minimum)."
            erreur={erreurChamp("Adresse")}
          />
          {/* Champ piège : invisible pour les personnes, rempli par les robots. */}
          <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
            <label>
              Site web
              <input name="site_web" type="text" tabIndex={-1} autoComplete="off" />
            </label>
          </div>
          <button type="submit" disabled={enCours} aria-busy={enCours} className="inline-flex items-center justify-center gap-2 rounded-full bg-encre px-6 font-semibold text-sur-cuivre disabled:opacity-70">
            {enCours ? <Spinner /> : <IcEnvoiMessage className="size-4" />}
            {enCours ? "Envoi…" : "Envoyer ma commande"}
          </button>
        </form>
      )}
      </div>
    </div>
  );
}

function LigneArticle({ ligne, changerQuantite }: { ligne: LignePanier; changerQuantite: ListeArticles["changerQuantite"] }) {
  const dernier = ligne.quantite <= 1;
  return (
    <li className="neo-leger flex gap-3 rounded-[22px] p-2.5">
      <Link href={`/produit/${ligne.produitSlug}`} className="relative size-24 shrink-0 overflow-hidden rounded-2xl bg-fond-doux">
        {ligne.image && <Photo src={ligne.image} alt="" fill sizes="96px" className="object-cover" />}
        <span className="sr-only">Voir {ligne.nom}</span>
      </Link>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5 py-1 pr-1">
        <p className="font-medium leading-snug">{ligne.nom}</p>
        {ligne.libelle && <p className="text-sm text-encre-douce">{ligne.libelle}</p>}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="neo-creux flex items-center rounded-full p-0.5">
            <button
              type="button"
              onClick={() => changerQuantite(ligne.variantId, ligne.quantite - 1)}
              aria-label={dernier ? `Retirer ${ligne.nom}` : `Enlever un ${ligne.nom}`}
              className="anime flex items-center justify-center rounded-full hover:bg-surface hover:text-cuivre"
            >
              {dernier ? <IcSupprimer className="size-[18px]" /> : <IcMoins className="size-[18px]" />}
            </button>
            <span className="min-w-7 text-center font-semibold" aria-live="polite">{ligne.quantite}</span>
            <button
              type="button"
              onClick={() => changerQuantite(ligne.variantId, ligne.quantite + 1)}
              aria-label={`Ajouter un ${ligne.nom}`}
              disabled={ligne.quantite >= QUANTITE_MAX}
              className="anime flex items-center justify-center rounded-full hover:bg-surface hover:text-cuivre disabled:opacity-40"
            >
              <IcPlus className="size-[18px]" />
            </button>
          </div>
          <p className="font-semibold">{formaterPrix(ligne.prixFcfa * ligne.quantite)}</p>
        </div>
      </div>
    </li>
  );
}
