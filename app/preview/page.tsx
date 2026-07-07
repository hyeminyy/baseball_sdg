'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import PostGallery from '@/components/PostGallery';
import MarkdownBody from '@/components/MarkdownBody';
import { formatDate } from '@/lib/format';

interface PreviewData {
  slug: string;
  title: string;
  date: string;
  stadium: string;
  players: string[];
  cover: string;
  coverPosition?: string;
  photos: string[];
  body: string;
}

export default function PreviewPage() {
  const [post, setPost] = useState<PreviewData | null>(null);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem('preview_post');
      if (raw) setPost(JSON.parse(raw) as PreviewData);
    } catch {
      // ignore
    }
  }, []);

  if (!post) {
    return (
      <main className="pt-20 pb-20 flex flex-col items-center justify-center gap-3 text-secondary">
        <p className="type-body-md">미리보기 데이터가 없습니다.</p>
        <p className="type-label-bold text-[12px] uppercase tracking-wider">
          어드민에서 미리보기 버튼을 눌러주세요.
        </p>
      </main>
    );
  }

  return (
    <>
      {/* 미리보기 배너 */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-amber-400 text-black text-center py-2 type-label-bold text-[11px] uppercase tracking-widest">
        미리보기 모드 — 저장 전 임시 화면입니다
      </div>

      <main className="pt-28 pb-20">
        {/* 제목 영역 */}
        <header className="max-w-[720px] mx-auto px-4 mb-10">
          <h1 className="text-[36px] md:text-[48px] font-extrabold leading-[1.15] tracking-tight text-primary mb-4">
            {post.title}
          </h1>
          <div className="flex flex-wrap items-center gap-3">
            <p className="type-body-sm text-secondary">
              {post.stadium} · {formatDate(post.date)}
            </p>
            {post.players.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {post.players.map((player) => (
                  <span
                    key={player}
                    className="bg-surface-container-low px-2.5 py-0.5 rounded-full type-label-bold text-[11px] uppercase tracking-wider text-secondary border border-surface-container"
                  >
                    #{player}
                  </span>
                ))}
              </div>
            )}
          </div>
        </header>

        {/* 커버 */}
        {post.cover && (
          <div className="w-full max-w-[1000px] mx-auto px-4 mb-12">
            <div className="relative w-full aspect-[16/9] overflow-hidden rounded-lg bg-surface-container-low">
              <Image
                src={post.cover}
                alt={`${post.title} 커버 이미지`}
                fill
                className="object-cover"
                style={{ objectPosition: post.coverPosition || '50% 50%' }}
                unoptimized
              />
            </div>
          </div>
        )}

        {/* 본문 */}
        {post.body && (
          <article className="max-w-[680px] mx-auto px-4 mb-14">
            <MarkdownBody content={post.body} />
          </article>
        )}

        {/* 사진 */}
        {post.photos.length > 0 && (
          <section className="max-w-[1000px] mx-auto px-4">
            <div className="flex items-center gap-3 mb-6">
              <span className="type-label-bold uppercase tracking-widest text-secondary">사진</span>
              <span className="type-label-bold text-secondary opacity-50">{post.photos.length}장</span>
              <div className="flex-1 h-px bg-surface-container" />
            </div>
            <PostGallery photos={post.photos} title={post.title} />
          </section>
        )}
      </main>
    </>
  );
}
