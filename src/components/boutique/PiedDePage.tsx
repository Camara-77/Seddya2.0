import Link from "next/link";
import type { ContenuSite } from "@/lib/donnees/types";
import { formaterTelephone, telephoneInternational } from "@/lib/format";
import { ContacterAssistance } from "./ContacterAssistance";

export function PiedDePage({ contenu }: { contenu: ContenuSite }) {
  return (
    <footer className="mx-auto mt-10 flex w-full max-w-6xl flex-col gap-4 border-t border-bordure px-4 pt-6 text-sm text-encre-douce">
      {contenu.telephones.length > 0 && (
        <ul className="flex flex-col gap-1">
          {contenu.telephones.map((t) => {
            const intl = telephoneInternational(t.numero);
            return (
              <li key={t.role} className="flex flex-wrap items-center gap-x-3">
                <span className="font-medium text-encre">{t.libelle || (t.role === "principal" ? "Commandes" : "Contact")}</span>
                {t.appel && (
                  <a href={`tel:+${intl}`} className="flex items-center underline">{formaterTelephone(t.numero)}</a>
                )}
                {t.whatsapp && (
                  <a href={`https://wa.me/${intl}`} className="flex items-center underline">
                    WhatsApp{t.appel ? "" : ` ${formaterTelephone(t.numero)}`}
                  </a>
                )}
              </li>
            );
          })}
        </ul>
      )}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <ContacterAssistance />
        <Link href="/mentions-legales" className="flex items-center underline">Mentions légales</Link>
      </div>
      {contenu.footer.texte && <p>{contenu.footer.texte}</p>}
    </footer>
  );
}
