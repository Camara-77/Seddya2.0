"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Photo } from "@/components/Photo";
import { IcFleche } from "@/components/Pictos";
import type { SlideBanniere } from "@/lib/donnees/types";
import { TexteSlide } from "./TexteSlide";

const DELAI = 5500;

// Lien interne → <Link> ; lien externe https → <a> (nouvel onglet).
function BoutonSlide({ slide }: { slide: SlideBanniere }) {
  const lien = slide.lien ?? "/catalogue";
  const texte = slide.bouton || (slide.lien ? "Découvrir" : "Voir le catalogue");
  const classe = "anime group inline-flex min-h-12 items-center gap-2 rounded-full bg-cuivre px-6 font-semibold text-sur-cuivre hover:bg-cuivre-fonce";
  const contenu = (
    <>
      {texte}
      <IcFleche className="anime size-5 group-hover:translate-x-0.5" />
    </>
  );
  return lien.startsWith("/") ? (
    <Link href={lien} className={classe}>{contenu}</Link>
  ) : (
    <a href={lien} target="_blank" rel="noopener noreferrer" className={classe}>{contenu}</a>
  );
}

// Bannière en carrousel : seulement les slides et de petits points discrets ; défilement au doigt (scroll-snap).
// Défilement automatique en pause au survol, au toucher, au focus, et coupé si « moins d'animations » ou mode allégé.
export function BanniereCarrousel({ slides }: { slides: SlideBanniere[] }) {
  const piste = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [survol, setSurvol] = useState(false);
  const [autoPossible, setAutoPossible] = useState(false);
  const total = slides.length;

  useEffect(() => {
    const reduit = window.matchMedia("(prefers-reduced-motion: reduce)");
    const maj = () => setAutoPossible(total > 1 && !reduit.matches && !document.documentElement.classList.contains("lite"));
    maj();
    reduit.addEventListener("change", maj);
    return () => reduit.removeEventListener("change", maj);
  }, [total]);

  const aller = useCallback((i: number) => {
    const el = piste.current;
    if (!el) return;
    const cible = (i + total) % total;
    const doux = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: cible * el.clientWidth, behavior: doux ? "smooth" : "auto" });
  }, [total]);

  const enLecture = autoPossible && !survol;
  useEffect(() => {
    if (!enLecture) return;
    const t = window.setInterval(() => {
      if (document.visibilityState === "visible") aller(index + 1);
    }, DELAI);
    return () => window.clearInterval(t);
  }, [enLecture, index, aller]);

  if (total === 0) return null;

  return (
    <section
      aria-roledescription="carrousel"
      aria-label="À la une"
      className="relative isolate overflow-hidden rounded-[28px] bg-encre text-sur-cuivre"
      onPointerEnter={(e) => e.pointerType === "mouse" && setSurvol(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setSurvol(false)}
      onPointerDown={() => setSurvol(true)}
      onFocus={() => setSurvol(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setSurvol(false)}
    >
      {!slides[0].titre && <h1 className="sr-only">Seddya, la boutique en ligne</h1>}
      <div
        ref={piste}
        onScroll={(e) => {
          const el = e.currentTarget;
          setIndex(Math.round(el.scrollLeft / el.clientWidth));
        }}
        className="defilement-x flex min-h-[max(21rem,min(50svh,440px))] md:min-h-[clamp(320px,50vh,400px)]"
        aria-live={enLecture ? "off" : "polite"}
      >
        {slides.map((s, i) => {
          return (
            <div
              key={s.id}
              role="group"
              aria-roledescription="diapositive"
              aria-label={`${i + 1} sur ${total}${s.titre ? ` : ${s.titre}` : ""}`}
              inert={i !== index}
              className="@container relative isolate flex w-full shrink-0 snap-center snap-always flex-col justify-end"
            >
              {s.imageUrl && (
                <Photo
                  src={s.imageUrl}
                  alt=""
                  fill
                  priority={i === 0}
                  loading={i === 0 ? undefined : "lazy"}
                  sizes="(min-width: 1152px) 1120px, 100vw"
                  className="-z-20 object-cover object-[center_30%]"
                />
              )}
              {s.article && (
                // Toute la photo ouvre la fiche. Un glissement au doigt fait défiler sans ouvrir (pas de « click » après un défilement).
                <Link href={`/produit/${s.article.slug}`} aria-label={`Voir ${s.article.nom}`} className="absolute inset-0 z-0 cursor-pointer focus-visible:outline-offset-[-4px]" />
              )}
              <TexteSlide
                titre={s.titre}
                description={s.sousTitre}
                tailleTitre={s.tailleTitre}
                tailleDescription={s.tailleDescription}
                balise={i === 0 ? "h1" : "h2"}
                bouton={<BoutonSlide slide={s} />}
                traversant={Boolean(s.article)}
              />
            </div>
          );
        })}
      </div>

      {total > 1 && (
        <>
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2">
            <div className="flex items-center">
              {slides.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => aller(i)}
                  aria-label={`Aller à la diapositive ${i + 1}`}
                  aria-current={i === index}
                  className="flex min-w-8 items-center justify-center"
                >
                  <span className={`anime block h-2 rounded-full ${i === index ? "w-6 bg-sur-cuivre" : "w-2 bg-sur-cuivre/60"}`} />
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </section>
  );
}
