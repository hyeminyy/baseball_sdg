import { getAllPosts } from '@/lib/posts';
import GalleryGrid from '@/components/GalleryGrid';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '갤러리 — Field Frame',
  description: '야구장 사진 갤러리',
  openGraph: {
    title: '갤러리 — Field Frame',
    description: '야구장 사진 갤러리',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: '갤러리 — Field Frame',
    description: '야구장 사진 갤러리',
  },
};

export default function GalleryPage() {
  const posts = getAllPosts();
  const newPostUrl = process.env.NEXT_PUBLIC_NEW_POST_URL;

  return (
    <main className="pt-24 pb-16 px-4 md:px-16 max-w-[1200px] mx-auto">
      <GalleryGrid posts={posts} newPostUrl={newPostUrl} />
    </main>
  );
}
