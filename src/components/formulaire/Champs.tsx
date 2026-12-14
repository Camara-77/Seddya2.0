"use client";

// Kit de formulaires Seddya (boutique et back-office) : icône à gauche, libellé visible, champs de 48 px,
// erreurs en ligne avec icône, aide discrète, compteur de caractères, préfixe +221, interrupteurs, dépôt d'image.
import {
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type FocusEvent,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";
import { IcAlerte, IcChevronBas, IcCoche, IcEnvoi, IcImage, IcInfo, IcSupprimer } from "@/components/Pictos";

type Commun = {
  libelle: string;
  icone?: ReactNode;
  aide?: string;
  erreur?: string | null;
  /** Message affiché quand la validation du navigateur échoue. */
  messageErreur?: string;
};

type Controle = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
let dernierFocus = 0;

// Validation en ligne : après la première sortie du champ, ou à l'envoi (événement « invalid »).
function useValidation(messageErreur?: string) {
  const [erreur, setErreur] = useState<string | null>(null);
  const touche = useRef(false);
  const verifier = (el: Controle) => {
    if (el.validity.valid) return setErreur(null);
    setErreur(messageErreur ?? el.validationMessage);
  };
  return {
    erreur,
    proprietes: {
      onBlur: (e: FocusEvent<Controle>) => {
        touche.current = true;
        verifier(e.currentTarget);
      },
      onInvalid: (e: React.InvalidEvent<Controle>) => {
        e.preventDefault(); // pas de bulle native : l'erreur s'affiche sous le champ
        touche.current = true;
        verifier(e.currentTarget);
        // Focus sur le premier champ invalide seulement (les autres « invalid » arrivent dans la même seconde).
        const maintenant = performance.now();
        if (maintenant - dernierFocus > 300) e.currentTarget.focus();
        dernierFocus = maintenant;
      },
      onInput: (e: React.FormEvent<Controle>) => {
        if (touche.current) verifier(e.currentTarget);
      },
    },
  };
}

function Libelle({ pour, children, requis }: { pour: string; children: ReactNode; requis?: boolean }) {
  return (
    <label htmlFor={pour} className="text-sm font-medium text-encre">
      {children}
      {requis && <span aria-hidden="true" className="text-cuivre"> *</span>}
    </label>
  );
}

function Pied({ idAide, idErreur, aide, erreur, compteur }: { idAide: string; idErreur: string; aide?: string; erreur: string | null; compteur?: ReactNode }) {
  if (!aide && !erreur && !compteur) return null;
  return (
    <div className="flex items-start gap-3">
      <div className="flex flex-1 flex-col gap-0.5">
        {erreur && (
          <p id={idErreur} className="flex items-center gap-1.5 text-sm font-medium text-cuivre">
            <IcAlerte className="size-4" />
            {erreur}
          </p>
        )}
        {aide && (
          <p id={idAide} className="flex items-start gap-1.5 text-xs text-encre-douce">
            <IcInfo className="mt-px size-3.5 text-cuivre" />
            <span>{aide}</span>
          </p>
        )}
      </div>
      {compteur}
    </div>
  );
}

function decrit(aide: string | undefined, erreur: string | null, idAide: string, idErreur: string, extra?: string) {
  return [erreur && idErreur, aide && idAide, extra].filter(Boolean).join(" ") || undefined;
}

function Compteur({ id, n, max }: { id: string; n: number; max: number }) {
  return (
    <span id={id} aria-live="polite" className={`shrink-0 text-xs tabular-nums ${n > max * 0.9 ? "font-semibold text-cuivre" : "text-encre-douce"}`}>
      {n}/{max}
    </span>
  );
}

export function Champ({
  libelle,
  icone,
  aide,
  erreur: erreurExterne,
  messageErreur,
  prefixe,
  compteur,
  className,
  ...props
}: Commun & { prefixe?: string; compteur?: boolean } & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  const { erreur: erreurLocale, proprietes } = useValidation(messageErreur);
  const erreur = erreurExterne ?? erreurLocale;
  const [longueur, setLongueur] = useState(String(props.defaultValue ?? props.value ?? "").length);
  const idAide = `${id}-aide`;
  const idErreur = `${id}-erreur`;
  const idCompteur = `${id}-compteur`;
  const avecCompteur = compteur && props.maxLength;

  return (
    <div className={`flex flex-col gap-1.5 ${className ?? ""}`}>
      <Libelle pour={id} requis={props.required}>{libelle}</Libelle>
      <div className="champ-cadre" data-invalide={erreur ? "true" : undefined}>
        {icone && <span className="pointer-events-none flex pl-3.5 text-encre-douce [&_svg]:size-5">{icone}</span>}
        {prefixe && (
          <span className="ml-3 flex items-center border-r border-bordure pr-2.5 text-sm font-semibold text-encre-douce" aria-hidden="true">
            {prefixe}
          </span>
        )}
        <input
          id={id}
          {...props}
          {...proprietes}
          onChange={(e: ChangeEvent<HTMLInputElement>) => {
            setLongueur(e.target.value.length);
            props.onChange?.(e);
          }}
          aria-invalid={erreur ? true : undefined}
          aria-describedby={decrit(aide, erreur, idAide, idErreur, avecCompteur ? idCompteur : undefined)}
          className={icone || prefixe ? "pr-3.5 pl-2.5" : "px-3.5"}
        />
      </div>
      <Pied idAide={idAide} idErreur={idErreur} aide={aide} erreur={erreur} compteur={avecCompteur ? <Compteur id={idCompteur} n={longueur} max={props.maxLength!} /> : undefined} />
    </div>
  );
}

export function Zone({
  libelle,
  icone,
  aide,
  erreur: erreurExterne,
  messageErreur,
  compteur = true,
  className,
  ...props
}: Commun & { compteur?: boolean } & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = useId();
  const { erreur: erreurLocale, proprietes } = useValidation(messageErreur);
  const erreur = erreurExterne ?? erreurLocale;
  const [longueur, setLongueur] = useState(String(props.defaultValue ?? props.value ?? "").length);
  const idAide = `${id}-aide`;
  const idErreur = `${id}-erreur`;
  const idCompteur = `${id}-compteur`;
  const avecCompteur = compteur && props.maxLength;

  return (
    <div className={`flex flex-col gap-1.5 ${className ?? ""}`}>
      <Libelle pour={id} requis={props.required}>{libelle}</Libelle>
      <div className="champ-cadre items-start" data-invalide={erreur ? "true" : undefined}>
        {icone && <span className="pointer-events-none flex pt-3 pl-3.5 text-encre-douce [&_svg]:size-5">{icone}</span>}
        <textarea
          id={id}
          rows={4}
          {...props}
          {...proprietes}
          onChange={(e) => {
            setLongueur(e.target.value.length);
            props.onChange?.(e);
          }}
          aria-invalid={erreur ? true : undefined}
          aria-describedby={decrit(aide, erreur, idAide, idErreur, avecCompteur ? idCompteur : undefined)}
          className={`resize-y py-3 ${icone ? "pr-3.5 pl-2.5" : "px-3.5"}`}
        />
      </div>
      <Pied idAide={idAide} idErreur={idErreur} aide={aide} erreur={erreur} compteur={avecCompteur ? <Compteur id={idCompteur} n={longueur} max={props.maxLength!} /> : undefined} />
    </div>
  );
}

export function Selection({
  libelle,
  icone,
  aide,
  erreur: erreurExterne,
  messageErreur,
  className,
  children,
  ...props
}: Commun & SelectHTMLAttributes<HTMLSelectElement>) {
  const id = useId();
  const { erreur: erreurLocale, proprietes } = useValidation(messageErreur);
  const erreur = erreurExterne ?? erreurLocale;
  const idAide = `${id}-aide`;
  const idErreur = `${id}-erreur`;
  return (
    <div className={`flex flex-col gap-1.5 ${className ?? ""}`}>
      <Libelle pour={id} requis={props.required}>{libelle}</Libelle>
      <div className="champ-cadre" data-invalide={erreur ? "true" : undefined}>
        {icone && <span className="pointer-events-none flex pl-3.5 text-encre-douce [&_svg]:size-5">{icone}</span>}
        <select
          id={id}
          {...props}
          {...proprietes}
          aria-invalid={erreur ? true : undefined}
          aria-describedby={decrit(aide, erreur, idAide, idErreur)}
          className={`appearance-none pr-10 ${icone ? "pl-2.5" : "pl-3.5"}`}
        >
          {children}
        </select>
        <IcChevronBas className="pointer-events-none absolute right-3.5 size-4 text-encre-douce" />
      </div>
      <Pied idAide={idAide} idErreur={idErreur} aide={aide} erreur={erreur} />
    </div>
  );
}

// Interrupteur accessible (case à cocher native avec role="switch").
export function Interrupteur({
  libelle,
  description,
  ...props
}: { libelle: string; description?: string } & Omit<InputHTMLAttributes<HTMLInputElement>, "type">) {
  const id = useId();
  return (
    <label htmlFor={id} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-seddya py-1">
      <input id={id} type="checkbox" role="switch" {...props} className="peer sr-only" aria-describedby={description ? `${id}-desc` : undefined} />
      <span
        aria-hidden="true"
        className="relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border border-bordure bg-gris-doux transition-colors peer-checked:border-cuivre peer-checked:bg-cuivre peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-cuivre peer-checked:[&>span]:translate-x-5"
      >
        <span className="ml-0.5 size-6 rounded-full bg-surface transition-transform" />
      </span>
      <span className="flex flex-col">
        <span className="font-medium">{libelle}</span>
        {description && (
          <span id={`${id}-desc`} className="text-xs text-encre-douce">
            {description}
          </span>
        )}
      </span>
    </label>
  );
}

const FORMATS_IMAGE = ["image/jpeg", "image/png", "image/webp"];

// Zone de dépôt d'image : glisser-déposer ou clic, aperçu immédiat, contrôle du format et du poids.
export function DeposerImage({
  libelle,
  name,
  aide = "JPEG, PNG ou WebP · 5 Mo max.",
  required,
  tailleMax = 5 * 1024 * 1024,
  apercuActuel,
  onChoix,
}: {
  libelle: string;
  name: string;
  aide?: string;
  required?: boolean;
  tailleMax?: number;
  apercuActuel?: string | null;
  onChoix?: (f: File | null) => void;
}) {
  const id = useId();
  const champ = useRef<HTMLInputElement>(null);
  const [apercu, setApercu] = useState<string | null>(null);
  const [fichier, setFichier] = useState<File | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [survol, setSurvol] = useState(false);

  useEffect(() => () => { if (apercu) URL.revokeObjectURL(apercu); }, [apercu]);
  // Après un envoi réussi, React réinitialise le formulaire : on vide aussi l'aperçu.
  useEffect(() => {
    const form = champ.current?.form;
    if (!form) return;
    const vider = () => {
      setApercu(null);
      setFichier(null);
      setErreur(null);
    };
    form.addEventListener("reset", vider);
    return () => form.removeEventListener("reset", vider);
  }, []);

  function choisir(f: File | null, depuisDepot = false) {
    setErreur(null);
    if (!f) return;
    if (!FORMATS_IMAGE.includes(f.type)) return setErreur("Format refusé : JPEG, PNG ou WebP uniquement.");
    if (f.size > tailleMax) return setErreur(`Fichier trop lourd : ${Math.round(tailleMax / 1024 / 1024)} Mo maximum.`);
    if (depuisDepot && champ.current) {
      const dt = new DataTransfer();
      dt.items.add(f);
      champ.current.files = dt.files;
    }
    setApercu(URL.createObjectURL(f));
    setFichier(f);
    onChoix?.(f);
  }

  function vider() {
    if (champ.current) champ.current.value = "";
    setApercu(null);
    setFichier(null);
    onChoix?.(null);
  }

  const image = apercu ?? apercuActuel ?? null;

  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-sm font-medium" id={`${id}-libelle`}>
        {libelle}
        {required && <span aria-hidden="true" className="text-cuivre"> *</span>}
      </span>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setSurvol(true);
        }}
        onDragLeave={() => setSurvol(false)}
        onDrop={(e) => {
          e.preventDefault();
          setSurvol(false);
          choisir(e.dataTransfer.files[0] ?? null, true);
        }}
        data-invalide={erreur ? "true" : undefined}
        className={`relative flex flex-col items-center gap-3 rounded-[var(--seddya-rayon-champ)] border-2 border-dashed p-4 text-center transition-colors ${
          survol ? "border-cuivre bg-cuivre-doux" : erreur ? "border-cuivre bg-cuivre-doux" : "border-bordure bg-[var(--seddya-champ-fond)]"
        }`}
      >
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element -- aperçu local (blob:)
          <img src={image} alt="Aperçu de l’image choisie" className="max-h-40 w-auto rounded-seddya object-contain" />
        ) : (
          <span className="flex size-12 items-center justify-center rounded-full bg-cuivre-doux text-cuivre">
            <IcImage className="size-6" />
          </span>
        )}
        <p className="text-sm text-encre-douce">
          {fichier ? <span className="font-medium text-encre">{fichier.name}</span> : <>Glissez une image ici ou</>}
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          <label htmlFor={id} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-bordure bg-surface px-4 text-sm font-semibold">
            <IcEnvoi className="size-4" />
            {fichier ? "Changer" : "Choisir un fichier"}
          </label>
          {fichier && (
            <button type="button" onClick={vider} className="flex items-center gap-2 rounded-full px-3 text-sm font-medium text-encre-douce">
              <IcSupprimer className="size-4" /> Retirer
            </button>
          )}
        </div>
        <input
          ref={champ}
          id={id}
          type="file"
          name={name}
          accept={FORMATS_IMAGE.join(",")}
          required={required}
          aria-labelledby={`${id}-libelle`}
          aria-describedby={`${id}-aide${erreur ? ` ${id}-erreur` : ""}`}
          aria-invalid={erreur ? true : undefined}
          onInvalid={(e) => {
            e.preventDefault();
            setErreur("Choisissez une image.");
          }}
          onChange={(e) => choisir(e.target.files?.[0] ?? null)}
          className="sr-only"
        />
      </div>
      {erreur && (
        <p id={`${id}-erreur`} role="alert" className="flex items-center gap-1.5 text-sm font-medium text-cuivre">
          <IcAlerte className="size-4" /> {erreur}
        </p>
      )}
      <p id={`${id}-aide`} className="text-xs text-encre-douce">{aide}</p>
    </div>
  );
}

export function Spinner({ className = "size-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={`motion-safe:animate-spin ${className}`}>
      <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeOpacity="0.3" strokeWidth="3" />
      <path d="M21 12a9 9 0 0 0-9-9" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

// Message de retour d'un formulaire (succès avec coche, erreur avec alerte).
export function Retour({ ok, message }: { ok: boolean; message: string }) {
  return (
    <p
      role={ok ? "status" : "alert"}
      className={`flex basis-full items-center gap-2 rounded-seddya px-3 py-2 text-sm font-medium ${ok ? "bg-vert-doux text-vert" : "bg-cuivre-doux text-cuivre"}`}
    >
      {ok ? <IcCoche className="size-5" /> : <IcAlerte className="size-5" />}
      {message}
    </p>
  );
}
