import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getPost } from '@/lib/posts';
import PostForm from '@/components/PostForm';

interface Props {
  params: Promise<{ slug: string }>;
}

export default async function EditPostPage({ params }: Props) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  return (
    <div className="min-h-screen bg-surface p-6 md:p-10">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <Link href="/admin" className="text-secondary hover:text-primary transition-colors text-[13px]">
            ← 목록
          </Link>
          <span className="text-surface-container-high">/</span>
          <h1 className="text-[22px] font-bold text-primary truncate">{post.title || slug} 수정</h1>
        </div>
        <PostForm
          mode="edit"
          initial={{
            slug: post.slug,
            title: post.title,
            date: post.date,
            stadium: post.stadium,
            players: post.players,
            cover: post.cover,
            photos: post.photos,
            body: post.body,
          }}
        />
      </div>
    </div>
  );
}
