'use client';

import Image from 'next/image';
import { useCallback, useEffect, useState } from 'react';

interface LightboxProps {
  photos: string[];
  initialIndex: number;
  title: string;
  onClose: () => void;
}

export default function Lightbox({ photos, initialIndex, title, onClose }: LightboxProps) {
  const [current, setCurrent] = useState(initialIndex);
  const total = photos.length;

  const next = useCallback(() => setCurrent((c) => (c + 1) % total), [total]);
  const prev = useCallback(() => setCurrent((c) => (c - 1 + total) % total), [total]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') prev();
      if (e.key === 'ArrowRight') next();
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose, next, prev]);

  return (
    <div
      className="fixed inset-0 z-[200] bg-black flex items-center justify-center"
      role="dialog"
      aria-modal="true"
      aria-label="사진 라이트박스"
    >
      {/* Close */}
      <button
        onClick={onClose}
        aria-label="닫기 (ESC)"
        className="absolute top-4 right-4 text-white/70 hover:text-white type-label-bold tracking-wider z-10 p-2"
      >
        ESC
      </button>

      {/* Counter */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 type-caption text-white/60 z-10">
        {current + 1} / {total}
      </div>

      {/* Image */}
      <div className="relative w-full h-full">
        <Image
          src={photos[current]}
          alt={`${title} — 사진 ${current + 1}`}
          fill
          className="object-contain"
          sizes="100vw"
          priority
          unoptimized={photos[current]?.endsWith('.svg')}
        />
      </div>

      {/* Prev */}
      {total > 1 && (
        <button
          onClick={prev}
          aria-label="이전 사진"
          className="absolute left-4 top-1/2 -translate-y-1/2 text-white/60 hover:text-white transition-colors z-10 p-3"
        >
          <svg width="36" height="36" viewBox="0 0 36 36" fill="none" aria-hidden="true">
            <path d="M23 6 L11 18 L23 30" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
      )}

      {/* Next */}
      {total > 1 && (
        <button
          onClick={next}
          aria-label="다음 사진"
          className="absolute right-4 top-1/2 -translate-y-1/2 text-white/60 hover:text-white transition-colors z-10 p-3"
        >
          <svg width="36" height="36" viewBox="0 0 36 36" fill="none" aria-hidden="true">
            <path d="M13 6 L25 18 L13 30" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
      )}

      {/* Background click to close */}
      <div
        className="absolute inset-0 -z-10"
        onClick={onClose}
        aria-hidden="true"
      />
    </div>
  );
}
