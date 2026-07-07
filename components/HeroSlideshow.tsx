'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { PostWithSlug } from '@/lib/types';

interface HeroSlideshowProps {
  posts: PostWithSlug[];
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일`;
}

export default function HeroSlideshow({ posts }: HeroSlideshowProps) {
  const [current, setCurrent] = useState(0);
  const total = posts.length;
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const goTo = useCallback(
    (idx: number) => {
      setCurrent(((idx % total) + total) % total);
    },
    [total]
  );

  const next = useCallback(() => goTo(current + 1), [current, goTo]);
  const prev = useCallback(() => goTo(current - 1), [current, goTo]);

  /* Auto-advance — skip if reduced-motion */
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (query.matches) return;
    timerRef.current = setInterval(next, 6000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [next]);

  /* Keyboard navigation */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') prev();
      if (e.key === 'ArrowRight') next();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [next, prev]);

  if (!posts.length) return null;

  return (
    <section className="relative h-screen w-full overflow-hidden bg-black" aria-label="히어로 슬라이드쇼">
      {/* Slides */}
      {posts.map((post, i) => (
        <div
          key={post.slug}
          className="absolute inset-0 slide-fade"
          style={{ opacity: i === current ? 1 : 0 }}
          aria-hidden={i !== current}
        >
          <Image
            src={post.cover}
            alt={`${post.title} — ${post.stadium}`}
            fill
            className="object-cover"
            style={{ objectPosition: post.coverPosition || '50% 50%' }}
            priority={i === 0}
            sizes="100vw"
            unoptimized={post.cover.endsWith('.svg')}
          />
        </div>
      ))}

      {/* Dark gradient overlay */}
      <div className="absolute bottom-0 left-0 w-full h-2/5 bg-gradient-to-t from-black/70 to-transparent pointer-events-none" />

      {/* Prev arrow */}
      <button
        onClick={prev}
        aria-label="이전 슬라이드"
        className="absolute left-4 md:left-16 top-1/2 -translate-y-1/2 text-white/50 hover:text-white transition-colors duration-300 z-10 p-2"
      >
        <svg width="40" height="40" viewBox="0 0 40 40" fill="none" aria-hidden="true">
          <path d="M25 8 L13 20 L25 32" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </button>

      {/* Next arrow */}
      <button
        onClick={next}
        aria-label="다음 슬라이드"
        className="absolute right-4 md:right-16 top-1/2 -translate-y-1/2 text-white/50 hover:text-white transition-colors duration-300 z-10 p-2"
      >
        <svg width="40" height="40" viewBox="0 0 40 40" fill="none" aria-hidden="true">
          <path d="M15 8 L27 20 L15 32" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </button>

      {/* Caption — links to post */}
      <Link
        href={`/posts/${posts[current].slug}`}
        className="absolute bottom-16 left-4 md:left-16 z-20 group"
      >
        <p className="text-white type-headline-lg-mobile md:type-headline-lg tracking-tight drop-shadow-sm group-hover:underline underline-offset-4">
          {posts[current].title}
        </p>
        <p className="text-white/80 type-body-md mt-1">
          {posts[current].stadium} · {formatDate(posts[current].date)}
        </p>
      </Link>

      {/* Dot indicators */}
      <div
        className="absolute bottom-16 left-1/2 -translate-x-1/2 z-20 flex gap-4"
        role="tablist"
        aria-label="슬라이드 선택"
      >
        {posts.map((_, i) => (
          <button
            key={i}
            role="tab"
            aria-selected={i === current}
            aria-label={`슬라이드 ${i + 1}`}
            onClick={() => goTo(i)}
            className={[
              'w-2 h-2 rounded-full transition-all duration-300',
              i === current ? 'bg-white' : 'bg-white/30 hover:bg-white/60',
            ].join(' ')}
          />
        ))}
      </div>
    </section>
  );
}
