import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { getAllPosts, getPost, getAdjacentPosts, formatDate } from '@/lib/posts';
import PostGallery from '@/components/PostGallery';
import MarkdownBody from '@/components/MarkdownBody';
import type { Metadata } from 'next';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return getAllPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return {};
  const description = `${post.stadium} · ${formatDate(post.date)}`;
  return {
    title: `${post.title} — Field Frame`,
    description,
    openGraph: {
      title: `${post.title} — Field Frame`,
      description,
      images: [{ url: post.cover, width: 1200, height: 675, alt: post.title }],
      type: 'article',
      publishedTime: post.date,
    },
    twitter: {
      card: 'summary_large_image',
      title: `${post.title} — Field Frame`,
      description,
      images: [post.cover],
    },
  };
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();
  const { prev, next } = getAdjacentPosts(slug);

  return (
    <main className="pt-20 pb-20">
      {/* ── 상단 내비 ── */}
      <div className="max-w-[720px] mx-auto px-4 mb-10">
        <Link
          href="/gallery"
          className="inline-flex items-center gap-1.5 type-label-bold uppercase tracking-wider text-secondary hover:text-primary transition-colors"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
            <path d="M9 2 L4 7 L9 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          갤러리로
        </Link>
      </div>

      {/* ── 제목 영역 ── */}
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

      {/* ── 커버 이미지 — 풀 와이드 ── */}
      <div className="w-full max-w-[1000px] mx-auto px-4 mb-12">
        <div className="relative w-full aspect-[16/9] overflow-hidden rounded-lg bg-surface-container-low">
          <Image
            src={post.cover}
            alt={`${post.title} 커버 이미지`}
            fill
            className="object-cover"
            style={{ objectPosition: post.coverPosition || '50% 50%' }}
            priority
            sizes="(max-width: 1000px) 100vw, 1000px"
            unoptimized={post.cover.endsWith('.svg')}
          />
        </div>
      </div>

      {/* ── 본문 — 블로그 읽기 폭 ── */}
      {post.body && (
        <article className="max-w-[680px] mx-auto px-4 mb-14">
          <MarkdownBody content={post.body} />
        </article>
      )}

      {/* ── 사진 섹션 ── */}
      {post.photos.length > 0 && (
        <section className="max-w-[1000px] mx-auto px-4">
          <div className="flex items-center gap-3 mb-6">
            <span className="type-label-bold uppercase tracking-widest text-secondary">
              사진
            </span>
            <span className="type-label-bold text-secondary opacity-50">{post.photos.length}장</span>
            <div className="flex-1 h-px bg-surface-container" />
          </div>
          <PostGallery photos={post.photos} title={post.title} />
        </section>
      )}

      {/* ── 이전 / 다음 ── */}
      {(prev || next) && (
        <nav className="max-w-[720px] mx-auto px-4 mt-16 pt-8 border-t border-surface-container grid grid-cols-2 gap-6">
          {prev ? (
            <Link href={`/posts/${prev.slug}`} className="group flex flex-col gap-1.5">
              <span className="type-label-bold uppercase tracking-widest text-secondary text-[10px] flex items-center gap-1">
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                  <path d="M7.5 2 L3.5 6 L7.5 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                이전
              </span>
              <span className="type-body-md text-primary group-hover:underline underline-offset-2 leading-snug line-clamp-2">
                {prev.title}
              </span>
            </Link>
          ) : <div />}
          {next ? (
            <Link href={`/posts/${next.slug}`} className="group flex flex-col gap-1.5 text-right items-end">
              <span className="type-label-bold uppercase tracking-widest text-secondary text-[10px] flex items-center gap-1">
                다음
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                  <path d="M4.5 2 L8.5 6 L4.5 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </span>
              <span className="type-body-md text-primary group-hover:underline underline-offset-2 leading-snug line-clamp-2">
                {next.title}
              </span>
            </Link>
          ) : <div />}
        </nav>
      )}
    </main>
  );
}
