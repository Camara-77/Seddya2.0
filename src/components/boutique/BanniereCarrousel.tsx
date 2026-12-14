"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Photo } from "@/components/Photo";
import { IcFleche, IcRetour } from "@/components/Pictos";
import type { SlideBanniere } from "@/lib/donnees/types";

const DELAI = 5500;

// Lien interne → <Link> ; lien externe https → <a> (nouvel onglet).
function BoutonSlide({ slide }: { slide: SlideBanniere }) {
  const lien = slide.lien ?? "/catalogue";
  const texte = slide.bouton || (slide.lien ? "Découvrir" : "Voir le catalogue");
  const classe = "anime group inline-flex items-center gap-2 rounded-full bg-cuivre px-6 font-semibold text-sur-cuivre hover:bg-cuivre-fonce";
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

function IcPause({ lecture }: { lecture: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
      {lecture ? <path d="M8 5.5v13l10.5-6.5z" /> : <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" />}
    </svg>
  );
}

// Bannière en carrousel : défilement au doigt (scroll-snap, sans bibliothèque), points et flèches en verre,
// défilement automatique en pause au survol, au toucher, au focus, et coupé si « moins d'animations » ou mode allégé.
export function BanniereCarrousel({ slides }: { slides: SlideBanniere[] }) {
  const piste = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [survol, setSurvol] = useState(false);
  const [pauseManuelle, setPauseManuelle] = useState(false);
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

  const enLecture = autoPossible && !survol && !pauseManuelle;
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
      <div
        ref={piste}
        onScroll={(e) => {
          const el = e.currentTarget;
          setIndex(Math.round(el.scrollLeft / el.clientWidth));
        }}
        className="defilement-x flex h-[min(64svh,540px)] min-h-96 md:h-[440px] md:min-h-0"
        aria-live={enLecture ? "off" : "polite"}
      >
        {slides.map((s, i) => {
          const Titre = i === 0 ? "h1" : "h2";
          return (
            <div
              key={s.id}
              role="group"
              aria-roledescription="diapositive"
              aria-label={`${i + 1} sur ${total}${s.titre ? ` : ${s.titre}` : ""}`}
              inert={i !== index}
              className="relative isolate grid h-full w-full shrink-0 snap-center snap-always md:grid-cols-[1.05fr_1fr]"
            >
              <div className="absolute inset-0 -z-10 md:relative md:inset-auto md:z-auto md:order-2 md:m-3 md:overflow-hidden md:rounded-[22px]">
                {s.imageUrl && (
                  <Photo
                    src={s.imageUrl}
                    alt=""
                    fill
                    priority={i === 0}
                    loading={i === 0 ? undefined : "lazy"}
                    sizes="(min-width: 768px) 50vw, 100vw"
                    className="object-cover object-[center_30%]"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-encre via-encre/40 to-encre/5 md:hidden" aria-hidden />
              </div>
              <div className="flex min-w-0 flex-col justify-end gap-4 p-5 pb-[4.5rem] md:justify-center md:gap-5 md:p-12 md:pb-14">
                {s.titre && <Titre className="text-[2rem] font-semibold leading-[1.1] tracking-tight [overflow-wrap:anywhere] md:text-5xl">{s.titre}</Titre>}
                {s.sousTitre && <p className="max-w-md text-base text-sur-cuivre/85 md:text-lg">{s.sousTitre}</p>}
                <div className="pt-1">
                  <BoutonSlide slide={s} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {total > 1 && (
        <>
          <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1 md:left-12 md:translate-x-0">
            <div className="verre-sombre flex items-center rounded-full px-1">
              {slides.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => aller(i)}
                  aria-label={`Aller à la diapositive ${i + 1}`}
                  aria-current={i === index}
                  className="flex min-w-8 items-center justify-center"
                >
                  <span className={`anime block h-2 rounded-full ${i === index ? "w-6 bg-sur-cuivre" : "w-2 bg-sur-cuivre/45"}`} />
                </button>
              ))}
            </div>
            {autoPossible && (
              <button
                type="button"
                onClick={() => setPauseManuelle((p) => !p)}
                aria-label={pauseManuelle ? "Relancer le défilement" : "Mettre en pause le défilement"}
                className="verre-sombre flex size-11 items-center justify-center rounded-full"
              >
                <IcPause lecture={pauseManuelle} />
              </button>
            )}
          </div>
          <div className="absolute bottom-3 right-[calc(50%+1.5rem)] hidden gap-2 md:right-[calc(47%+1.5rem)] md:flex">
            <button type="button" onClick={() => aller(index - 1)} aria-label="Diapositive précédente" className="verre-sombre anime flex size-11 items-center justify-center rounded-full hover:bg-encre/60">
              <IcRetour className="size-5" />
            </button>
            <button type="button" onClick={() => aller(index + 1)} aria-label="Diapositive suivante" className="verre-sombre anime flex size-11 items-center justify-center rounded-full hover:bg-encre/60">
              <IcRetour className="size-5 rotate-180" />
            </button>
          </div>
        </>
      )}
    </section>
  );
}
