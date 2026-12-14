import { BoutonEnvoi, Formulaire } from "./Formulaire";
import { Champ } from "./Champs";
import { IcEmail, IcValider } from "./Icones";
import { enregistrerContenu } from "@/lib/admin/actions-site";
import { RESEAUX, type LienReseau } from "@/lib/reseaux/reseaux";
import { LOGOS_RESEAUX } from "@/lib/reseaux/logos";

function Logo({ id }: { id: LienReseau["id"] }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
      <path d={LOGOS_RESEAUX[id].d} />
    </svg>
  );
}

export function FormulaireReseaux({ reseaux }: { reseaux: LienReseau[] }) {
  const valeur = (id: LienReseau["id"]) => reseaux.find((r) => r.id === id)?.url ?? "";
  return (
    <Formulaire action={enregistrerContenu} className="flex flex-col gap-4">
      <input type="hidden" name="cle" value="reseaux" />
      <div className="grid gap-3 sm:grid-cols-2">
        {RESEAUX.map((r) => (
          <Champ
            key={r.id}
            libelle={r.nom}
            icone={<Logo id={r.id} />}
            name={r.id}
            type="url"
            inputMode="url"
            defaultValue={valeur(r.id)}
            maxLength={300}
            placeholder={r.exemple}
            pattern="https://.+"
            messageErreur={`Adresse en https:// sur ${r.domaines[0]}.`}
          />
        ))}
      </div>
      <p className="text-sm text-encre-douce">Laissez vide un réseau pour ne pas l’afficher.</p>
      <BoutonEnvoi icone={<IcValider />} className="self-start">Enregistrer les réseaux</BoutonEnvoi>
    </Formulaire>
  );
}

export function FormulaireEmail({ email }: { email: string }) {
  return (
    <Formulaire action={enregistrerContenu} className="flex flex-col gap-4">
      <input type="hidden" name="cle" value="contact" />
      <Champ
        libelle="E-mail de la boutique"
        icone={<IcEmail />}
        name="email"
        type="email"
        autoComplete="off"
        defaultValue={email}
        maxLength={254}
        placeholder="contact@seddya.com"
        messageErreur="Adresse e-mail invalide."
        aide="Affichée dans le pied de page. Laissez vide pour la masquer."
      />
      <BoutonEnvoi icone={<IcValider />} className="self-start">Enregistrer l’e-mail</BoutonEnvoi>
    </Formulaire>
  );
}
