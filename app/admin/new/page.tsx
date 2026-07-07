import Link from 'next/link';
import PostForm from '@/components/PostForm';

export default function NewPostPage() {
  return (
    <div className="min-h-screen bg-surface p-6 md:p-10">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <Link href="/admin" className="text-secondary hover:text-primary transition-colors text-[13px]">
            ← 목록
          </Link>
          <span className="text-surface-container-high">/</span>
          <h1 className="text-[22px] font-bold text-primary">새 포스트</h1>
        </div>
        <PostForm mode="new" />
      </div>
    </div>
  );
}
