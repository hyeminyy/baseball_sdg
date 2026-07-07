'use client';

import Image from 'next/image';
import { useState } from 'react';
import Lightbox from './Lightbox';

interface PostGalleryProps {
  photos: string[];
  title: string;
}

export default function PostGallery({ photos, title }: PostGalleryProps) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {photos.map((src, i) => (
          <button
            key={src}
            onClick={() => setLightboxIndex(i)}
            className="relative aspect-[3/2] overflow-hidden rounded-lg bg-surface-container-low cursor-pointer group"
            aria-label={`${title} 사진 ${i + 1} 크게 보기`}
          >
            <Image
              src={src}
              alt={`${title} — 사진 ${i + 1}`}
              fill
              className="object-cover transition-opacity duration-300 group-hover:opacity-90"
              sizes="(max-width: 768px) 100vw, 50vw"
              unoptimized={src.endsWith('.svg')}
            />
            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <span className="bg-black/40 text-white type-label-bold uppercase tracking-wider px-3 py-1.5 rounded-lg">
                크게 보기
              </span>
            </div>
          </button>
        ))}
      </div>

      {lightboxIndex !== null && (
        <Lightbox
          photos={photos}
          initialIndex={lightboxIndex}
          title={title}
          onClose={() => setLightboxIndex(null)}
        />
      )}
    </>
  );
}
