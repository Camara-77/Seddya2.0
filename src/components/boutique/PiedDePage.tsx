import Link from "next/link";
import type { ContenuSite } from "@/lib/donnees/types";
import { formaterTelephone, telephoneInternational } from "@/lib/format";
import { IcMessage, IcTelephone } from "@/components/Pictos";
import { ContacterAssistance } from "./ContacterAssistance";
import { Logo } from "./Logo";

export function PiedDePage({ contenu }: { contenu: ContenuSite }) {
  return (
    <footer className="mx-auto mt-16 w-full max-w-6xl px-3 md:px-4 md:pb-8">
      <div className="neo-leger grid gap-8 rounded-[28px] p-6 text-sm text-encre-douce md:grid-cols-[1.3fr_1fr_1fr] md:p-8">
        <div className="flex flex-col items-start gap-3">
          <Logo logo={contenu.logo} />
          {contenu.footer.texte && <p className="max-w-xs">{contenu.footer.texte}</p>}
        </div>

        {contenu.telephones.length > 0 && (
          <section aria-labelledby="titre-contact" className="flex flex-col gap-2">
            <h2 id="titre-contact" className="font-semibold text-encre">Nous joindre</h2>
            <ul className="flex flex-col gap-1">
              {contenu.telephones.map((t) => {
                const intl = telephoneInternational(t.numero);
                return (
                  <li key={t.role} className="flex flex-col">
                    <span className="text-xs font-medium uppercase tracking-wide text-encre-douce">
                      {t.libelle || (t.role === "principal" ? "Commandes" : "Contact")}
                    </span>
                    <span className="flex flex-wrap gap-x-1">
                      {t.appel && (
                        <a href={`tel:+${intl}`} className="anime flex items-center gap-2 rounded-full pr-2 text-encre hover:text-cuivre">
                          <IcTelephone className="size-4" /> {formaterTelephone(t.numero)}
                        </a>
                      )}
                      {t.whatsapp && (
                        <a href={`https://wa.me/${intl}`} className="anime flex items-center gap-2 rounded-full pr-2 text-encre hover:text-cuivre">
                          <IcMessage className="size-4" /> WhatsApp{t.appel ? "" : ` ${formaterTelephone(t.numero)}`}
                        </a>
                      )}
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        <section aria-labelledby="titre-aide" className="flex flex-col items-start gap-2">
          <h2 id="titre-aide" className="font-semibold text-encre">Aide</h2>
          <ContacterAssistance />
          <Link href="/mentions-legales" className="anime flex items-center hover:text-cuivre">Mentions légales</Link>
        </section>
      </div>
    </footer>
  );
}
