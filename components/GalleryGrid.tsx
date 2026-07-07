'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import type { PostWithSlug } from '@/lib/types';

interface GalleryGridProps {
  posts: PostWithSlug[];
  newPostUrl?: string;
}

type FilterState =
  | { type: 'all' }
  | { type: 'stadium'; value: string }
  | { type: 'player'; value: string };

function formatDateShort(dateStr: string): string {
  const d = new Date(dateStr);
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
}

export default function GalleryGrid({ posts, newPostUrl }: GalleryGridProps) {
  const [filter, setFilter] = useState<FilterState>({ type: 'all' });

  const stadiums = [...new Set(posts.map((p) => p.stadium))];
  const players = [...new Set(posts.flatMap((p) => p.players))];

  const filtered = posts.filter((post) => {
    if (filter.type === 'all') return true;
    if (filter.type === 'stadium') return post.stadium === filter.value;
    if (filter.type === 'player') return post.players.includes(filter.value);
    return true;
  });

  const isActive = (f: FilterState): boolean => {
    if (filter.type !== f.type) return false;
    if (f.type === 'all') return true;
    if (f.type === 'stadium' && filter.type === 'stadium') return filter.value === f.value;
    if (f.type === 'player' && filter.type === 'player') return filter.value === f.value;
    return false;
  };

  const chipClass = (active: boolean) =>
    [
      'px-4 py-1.5 rounded-full type-label-bold uppercase tracking-wider whitespace-nowrap transition-colors duration-200 cursor-pointer',
      active
        ? 'bg-primary text-white'
        : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container-high',
    ].join(' ');

  return (
    <div>
      {/* Page header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <h1 className="type-headline-xl md:type-headline-xl text-primary">갤러리</h1>
        {newPostUrl && (
          <a
            href={newPostUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-primary text-white px-6 py-3 rounded-lg type-label-bold uppercase tracking-wider hover:opacity-90 transition-opacity flex items-center gap-2"
          >
            <span aria-hidden="true">+</span> 새 포스트
          </a>
        )}
      </div>

      {/* Filter chips */}
      <div className="flex gap-2 mb-16 overflow-x-auto pb-2 no-scrollbar">
        <button onClick={() => setFilter({ type: 'all' })} className={chipClass(isActive({ type: 'all' }))}>
          전체
        </button>
        {stadiums.map((stadium) => (
          <button
            key={stadium}
            onClick={() => setFilter({ type: 'stadium', value: stadium })}
            className={chipClass(isActive({ type: 'stadium', value: stadium }))}
          >
            {stadium}
          </button>
        ))}
        {players.map((player) => (
          <button
            key={player}
            onClick={() => setFilter({ type: 'player', value: player })}
            className={chipClass(isActive({ type: 'player', value: player }))}
          >
            #{player}
          </button>
        ))}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((post) => (
          <Link
            key={post.slug}
            href={`/posts/${post.slug}`}
            className="group relative overflow-hidden rounded-lg bg-surface-container-low border border-surface-container block hover:shadow-[0_4px_20px_rgba(0,0,0,0.08)] transition-shadow duration-300"
          >
            {/* Cover image */}
            <div className="relative aspect-[4/5] overflow-hidden">
              <Image
                src={post.cover}
                alt={`${post.title} 커버 이미지`}
                fill
                className="object-cover transition-opacity duration-500 group-hover:opacity-90"
                style={{ objectPosition: post.coverPosition || '50% 50%' }}
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                unoptimized={post.cover.endsWith('.svg')}
              />
              {/* Hover overlay */}
              <div className="absolute inset-0 flex items-end p-6 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-gradient-to-t from-black/50 to-transparent">
                <span className="text-white type-label-bold uppercase tracking-wider">자세히 보기</span>
              </div>
            </div>

            {/* Card info */}
            <div className="p-4">
              <h2 className="font-bold text-[16px] text-on-surface mb-1 line-clamp-1">{post.title}</h2>
              <p className="type-body-sm text-secondary">
                {post.stadium} · {formatDateShort(post.date)}
              </p>
              <p className="type-caption text-secondary mt-1">사진 {post.photos.length}장</p>
            </div>
          </Link>
        ))}
      </div>

      {filtered.length === 0 && (
        <p className="text-center type-body-md text-secondary py-24">해당 조건의 포스트가 없습니다.</p>
      )}
    </div>
  );
}
