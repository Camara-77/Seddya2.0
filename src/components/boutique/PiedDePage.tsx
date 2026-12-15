import Link from "next/link";
import type { ContenuSite } from "@/lib/donnees/types";
import { formaterTelephone, telephoneInternational } from "@/lib/format";
import { IcEmail, IcMessage, IcTelephone } from "@/components/Pictos";
import { LiensReseaux } from "./LiensReseaux";
import { ContacterAssistance } from "./ContacterAssistance";
import { Logo } from "./Logo";

export function PiedDePage({ contenu }: { contenu: ContenuSite }) {
  return (
    <footer className="mx-auto mt-16 w-full max-w-6xl px-3 md:px-4 md:pb-8">
      <div className="grid gap-8 rounded-[28px] bg-pied p-6 text-sm text-sur-cuivre/80 md:grid-cols-[1.3fr_1fr_1fr] md:p-8">
        <div className="flex flex-col items-start gap-3">
          {/* Pastille claire : le logo reste lisible sur le fond sombre. */}
          <span className="rounded-full bg-fond px-1">
            <Logo logo={contenu.logo} />
          </span>
          {contenu.footer.texte && <p className="max-w-xs">{contenu.footer.texte}</p>}
          <LiensReseaux reseaux={contenu.reseaux} />
        </div>

        {(contenu.telephones.length > 0 || contenu.email) && (
          <section aria-labelledby="titre-contact" className="flex flex-col gap-2">
            <h2 id="titre-contact" className="font-semibold text-sur-cuivre">Nous joindre</h2>
            <ul className="flex flex-col gap-1">
              {contenu.telephones.map((t) => {
                const intl = telephoneInternational(t.numero);
                return (
                  <li key={t.role} className="flex flex-col">
                    <span className="text-xs font-medium uppercase tracking-wide text-sur-cuivre/70">
                      {t.libelle || (t.role === "principal" ? "Commandes" : "Contact")}
                    </span>
                    <span className="flex flex-wrap gap-x-1">
                      {t.appel && (
                        <a href={`tel:+${intl}`} className="anime flex items-center gap-2 rounded-full pr-2 text-sur-cuivre hover:text-cuivre-clair">
                          <IcTelephone className="size-4" /> {formaterTelephone(t.numero)}
                        </a>
                      )}
                      {t.whatsapp && (
                        <a href={`https://wa.me/${intl}`} className="anime flex items-center gap-2 rounded-full pr-2 text-sur-cuivre hover:text-cuivre-clair">
                          <IcMessage className="size-4" /> WhatsApp{t.appel ? "" : ` ${formaterTelephone(t.numero)}`}
                        </a>
                      )}
                    </span>
                  </li>
                );
              })}
              {contenu.email && (
                <li className="flex flex-col">
                  <span className="text-xs font-medium uppercase tracking-wide text-sur-cuivre/70">E-mail</span>
                  <a href={`mailto:${contenu.email}`} className="anime flex items-center gap-2 rounded-full pr-2 text-sur-cuivre [overflow-wrap:anywhere] hover:text-cuivre-clair">
                    <IcEmail className="size-4" /> {contenu.email}
                  </a>
                </li>
              )}
            </ul>
          </section>
        )}

        <section aria-labelledby="titre-aide" className="flex flex-col items-start gap-2">
          <h2 id="titre-aide" className="font-semibold text-sur-cuivre">Aide</h2>
          <ContacterAssistance />
          <Link href="/faq" className="anime flex min-h-11 items-center underline-offset-4 hover:text-cuivre-clair hover:underline">Questions fréquentes</Link>
          <Link href="/a-propos" className="anime flex min-h-11 items-center underline-offset-4 hover:text-cuivre-clair hover:underline">À propos</Link>
          <Link href="/mentions-legales" className="anime flex min-h-11 items-center underline-offset-4 hover:text-cuivre-clair hover:underline">Mentions légales</Link>
        </section>
      </div>
    </footer>
  );
}
