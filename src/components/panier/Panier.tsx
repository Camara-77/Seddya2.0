"use client";

import { useState, useTransition, type FormEvent } from "react";
import Link from "next/link";
import { Photo } from "@/components/Photo";
import { IconeTelephone } from "@/components/Icones";
import { passerCommande, type ResultatCommande } from "@/lib/commande/actions";
import { chiffres } from "@/lib/commande/whatsapp";
import { changerQuantite, totalPanier, usePanier, viderPanier, type LignePanier } from "@/lib/client/panier";
import { formaterPrix } from "@/lib/format";
import { QUANTITE_MAX } from "@/lib/commande/validation";
import { lireUtm, suivre } from "@/lib/client/meta";
import type { TextesPages } from "@/lib/donnees/types";

type Confirmation = Extract<ResultatCommande, { ok: true }>;

export function Panier({ numeroTelephone, textes }: { numeroTelephone: string; textes: TextesPages }) {
  const lignes = usePanier();
  const [enCours, demarrer] = useTransition();
  const [erreur, setErreur] = useState<string | null>(null);
  const [formulaire, setFormulaire] = useState(false);
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);

  const total = totalPanier(lignes);
  const articles = lignes.map((l) => ({ variantId: l.variantId, quantite: l.quantite }));
  const tel = chiffres(numeroTelephone);
  const evenement = () => ({
    content_ids: lignes.map((l) => l.produitSlug),
    content_type: "product",
    num_items: lignes.reduce((s, l) => s + l.quantite, 0),
    value: total,
    currency: "XOF",
  });

  function commanderWhatsApp() {
    setErreur(null);
    suivre("InitiateCheckout", evenement());
    demarrer(async () => {
      const r = await passerCommande({ source: "whatsapp", articles, utm: lireUtm() });
      if (!r.ok) return setErreur(r.erreur);
      suivre("Contact", evenement());
      viderPanier();
      setConfirmation(r);
      if (r.lienWhatsApp) window.location.href = r.lienWhatsApp;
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
      });
      if (!r.ok) return setErreur(r.erreur);
      suivre("Lead", evenement());
      viderPanier();
      setConfirmation(r);
    });
  }

  if (confirmation) {
    return (
      <section className="flex flex-col items-start gap-4 py-8" aria-live="polite">
        <h2 className="text-xl font-semibold">Commande reçue</h2>
        <p>
          Référence <strong>{confirmation.reference}</strong> — total {formaterPrix(confirmation.totalFcfa)}.
        </p>
        {confirmation.lienWhatsApp ? (
          <>
            <p className="text-encre-douce">Terminez votre commande et le paiement dans WhatsApp.</p>
            <a href={confirmation.lienWhatsApp} className="flex items-center rounded-full bg-cuivre px-6 font-semibold text-sur-cuivre">
              Ouvrir WhatsApp
            </a>
          </>
        ) : (
          <p className="text-encre-douce">{textes.confirmation}</p>
        )}
        <Link href="/catalogue" className="flex items-center font-medium text-cuivre">Continuer mes achats</Link>
      </section>
    );
  }

  if (lignes.length === 0) {
    return (
      <div className="flex flex-col items-start gap-4 py-8">
        <p className="text-encre-douce">{textes.panierVide}</p>
        <Link href="/catalogue" className="flex items-center rounded-full bg-cuivre px-6 font-semibold text-sur-cuivre">
          Voir le catalogue
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <ul className="flex flex-col divide-y divide-bordure">
        {lignes.map((l) => (
          <LigneArticle key={l.variantId} ligne={l} />
        ))}
      </ul>

      <dl className="flex flex-col gap-2 rounded-seddya bg-surface p-4">
        <div className="flex justify-between">
          <dt className="text-encre-douce">Sous-total</dt>
          <dd>{formaterPrix(total)}</dd>
        </div>
        <div className="flex justify-between text-lg font-semibold">
          <dt>Total</dt>
          <dd className="text-cuivre">{formaterPrix(total)}</dd>
        </div>
        <p className="text-sm text-encre-douce">{textes.livraison}</p>
      </dl>

      {erreur && <p role="alert" className="font-medium text-cuivre">{erreur}</p>}

      <div className="flex flex-col gap-3">
        <button
          type="button"
          onClick={commanderWhatsApp}
          disabled={enCours}
          className="min-h-14 rounded-full bg-cuivre px-6 text-lg font-semibold text-sur-cuivre hover:bg-cuivre-fonce disabled:opacity-60"
        >
          {enCours && !formulaire ? "Envoi…" : "Commander sur WhatsApp"}
        </button>
        <div className="flex gap-3">
          {tel && (
            <a href={`tel:+${tel}`} onClick={() => suivre("Contact", evenement())} className="flex flex-1 items-center justify-center gap-2 rounded-full border border-bordure bg-surface px-4 font-medium">
              <IconeTelephone className="size-5" />
              Appeler
            </a>
          )}
          <button
            type="button"
            onClick={() => setFormulaire((v) => !v)}
            aria-expanded={formulaire}
            className="flex-1 rounded-full border border-bordure bg-surface px-4 font-medium"
          >
            Sans WhatsApp
          </button>
        </div>
      </div>

      {formulaire && (
        <form onSubmit={envoyerFormulaire} className="relative flex flex-col gap-4 rounded-seddya bg-surface p-4">
          <Champ nom="nom" libelle="Nom" autoComplete="name" requis min={2} max={80} />
          <Champ nom="telephone" libelle="Téléphone (ex. 77 123 45 67)" type="tel" autoComplete="tel" requis min={9} max={20} />
          <Champ nom="adresse" libelle="Adresse de livraison" autoComplete="street-address" requis min={5} max={300} />
          {/* Champ piège : invisible pour les personnes, rempli par les robots. */}
          <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
            <label>
              Site web
              <input name="site_web" type="text" tabIndex={-1} autoComplete="off" />
            </label>
          </div>
          <button type="submit" disabled={enCours} className="rounded-full bg-encre px-6 font-semibold text-sur-cuivre disabled:opacity-60">
            {enCours ? "Envoi…" : "Envoyer ma commande"}
          </button>
        </form>
      )}
    </div>
  );
}

function LigneArticle({ ligne }: { ligne: LignePanier }) {
  return (
    <li className="flex gap-3 py-4">
      <Link href={`/produit/${ligne.produitSlug}`} className="relative size-20 shrink-0 overflow-hidden rounded-seddya bg-fond-doux">
        {ligne.image && <Photo src={ligne.image} alt="" fill sizes="80px" className="object-cover" />}
      </Link>
      <div className="flex flex-1 flex-col gap-1">
        <p className="font-medium leading-snug">{ligne.nom}</p>
        {ligne.libelle && <p className="text-sm text-encre-douce">{ligne.libelle}</p>}
        <div className="mt-auto flex items-center justify-between">
          <div className="flex items-center rounded-full border border-bordure bg-surface">
            <button type="button" onClick={() => changerQuantite(ligne.variantId, ligne.quantite - 1)} aria-label={`Retirer un ${ligne.nom}`} className="text-lg">
              −
            </button>
            <span className="min-w-6 text-center font-medium" aria-live="polite">{ligne.quantite}</span>
            <button type="button" onClick={() => changerQuantite(ligne.variantId, ligne.quantite + 1)} aria-label={`Ajouter un ${ligne.nom}`} disabled={ligne.quantite >= QUANTITE_MAX} className="text-lg disabled:opacity-40">
              +
            </button>
          </div>
          <p className="font-semibold">{formaterPrix(ligne.prixFcfa * ligne.quantite)}</p>
        </div>
      </div>
    </li>
  );
}

function Champ(props: { nom: string; libelle: string; type?: string; autoComplete?: string; requis?: boolean; min?: number; max?: number }) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-sm font-medium">{props.libelle}</span>
      <input
        name={props.nom}
        type={props.type ?? "text"}
        autoComplete={props.autoComplete}
        required={props.requis}
        minLength={props.min}
        maxLength={props.max}
        className="rounded-seddya border border-bordure bg-fond px-3"
      />
    </label>
  );
}
