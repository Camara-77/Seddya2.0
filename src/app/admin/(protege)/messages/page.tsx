import { Suspense } from "react";
import Link from "next/link";
import { BoutonEnvoi, Formulaire } from "@/components/admin/Formulaire";
import { Chargement, EtatVide, PageAdmin } from "@/components/admin/Champs";
import { BadgeMessage } from "@/components/admin/Badges";
import { IcArchive, IcBoite, IcEmail, IcMessage, IcRetour, IcTelephone, IcValider } from "@/components/admin/Icones";
import { changerStatutMessage } from "@/lib/admin/actions-site";
import { messagesAdmin, STATUTS_MESSAGE, type MessageAdmin, type StatutMessage } from "@/lib/admin/lecture";
import { formaterTelephone, telephoneInternational } from "@/lib/format";

const date = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Dakar" });

function Action({ id, statut, libelle, icone }: { id: string; statut: StatutMessage; libelle: string; icone: React.ReactNode }) {
  return (
    <Formulaire action={changerStatutMessage} className="flex flex-col gap-2">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="statut" value={statut} />
      <BoutonEnvoi variante="secondaire" icone={icone}>{libelle}</BoutonEnvoi>
    </Formulaire>
  );
}

function Message({ m }: { m: MessageAdmin }) {
  const reponse = "Bonjour, ici l’assistance Seddya. Merci pour votre message : ";
  return (
    <li className={`flex flex-col gap-3 rounded-seddya border bg-surface p-4 md:p-5 ${m.statut === "nouveau" ? "border-cuivre" : "border-bordure"}`}>
      <div className="flex flex-wrap items-center gap-2">
        <BadgeMessage statut={m.statut} />
        <p className="ml-auto text-sm text-encre-douce">{date.format(new Date(m.created_at))}</p>
      </div>
      <div className="flex flex-col gap-1 text-sm">
        {m.telephone && <p className="flex items-center gap-2"><IcTelephone className="size-4 text-encre-douce" /> {formaterTelephone(m.telephone)}</p>}
        {m.email && <p className="flex items-center gap-2 break-all"><IcEmail className="size-4 text-encre-douce" /> {m.email}</p>}
      </div>
      <p className="whitespace-pre-line rounded-seddya bg-fond p-3">{m.message}</p>
      <div className="flex flex-wrap gap-2 border-t border-bordure pt-3">
        {m.telephone && (
          <a
            href={`https://wa.me/${telephoneInternational(m.telephone)}?text=${encodeURIComponent(reponse)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 rounded-full bg-cuivre px-4 text-sm font-semibold text-sur-cuivre"
          >
            <IcMessage className="size-4" /> Répondre sur WhatsApp
          </a>
        )}
        {m.email && (
          <a
            href={`mailto:${m.email}?subject=${encodeURIComponent("Votre message à Seddya")}&body=${encodeURIComponent(`${reponse}\n\n> ${m.message}`)}`}
            className={`flex items-center gap-2 rounded-full px-4 text-sm font-semibold ${m.telephone ? "border border-bordure" : "bg-cuivre text-sur-cuivre"}`}
          >
            <IcEmail className="size-4" /> Répondre par e-mail
          </a>
        )}
        {m.statut !== "traite" && <Action id={m.id} statut="traite" libelle="Traité" icone={<IcValider />} />}
        {m.statut !== "archive" && <Action id={m.id} statut="archive" libelle="Archiver" icone={<IcArchive />} />}
        {m.statut !== "nouveau" && <Action id={m.id} statut="nouveau" libelle="Remettre en nouveau" icone={<IcRetour />} />}
      </div>
    </li>
  );
}

async function Liste({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { statut: brut } = await searchParams;
  const statut = STATUTS_MESSAGE.find((s) => s.valeur === brut)?.valeur ?? (brut === "tous" ? null : "nouveau");
  const messages = await messagesAdmin(statut);

  if (messages === null) {
    return (
      <EtatVide
        icone={<IcBoite className="size-8" />}
        titre="Messagerie à activer"
        texte="Collez le fichier supabase/maj-0005.sql dans Supabase (SQL Editor > New query > Run) pour recevoir les messages du bouton « Contacter l’assistance »."
      />
    );
  }

  return (
    <>
      <nav aria-label="Filtrer les messages" className="defilement-x -mx-4 flex gap-2 px-4 md:mx-0 md:px-0">
        {[...STATUTS_MESSAGE, { valeur: "tous" as const, libelle: "Tous" }].map((s) => {
          const actif = (statut ?? "tous") === s.valeur;
          return (
            <Link
              key={s.valeur}
              href={`/admin/messages?statut=${s.valeur}`}
              aria-current={actif ? "page" : undefined}
              className={`flex shrink-0 items-center rounded-full border px-4 text-sm font-medium ${actif ? "border-encre bg-encre text-sur-cuivre" : "border-bordure bg-surface"}`}
            >
              {s.libelle}
            </Link>
          );
        })}
      </nav>
      {messages.length === 0 ? (
        <EtatVide
          icone={<IcBoite className="size-8" />}
          titre={statut === "nouveau" ? "Aucun nouveau message" : "Aucun message ici"}
          texte="Les demandes envoyées depuis « Contacter l’assistance » (pied de page de la boutique) arrivent ici."
        />
      ) : (
        <ul className="flex flex-col gap-3">
          {messages.map((m) => (
            <Message key={`${m.id}-${m.statut}`} m={m} />
          ))}
        </ul>
      )}
    </>
  );
}

export default function PageMessages({ searchParams }: PageProps<"/admin/messages">) {
  return (
    <PageAdmin titre="Messages" sousTitre="Demandes envoyées depuis « Contacter l’assistance ».">
      <Suspense fallback={<Chargement />}>
        <Liste searchParams={searchParams} />
      </Suspense>
    </PageAdmin>
  );
}
