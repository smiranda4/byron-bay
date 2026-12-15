'use client';

import Image from 'next/image';
import { useRef, useState } from 'react';

/**
 * Fotos de un color en la ficha: se pasan deslizando (celular) o con las
 * miniaturas de abajo. Con una sola foto se ve igual que siempre. Va con
 * key por color, así al cambiar de color vuelve a la primera foto.
 */
export default function ProductGallery({ images, alt }: { images: string[]; alt: string }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);

  function onScroll() {
    const track = trackRef.current;
    if (track) setCurrent(Math.round(track.scrollLeft / track.clientWidth));
  }

  function show(i: number) {
    const track = trackRef.current;
    if (!track) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    track.scrollTo({ left: i * track.clientWidth, behavior: reduce ? 'auto' : 'smooth' });
  }

  return (
    <>
      <div className="gallery__track" ref={trackRef} onScroll={images.length > 1 ? onScroll : undefined}>
        {images.map((src, i) => (
          <div className="gallery__slide" key={src}>
            <Image
              src={src}
              alt={images.length > 1 ? `${alt}, foto ${i + 1} de ${images.length}` : alt}
              fill
              sizes="(max-width: 899px) 100vw, 55vw"
              priority={i === 0}
            />
          </div>
        ))}
      </div>
      {images.length > 1 && (
        <div className="gallery__thumbs">
          {images.map((src, i) => (
            <button
              key={src}
              type="button"
              className={`gallery__thumb${i === current ? ' is-active' : ''}`}
              aria-label={`Ver foto ${i + 1}`}
              aria-current={i === current}
              onClick={() => show(i)}
            >
              <Image src={src} alt="" fill sizes="72px" />
            </button>
          ))}
        </div>
      )}
    </>
  );
}
