"use client";

import { useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Champ, Interrupteur, Retour, Selection, Spinner, Zone } from "@/components/formulaire/Champs";
import { IcCouleur, IcDossier, IcFleche, IcImage, IcInfo, IcPlus, IcPrix, IcProduits, IcStock, IcSupprimer, IcTexte, IcValider } from "./Icones";
import {
  ajouterPhotoProduit,
  enregistrerFiche,
  organiserPhotos,
  publierProduit,
  type VarianteSaisie,
} from "@/lib/admin/actions-produits";
import { PALETTE } from "@/lib/admin/palette";
import type { CategorieAdmin, ProduitAdmin } from "@/lib/admin/lecture";

const FORMATS = ["image/jpeg", "image/png", "image/webp"];
const TAILLE_MAX = 5 * 1024 * 1024;
const PHOTOS_MIN = 3;
const PHOTOS_MAX = 4;
const NOUVELLE = "__nouvelle";
const CLE_RETOUR = "seddya-retour-produit";

type PhotoLocale = { cle: string; id?: string; url: string; fichier?: File };
type VarianteLocale = { cle: string; id?: string; couleur: string; teinte: string | null; prix: string; stock: string };

let compteurCles = 0;
const cle = () => `l${++compteurCles}`;

function Etape({ n, titre, aide, children }: { n: number; titre: string; aide?: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3 rounded-seddya border border-bordure bg-surface p-4 md:p-5" aria-labelledby={`etape-${n}`}>
      <div className="flex items-start gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-cuivre font-semibold text-sur-cuivre" aria-hidden="true">
          {n}
        </span>
        <div className="flex flex-col">
          <h2 id={`etape-${n}`} className="text-lg font-semibold leading-tight">{titre}</h2>
          {aide && (
            <p className="flex items-start gap-1.5 text-sm text-encre-douce">
              <IcInfo className="mt-0.5 size-4 text-cuivre" /> {aide}
            </p>
          )}
        </div>
      </div>
      {children}
    </section>
  );
}

export function FormulaireProduit({
  produit,
  categories,
}: {
  produit?: ProduitAdmin;
  categories: CategorieAdmin[];
}) {
  const router = useRouter();
  const [enCours, demarrer] = useTransition();
  const [progression, setProgression] = useState("");
  const [retour, setRetour] = useState<{ ok: boolean; message: string } | null>(null);
  const [erreurNom, setErreurNom] = useState<string | null>(null);

  const [nom, setNom] = useState(produit?.nom ?? "");
  const [categorie, setCategorie] = useState(produit?.category_id ?? (categories.length ? "" : NOUVELLE));
  const [nouvelleCategorie, setNouvelleCategorie] = useState("");
  const [description, setDescription] = useState(produit?.description ?? "");
  const [visible, setVisible] = useState(produit?.visible ?? false);
  const [misEnAvant, setMisEnAvant] = useState(produit?.mis_en_avant ?? false);
  const [pubMeta, setPubMeta] = useState(produit?.pub_meta ?? false);

  const [photos, setPhotos] = useState<PhotoLocale[]>(() => (produit?.product_images ?? []).map((p) => ({ cle: p.id, id: p.id, url: p.url })));
  const [survol, setSurvol] = useState(false);
  const champPhotos = useRef<HTMLInputElement>(null);

  const [variantes, setVariantes] = useState<VarianteLocale[]>(() => {
    const v = (produit?.variants ?? []).map((x) => ({
      cle: x.id,
      id: x.id,
      couleur: x.couleur ?? "",
      teinte: x.teinte,
      prix: String(x.prix_fcfa),
      stock: String(x.stock),
    }));
    return v.length ? v : [{ cle: cle(), couleur: "", teinte: null, prix: "", stock: "" }];
  });
  const [autre, setAutre] = useState<{ nom: string; teinte: string } | null>(null);
  const avecCouleurs = variantes.some((v) => v.couleur);

  // Libère les aperçus locaux des photos.
  const apercus = useRef(new Set<string>());
  useEffect(() => {
    const brut = sessionStorage.getItem(CLE_RETOUR);
    if (!brut) return;
    sessionStorage.removeItem(CLE_RETOUR);
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- lecture unique au montage
      setRetour(JSON.parse(brut));
    } catch {}
  }, []);
  useEffect(() => {
    const urls = apercus.current;
    return () => urls.forEach((u) => URL.revokeObjectURL(u));
  }, []);

  // ---- Photos ----
  function ajouterPhotos(liste: FileList | null) {
    const fichiers = [...(liste ?? [])];
    if (champPhotos.current) champPhotos.current.value = "";
    if (!fichiers.length) return;
    const refuse = fichiers.find((f) => !FORMATS.includes(f.type) || f.size > TAILLE_MAX);
    if (refuse) return setRetour({ ok: false, message: `« ${refuse.name} » refusée : photo JPEG, PNG ou WebP de 5 Mo maximum.` });
    const places = PHOTOS_MAX - photos.length;
    if (places <= 0) return setRetour({ ok: false, message: `${PHOTOS_MAX} photos maximum : retirez-en une d’abord.` });
    const nouvelles = fichiers.slice(0, places).map((f) => {
      const url = URL.createObjectURL(f);
      apercus.current.add(url);
      return { cle: cle(), url, fichier: f };
    });
    setPhotos((p) => [...p, ...nouvelles]);
    setRetour(fichiers.length > places ? { ok: false, message: `${fichiers.length - places} photo(s) ignorée(s) : ${PHOTOS_MAX} maximum.` } : null);
  }
  const deplacerPhoto = (i: number, vers: number) =>
    setPhotos((p) => {
      const copie = [...p];
      const [x] = copie.splice(i, 1);
      copie.splice(vers, 0, x);
      return copie;
    });
  const retirerPhoto = (i: number) => setPhotos((p) => p.filter((_, n) => n !== i));

  // ---- Couleurs et prix ----
  function choisirCouleur(nomCouleur: string, teinte: string) {
    if (variantes.some((v) => v.couleur.toLowerCase() === nomCouleur.toLowerCase())) return;
    setVariantes((vs) => {
      // Première couleur : la ligne « sans couleur » devient cette couleur (on garde prix et stock).
      if (vs.length === 1 && !vs[0].couleur) return [{ ...vs[0], couleur: nomCouleur, teinte }];
      return [...vs, { cle: cle(), couleur: nomCouleur, teinte, prix: vs[0]?.prix ?? "", stock: "" }];
    });
  }
  const modifierVariante = (i: number, champ: keyof VarianteLocale, valeur: string) =>
    setVariantes((vs) => vs.map((v, n) => (n === i ? { ...v, [champ]: valeur } : v)));
  const retirerVariante = (i: number) =>
    setVariantes((vs) => {
      const reste = vs.filter((_, n) => n !== i);
      return reste.length ? reste : [{ cle: cle(), couleur: "", teinte: null, prix: vs[i]?.prix ?? "", stock: vs[i]?.stock ?? "" }];
    });

  const prixManquant = variantes.some((v) => v.couleur && !v.prix.trim());
  const auMoinsUnPrix = variantes.some((v) => /^\d[\d\s.]*$/.test(v.prix.trim()));
  const manque = PHOTOS_MIN - photos.length;

  // ---- Enregistrement ----
  function enregistrer() {
    setRetour(null);
    if (nom.trim().length < 2) {
      setErreurNom("Indiquez le nom du produit.");
      document.querySelector<HTMLInputElement>('input[name="nom"]')?.focus();
      return;
    }
    setErreurNom(null);
    if (prixManquant) return setRetour({ ok: false, message: "Indiquez le prix de chaque couleur (ou retirez la couleur)." });

    demarrer(async () => {
      setProgression("Enregistrement des informations…");
      const fiche = await enregistrerFiche({
        id: produit?.id,
        nom,
        categorieId: categorie === NOUVELLE ? "" : categorie,
        nouvelleCategorie: categorie === NOUVELLE ? nouvelleCategorie : "",
        description,
        misEnAvant,
        pubMeta,
        variantes: variantes.map<VarianteSaisie>(({ id, couleur, teinte, prix, stock }) => ({ id, couleur, teinte, prix, stock })),
      });
      if (!fiche.ok || !fiche.id) {
        setProgression("");
        if (fiche.champ === "nom") setErreurNom(fiche.message);
        return setRetour({ ok: false, message: fiche.message });
      }
      const id = fiche.id;

      // Photos : retraits d'abord, puis envois un par un, puis ordre final.
      const gardees = photos.filter((p) => p.id).map((p) => p.id!);
      if (produit) {
        const r = await organiserPhotos(id, gardees);
        if (!r?.ok) return finir(id, { ok: false, message: r?.message ?? "Photos non enregistrées." });
      }
      const ids: string[] = [];
      const aEnvoyer = photos.filter((p) => p.fichier).length;
      let envoyees = 0;
      for (const p of photos) {
        if (p.id) {
          ids.push(p.id);
          continue;
        }
        envoyees++;
        setProgression(`Envoi de la photo ${envoyees} / ${aEnvoyer}…`);
        const fd = new FormData();
        fd.set("product_id", id);
        fd.set("fichier", p.fichier!);
        fd.set("alt", nom);
        const r = await ajouterPhotoProduit(fd);
        if (!r.ok || !r.id) return finir(id, { ok: false, message: `Photo ${envoyees} : ${r.message}` });
        ids.push(r.id);
      }
      if (ids.length) {
        const r = await organiserPhotos(id, ids);
        if (!r?.ok) return finir(id, { ok: false, message: r?.message ?? "Ordre des photos non enregistré." });
      }

      setProgression("Publication…");
      if (visible) {
        const r = await publierProduit(id, true);
        if (!r?.ok) {
          await publierProduit(id, false);
          return finir(id, { ok: false, message: `Enregistré en brouillon (masqué). ${r?.message ?? ""}` });
        }
        return finir(id, { ok: true, message: "Produit enregistré et visible sur la boutique." });
      }
      await publierProduit(id, false);
      finir(id, { ok: true, message: "Produit enregistré en brouillon (masqué sur la boutique)." });
    });
  }

  function finir(id: string, message: { ok: boolean; message: string }) {
    setProgression("");
    setRetour(message);
    // Le message est gardé le temps du rechargement (le formulaire repart des données enregistrées).
    sessionStorage.setItem(CLE_RETOUR, JSON.stringify(message));
    setTimeout(() => sessionStorage.removeItem(CLE_RETOUR), 4000);
    if (produit?.id === id) router.refresh();
    else {
      // Création : le formulaire « Nouveau produit » reste en mémoire (navigation Next) ; on le vide avant de partir.
      setNom("");
      setCategorie(categories.length ? "" : NOUVELLE);
      setNouvelleCategorie("");
      setDescription("");
      setPhotos([]);
      setVariantes([{ cle: cle(), couleur: "", teinte: null, prix: "", stock: "" }]);
      setVisible(false);
      setMisEnAvant(false);
      setPubMeta(false);
      setRetour(null);
      router.replace(`/admin/produits/${id}`);
    }
  }

  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        enregistrer();
      }}
    >
      <Etape n={1} titre="Nom du produit" aide="Le nom affiché sur la boutique. Exemple : Thermos inox 1 L.">
        <Champ
          name="nom"
          libelle="Nom"
          icone={<IcProduits />}
          required
          maxLength={120}
          value={nom}
          onChange={(e) => setNom(e.target.value)}
          placeholder="Thermos inox 1 L"
          erreur={erreurNom}
        />
      </Etape>

      <Etape n={2} titre="Catégorie" aide="Le rayon où le produit apparaît (Thermos, Bouteilles, Cuisine…).">
        <Selection libelle="Catégorie" icone={<IcDossier />} value={categorie} onChange={(e) => setCategorie(e.target.value)}>
          <option value="">Sans catégorie</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.nom}</option>
          ))}
          <option value={NOUVELLE}>+ Nouvelle catégorie…</option>
        </Selection>
        {categorie === NOUVELLE && (
          <Champ
            libelle="Nom de la nouvelle catégorie"
            icone={<IcPlus />}
            maxLength={60}
            value={nouvelleCategorie}
            onChange={(e) => setNouvelleCategorie(e.target.value)}
            placeholder="Bouteilles"
            aide="Elle sera créée en même temps que le produit."
          />
        )}
      </Etape>

      <Etape n={3} titre="Photos" aide="3 à 4 photos. La première est la photo principale, affichée dans la boutique.">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-semibold">
            {photos.length} / {PHOTOS_MAX} photos
          </p>
          <p className={`text-sm ${manque > 0 ? "font-medium text-cuivre" : "text-vert"}`}>
            {manque > 0 ? `Encore ${manque} photo${manque > 1 ? "s" : ""} minimum pour publier` : "Assez de photos pour publier"}
          </p>
        </div>
        {photos.length > 0 && (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {photos.map((p, i) => (
              <li key={p.cle} className="flex flex-col gap-2">
                <span className="relative aspect-square overflow-hidden rounded-seddya bg-fond-doux">
                  {/* eslint-disable-next-line @next/next/no-img-element -- aperçu local (blob:) ou photo déjà en ligne */}
                  <img src={p.url} alt={`Photo ${i + 1}`} className="size-full object-cover" />
                  {i === 0 && <span className="verre absolute left-2 top-2 rounded-full px-2 text-xs font-semibold">Principale</span>}
                </span>
                <div className="flex items-center justify-between gap-1">
                  <button type="button" disabled={i === 0} onClick={() => deplacerPhoto(i, i - 1)} aria-label={`Avancer la photo ${i + 1}`} className="flex size-11 items-center justify-center rounded-full text-encre-douce hover:bg-fond-doux disabled:opacity-30">
                    <IcFleche className="size-5 rotate-180" />
                  </button>
                  {i > 0 ? (
                    <button type="button" onClick={() => deplacerPhoto(i, 0)} className="min-h-11 rounded-full px-2 text-sm font-medium text-cuivre hover:bg-cuivre-doux">
                      Principale
                    </button>
                  ) : (
                    <span />
                  )}
                  <button type="button" disabled={i === photos.length - 1} onClick={() => deplacerPhoto(i, i + 1)} aria-label={`Reculer la photo ${i + 1}`} className="flex size-11 items-center justify-center rounded-full text-encre-douce hover:bg-fond-doux disabled:opacity-30">
                    <IcFleche className="size-5" />
                  </button>
                  <button type="button" onClick={() => retirerPhoto(i)} aria-label={`Retirer la photo ${i + 1}`} className="flex size-11 items-center justify-center rounded-full text-cuivre hover:bg-cuivre-doux">
                    <IcSupprimer className="size-5" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
        {photos.length < PHOTOS_MAX && (
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setSurvol(true);
            }}
            onDragLeave={() => setSurvol(false)}
            onDrop={(e) => {
              e.preventDefault();
              setSurvol(false);
              ajouterPhotos(e.dataTransfer.files);
            }}
            className={`flex flex-col items-center gap-3 rounded-[var(--seddya-rayon-champ)] border-2 border-dashed p-5 text-center transition-colors ${
              survol ? "border-cuivre bg-cuivre-doux" : "border-bordure bg-[var(--seddya-champ-fond)]"
            }`}
          >
            <span className="flex size-12 items-center justify-center rounded-full bg-cuivre-doux text-cuivre">
              <IcImage className="size-6" />
            </span>
            <label htmlFor="photos-produit" className="flex min-h-12 cursor-pointer items-center gap-2 rounded-full bg-cuivre px-6 font-semibold text-sur-cuivre hover:bg-cuivre-fonce">
              <IcPlus className="size-5" /> Ajouter des photos
            </label>
            <p className="text-sm text-encre-douce">ou glissez-les ici · plusieurs à la fois · JPEG, PNG ou WebP, 5 Mo max.</p>
            <input ref={champPhotos} id="photos-produit" type="file" multiple accept={FORMATS.join(",")} onChange={(e) => ajouterPhotos(e.target.files)} className="sr-only" />
          </div>
        )}
      </Etape>

      <Etape n={4} titre="Description" aide="Ce que le client doit savoir : matière, taille ou contenance, durée de conservation, entretien…">
        <Zone
          libelle="Description"
          icone={<IcTexte />}
          rows={6}
          maxLength={5000}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder={"Exemple : Thermos en acier inoxydable, 1 litre.\nGarde le chaud 12 h et le froid 24 h.\nLavage à la main."}
        />
      </Etape>

      <Etape n={5} titre="Prix et couleurs" aide="Un seul prix si le produit n’existe qu’en une version. Sinon, choisissez ses couleurs : chacune a son prix et son stock.">
        <ul className="flex flex-col gap-3">
          {variantes.map((v, i) => (
            <li key={v.cle} className="flex flex-col gap-3 rounded-seddya bg-fond p-3 sm:flex-row sm:items-end">
              {avecCouleurs && (
                <div className="flex flex-1 items-end gap-2">
                  <span className="mb-2 size-8 shrink-0 rounded-full border border-bordure" style={{ background: v.teinte ?? "transparent" }} aria-hidden="true" />
                  <Champ libelle="Couleur" icone={<IcCouleur />} maxLength={60} value={v.couleur} onChange={(e) => modifierVariante(i, "couleur", e.target.value)} className="flex-1" />
                </div>
              )}
              <Champ
                libelle="Prix (FCFA)"
                icone={<IcPrix />}
                inputMode="numeric"
                value={v.prix}
                onChange={(e) => modifierVariante(i, "prix", e.target.value)}
                placeholder="12 500"
                aide={i === 0 && !avecCouleurs ? "En chiffres, sans centimes." : undefined}
                className="sm:w-40"
              />
              <Champ
                libelle="Stock"
                icone={<IcStock />}
                type="number"
                min={0}
                inputMode="numeric"
                value={v.stock}
                onChange={(e) => modifierVariante(i, "stock", e.target.value)}
                placeholder="0"
                aide={i === 0 && !avecCouleurs ? "Nombre d’articles disponibles." : undefined}
                className="sm:w-32"
              />
              {avecCouleurs && (
                <button type="button" onClick={() => retirerVariante(i)} aria-label={`Retirer la couleur ${v.couleur || i + 1}`} className="flex size-11 shrink-0 items-center justify-center self-end rounded-full text-cuivre hover:bg-cuivre-doux">
                  <IcSupprimer className="size-5" />
                </button>
              )}
            </li>
          ))}
        </ul>

        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1 text-sm font-medium">Ajouter une couleur (cliquez sur une pastille)</legend>
          <div className="flex flex-wrap gap-2">
            {PALETTE.map((c) => {
              const prise = variantes.some((v) => v.couleur.toLowerCase() === c.nom.toLowerCase());
              return (
                <button
                  key={c.nom}
                  type="button"
                  onClick={() => choisirCouleur(c.nom, c.teinte)}
                  aria-pressed={prise}
                  className={`flex min-h-11 items-center gap-2 rounded-full border px-3 text-sm ${prise ? "border-cuivre bg-cuivre-doux font-semibold" : "border-bordure bg-surface hover:border-encre-douce"}`}
                >
                  <span className="size-5 rounded-full border border-bordure" style={{ background: c.teinte }} aria-hidden="true" />
                  {c.nom}
                </button>
              );
            })}
            <button type="button" onClick={() => setAutre(autre ? null : { nom: "", teinte: "#808080" })} className="flex min-h-11 items-center gap-2 rounded-full border border-dashed border-encre-douce px-3 text-sm font-medium">
              <IcPlus className="size-4" /> Autre couleur
            </button>
          </div>
          {autre && (
            <div className="flex flex-wrap items-end gap-2 rounded-seddya bg-fond p-3">
              <label className="flex flex-col gap-1.5 text-sm font-medium">
                Teinte
                <input type="color" value={autre.teinte} onChange={(e) => setAutre({ ...autre, teinte: e.target.value })} className="h-12 w-16 cursor-pointer rounded-seddya border border-bordure bg-surface" />
              </label>
              <Champ libelle="Nom de la couleur" maxLength={60} value={autre.nom} onChange={(e) => setAutre({ ...autre, nom: e.target.value })} placeholder="Vert d’eau" className="flex-1" />
              <button
                type="button"
                disabled={!autre.nom.trim()}
                onClick={() => {
                  choisirCouleur(autre.nom.trim(), autre.teinte);
                  setAutre(null);
                }}
                className="min-h-12 rounded-full bg-encre px-5 font-semibold text-sur-cuivre disabled:opacity-40"
              >
                Ajouter
              </button>
            </div>
          )}
        </fieldset>
      </Etape>

      <Etape n={6} titre="Publication">
        <div className="flex flex-col gap-1 rounded-seddya bg-fond px-3 py-2">
          <Interrupteur
            checked={visible}
            onChange={(e) => setVisible(e.target.checked)}
            libelle="Visible sur la boutique"
            description={
              manque > 0 || !auMoinsUnPrix
                ? `Pour publier : ${[manque > 0 ? `encore ${manque} photo${manque > 1 ? "s" : ""}` : "", !auMoinsUnPrix ? "un prix" : ""].filter(Boolean).join(" et ")}. Sinon il reste en brouillon.`
                : "Les clients le voient dès l’enregistrement."
            }
          />
        </div>
        <details className="rounded-seddya bg-fond px-3 py-2">
          <summary className="min-h-11 cursor-pointer content-center font-medium">Options (facultatif)</summary>
          <Interrupteur checked={misEnAvant} onChange={(e) => setMisEnAvant(e.target.checked)} libelle="Mettre en avant" description="Affiché dans « Populaires » sur l’accueil." />
          <Interrupteur checked={pubMeta} onChange={(e) => setPubMeta(e.target.checked)} libelle="Publicité Facebook / Instagram" description="Ajouté à votre catalogue de pubs (s’il est visible)." />
        </details>
        {retour && <Retour ok={retour.ok} message={retour.message} />}
        <button
          type="submit"
          disabled={enCours}
          className="flex min-h-14 items-center justify-center gap-2 self-stretch rounded-full bg-cuivre px-8 text-lg font-semibold text-sur-cuivre hover:bg-cuivre-fonce disabled:opacity-70 sm:self-start"
        >
          {enCours ? <Spinner className="size-5" /> : <IcValider className="size-5" />}
          {enCours ? progression || "Enregistrement…" : "Enregistrer le produit"}
        </button>
        <p className="text-sm text-encre-douce">Vous pouvez enregistrer à tout moment : un produit incomplet reste en brouillon.</p>
      </Etape>
    </form>
  );
}
