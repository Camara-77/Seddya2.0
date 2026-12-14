import { Suspense } from "react";
import Link from "next/link";
import { BoutonEnvoi, Formulaire } from "@/components/admin/Formulaire";
import { Chargement, EtatVide, PageAdmin } from "@/components/admin/Champs";
import { BadgeStatut } from "@/components/admin/Badges";
import { IcAnnuler, IcCible, IcCommandes, IcLivraison, IcLocalisation, IcMessage, IcRetour, IcTelephone, IcValider } from "@/components/admin/Icones";
import { changerStatut } from "@/lib/admin/actions-site";
import { commandesAdmin, STATUTS, type CommandeAdmin, type Statut } from "@/lib/admin/lecture";
import { formaterPrix, formaterTelephone, telephoneInternational } from "@/lib/format";

const SOURCES = { whatsapp: "WhatsApp", appel: "Appel", formulaire: "Formulaire" } as const;
const date = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Dakar" });

function messageConfirmation(c: CommandeAdmin) {
  const ref = c.id.slice(0, 8).toUpperCase();
  const articles = c.order_items.map((i) => `• ${i.quantite} × ${i.produit_nom}${i.variante_libelle ? ` (${i.variante_libelle})` : ""}`).join("\n");
  return `Bonjour ${c.nom}, ici Seddya. Nous avons bien reçu votre commande (réf. ${ref}) :\n${articles}\nTotal : ${formaterPrix(c.total_fcfa)}.${
    c.adresse ? `\nLivraison : ${c.adresse}.` : ""
  }\nPouvez-vous nous confirmer l’heure de livraison qui vous convient ? Merci !`;
}

function ActionStatut({ id, statut, libelle, icone, variante = "secondaire", confirmer }: { id: string; statut: Statut; libelle: string; icone: React.ReactNode; variante?: "principal" | "secondaire" | "danger"; confirmer?: string }) {
  return (
    <Formulaire action={changerStatut} confirmer={confirmer} className="flex flex-col gap-2">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="statut" value={statut} />
      <BoutonEnvoi variante={variante} icone={icone}>{libelle}</BoutonEnvoi>
    </Formulaire>
  );
}

function Commande({ c }: { c: CommandeAdmin }) {
  const tel = telephoneInternational(c.telephone);
  const wa = `https://wa.me/${tel}?text=${encodeURIComponent(messageConfirmation(c))}`;
  return (
    <li className={`flex flex-col gap-4 rounded-seddya border bg-surface p-4 md:p-5 ${c.statut === "recue" ? "border-cuivre" : "border-bordure"}`}>
      <div className="flex flex-wrap items-center gap-2">
        <BadgeStatut statut={c.statut} />
        <p className="font-semibold">Réf. {c.id.slice(0, 8).toUpperCase()}</p>
        <p className="ml-auto text-sm text-encre-douce">{date.format(new Date(c.created_at))}</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-2">
          <p className="text-lg font-semibold">{c.nom}</p>
          <p className="flex items-center gap-2 text-sm"><IcTelephone className="size-4 text-encre-douce" /> {formaterTelephone(c.telephone)}</p>
          {c.adresse && <p className="flex items-start gap-2 text-sm"><IcLocalisation className="mt-0.5 size-4 text-encre-douce" /> {c.adresse}</p>}
          <p className="flex flex-wrap items-center gap-2 text-sm text-encre-douce">
            <IcCommandes className="size-4" /> Via {SOURCES[c.source]}
            {c.utm && (
              <span className="inline-flex items-center gap-1 rounded-full bg-bleu-doux px-2 text-xs font-semibold text-bleu">
                <IcCible className="size-3.5" /> {c.utm}
              </span>
            )}
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <a href={`tel:+${tel}`} className="flex items-center gap-2 rounded-full border border-bordure px-4 text-sm font-semibold">
              <IcTelephone className="size-4" /> Appeler
            </a>
            <a href={wa} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 rounded-full border border-bordure px-4 text-sm font-semibold">
              <IcMessage className="size-4" /> WhatsApp
            </a>
          </div>
        </div>

        <div className="rounded-seddya bg-fond p-3">
          <ul className="flex flex-col gap-1.5 text-sm">
            {c.order_items.map((i) => (
              <li key={i.id} className="flex justify-between gap-3">
                <span>
                  <span className="font-semibold">{i.quantite} ×</span> {i.produit_nom}
                  {i.variante_libelle && <span className="text-encre-douce"> · {i.variante_libelle}</span>}
                </span>
                <span className="shrink-0 tabular-nums">{formaterPrix(i.prix_unitaire_fcfa * i.quantite)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-2 flex justify-between border-t border-bordure pt-2 font-semibold">
            <span>Total</span>
            <span className="text-cuivre tabular-nums">{formaterPrix(c.total_fcfa)}</span>
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 border-t border-bordure pt-3">
        {c.statut === "recue" && <ActionStatut id={c.id} statut="validee" libelle="Valider" icone={<IcValider />} variante="principal" />}
        {(c.statut === "recue" || c.statut === "validee") && <ActionStatut id={c.id} statut="livree" libelle="Livrée" icone={<IcLivraison />} variante={c.statut === "validee" ? "principal" : "secondaire"} />}
        {c.statut !== "annulee" && c.statut !== "livree" && (
          <ActionStatut id={c.id} statut="annulee" libelle="Annuler" icone={<IcAnnuler />} variante="danger" confirmer="Annuler cette commande ? Le stock déjà déduit sera remis." />
        )}
        {(c.statut === "annulee" || c.statut === "livree") && <ActionStatut id={c.id} statut="recue" libelle="Remettre en « Reçue »" icone={<IcRetour />} />}
      </div>
    </li>
  );
}

async function Liste({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { statut: brut } = await searchParams;
  const statut = STATUTS.find((s) => s.valeur === brut)?.valeur ?? null;
  const commandes = await commandesAdmin(statut);

  return (
    <>
      <nav aria-label="Filtrer par statut" className="defilement-x -mx-4 flex gap-2 px-4 md:mx-0 md:px-0">
        {[{ valeur: null as Statut | null, libelle: "Toutes" }, ...STATUTS].map((s) => (
          <Link
            key={s.libelle}
            href={s.valeur ? `/admin/commandes?statut=${s.valeur}` : "/admin/commandes"}
            aria-current={statut === s.valeur ? "page" : undefined}
            className={`flex shrink-0 items-center rounded-full border px-4 text-sm font-medium ${
              statut === s.valeur ? "border-encre bg-encre text-sur-cuivre" : "border-bordure bg-surface"
            }`}
          >
            {s.libelle}
          </Link>
        ))}
      </nav>

      {commandes.length === 0 ? (
        <EtatVide
          icone={<IcCommandes className="size-8" />}
          titre={statut ? "Aucune commande ici" : "Pas encore de commande"}
          texte="Les nouvelles commandes apparaissent ici automatiquement, avec un petit son et une alerte si vous les avez activées."
        />
      ) : (
        <ul className="flex flex-col gap-3">
          {commandes.map((c) => (
            <Commande key={`${c.id}-${c.statut}`} c={c} />
          ))}
        </ul>
      )}
    </>
  );
}

export default function PageCommandes({ searchParams }: PageProps<"/admin/commandes">) {
  return (
    <PageAdmin titre="Commandes" sousTitre="Valider déduit le stock ; annuler une commande validée le remet.">
      <Suspense fallback={<Chargement />}>
        <Liste searchParams={searchParams} />
      </Suspense>
    </PageAdmin>
  );
}
