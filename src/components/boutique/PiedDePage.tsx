import Link from "next/link";
import { cacheLife } from "next/cache";
import type { ContenuSite } from "@/lib/donnees/types";
import { RESEAUX, type LienReseau } from "@/lib/reseaux/reseaux";
import { formaterTelephone, telephoneInternational } from "@/lib/format";
import { IcEmail, IcMessage, IcTelephone } from "@/components/Pictos";
import { LiensReseaux } from "./LiensReseaux";
import { ContacterAssistance } from "./ContacterAssistance";
import { Logo } from "./Logo";
import { AtoutsPied } from "./AtoutsPied";

async function anneeCourante() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

const lien = "anime flex min-h-11 items-center text-sur-cuivre/80 underline-offset-4 hover:text-cuivre-clair hover:underline";
const titre = "text-xs font-semibold uppercase tracking-wide text-sur-cuivre/70";

// Réseaux remplis dans le back-office, plus WhatsApp automatiquement avec le numéro principal.
function reseauxAffiches(contenu: ContenuSite): LienReseau[] {
  const liste = [...contenu.reseaux];
  const principal = contenu.telephones.find((t) => t.role === "principal" && t.whatsapp);
  if (principal && !liste.some((r) => r.id === "whatsapp")) {
    liste.push({ id: "whatsapp", nom: "WhatsApp", url: `https://wa.me/${telephoneInternational(principal.numero)}` });
  }
  const rang = (r: LienReseau) => RESEAUX.findIndex((x) => x.id === r.id);
  return liste.sort((a, b) => rang(a) - rang(b));
}

// Pied de page compact : seuls les blocs remplis s'affichent, et la grille s'adapte à leur nombre.
export async function PiedDePage({ contenu }: { contenu: ContenuSite }) {
  const annee = await anneeCourante();
  const contacts = contenu.telephones.length > 0 || Boolean(contenu.email);
  const reseaux = reseauxAffiches(contenu);
  return (
    <footer className="mx-auto mt-10 w-full max-w-6xl px-3 md:mt-14 md:px-4 md:pb-6">
      <div className="rounded-[24px] bg-pied px-5 pt-5 pb-3 text-sm text-sur-cuivre/80 md:px-7 md:pt-6">
        <div className="grid gap-x-10 gap-y-5 md:flex md:flex-wrap md:justify-between">
          <div className="flex flex-col items-start gap-3">
            {/* Pastille claire : le logo reste lisible sur le fond sombre. */}
            <span className="rounded-full bg-fond px-1">
              <Logo logo={contenu.logo} />
            </span>
            {contenu.footer.texte && <p className="max-w-xs">{contenu.footer.texte}</p>}
          </div>

          <section aria-labelledby="titre-engagements" className="flex flex-col gap-2">
            <h2 id="titre-engagements" className={titre}>Nos engagements</h2>
            <AtoutsPied />
          </section>

          {reseaux.length > 0 && (
            <section aria-labelledby="titre-reseaux" className="flex flex-col gap-2">
              <h2 id="titre-reseaux" className={titre}>Suivez-nous</h2>
              <LiensReseaux reseaux={reseaux} />
            </section>
          )}

          {contacts && (
            <section aria-labelledby="titre-contact" className="flex flex-col gap-1">
              <h2 id="titre-contact" className={titre}>Nous joindre</h2>
              <ul className="flex flex-col">
                {contenu.telephones.map((t) => {
                  const intl = telephoneInternational(t.numero);
                  return (
                    <li key={t.role} className="flex flex-wrap items-center gap-x-4">
                      {t.libelle && <span className="w-full text-xs text-sur-cuivre/70">{t.libelle}</span>}
                      {t.appel && (
                        <a href={`tel:+${intl}`} className={`${lien} gap-2 text-sur-cuivre`}>
                          <IcTelephone className="size-4" /> {formaterTelephone(t.numero)}
                        </a>
                      )}
                      {t.whatsapp && (
                        <a href={`https://wa.me/${intl}`} className={`${lien} gap-2 text-sur-cuivre`}>
                          <IcMessage className="size-4" /> WhatsApp{t.appel ? "" : ` ${formaterTelephone(t.numero)}`}
                        </a>
                      )}
                    </li>
                  );
                })}
                {contenu.email && (
                  <li>
                    <a href={`mailto:${contenu.email}`} className={`${lien} gap-2 text-sur-cuivre [overflow-wrap:anywhere]`}>
                      <IcEmail className="size-4" /> {contenu.email}
                    </a>
                  </li>
                )}
              </ul>
            </section>
          )}

          <section aria-labelledby="titre-aide" className="flex flex-col items-start gap-1">
            <h2 id="titre-aide" className={titre}>Aide</h2>
            <ul className="flex flex-wrap gap-x-5 xl:flex-col">
              <li><Link href="/faq" className={lien}>Questions fréquentes</Link></li>
              <li><Link href="/a-propos" className={lien}>À propos</Link></li>
              <li><Link href="/mentions-legales" className={lien}>Mentions légales</Link></li>
            </ul>
            <div className="pt-1"><ContacterAssistance /></div>
          </section>
        </div>
        <p className="mt-4 border-t border-sur-cuivre/15 pt-3 text-xs text-sur-cuivre/70">© Seddya {annee}</p>
      </div>
    </footer>
  );
}
