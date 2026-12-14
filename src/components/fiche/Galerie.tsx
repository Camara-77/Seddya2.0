"use client";

import { useRef, useState } from "react";
import { Photo } from "@/components/Photo";
import type { Photo as PhotoProduit } from "@/lib/donnees/types";

export function Galerie({ images, nom }: { images: PhotoProduit[]; nom: string }) {
  const [index, setIndex] = useState(0);
  const piste = useRef<HTMLDivElement>(null);

  function surDefilement() {
    const el = piste.current;
    if (el) setIndex(Math.round(el.scrollLeft / el.clientWidth));
  }

  function aller(i: number) {
    const el = piste.current;
    if (el) el.scrollTo({ left: i * el.clientWidth });
  }

  if (images.length === 0) return <div className="aspect-square w-full bg-fond-doux" />;

  return (
    <div className="relative">
      <div
        ref={piste}
        onScroll={surDefilement}
        className="defilement-x flex aspect-square w-full md:rounded-seddya"
        aria-roledescription="carrousel"
        aria-label={`Photos de ${nom}`}
        tabIndex={0}
      >
        {images.map((img, i) => (
          <div key={img.url} className="relative h-full w-full shrink-0 snap-center bg-fond-doux" aria-roledescription="photo" aria-label={`${i + 1} sur ${images.length}`}>
            <Photo src={img.url} alt={img.alt} fill priority={i === 0} sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
          </div>
        ))}
      </div>
      {images.length > 1 && (
        <div className="absolute inset-x-0 bottom-3 flex justify-center">
          <div className="verre flex rounded-full px-1">
            {images.map((img, i) => (
              <button
                key={img.url}
                type="button"
                onClick={() => aller(i)}
                aria-label={`Photo ${i + 1}`}
                aria-current={i === index}
                className="flex items-center justify-center"
              >
                <span className={`block size-2.5 rounded-full ${i === index ? "bg-cuivre" : "bg-encre/25"}`} />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
