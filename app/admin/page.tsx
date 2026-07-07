import Link from 'next/link';
import { getAllPosts } from '@/lib/posts';
import LogoutButton from './LogoutButton';
import DeleteButton from './DeleteButton';

export const dynamic = 'force-dynamic';

export default function AdminDashboard() {
  const posts = getAllPosts();

  return (
    <div className="min-h-screen bg-surface p-6 md:p-10">
      <div className="max-w-2xl mx-auto">
        {/* 헤더 */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-[28px] font-extrabold tracking-tight text-primary">관리자</h1>
            <p className="text-[13px] text-secondary mt-0.5">포스트 {posts.length}개</p>
          </div>
          <div className="flex items-center gap-2">
            <LogoutButton />
            <Link
              href="/admin/editor"
              className="border border-surface-container text-secondary px-4 py-2.5 rounded-lg text-[12px] font-bold uppercase tracking-wider hover:border-primary hover:text-primary transition-colors"
            >
              로고 편집기
            </Link>
            <Link
              href="/admin/new"
              className="bg-primary text-white px-5 py-2.5 rounded-lg text-[12px] font-bold uppercase tracking-wider hover:opacity-90 transition-opacity"
            >
              + 새 포스트
            </Link>
          </div>
        </div>

        {/* 포스트 목록 */}
        {posts.length === 0 ? (
          <div className="text-center py-24 text-secondary">
            <p className="text-[16px] mb-3">포스트가 없습니다</p>
            <Link href="/admin/new" className="text-primary underline underline-offset-2 text-[14px]">
              첫 포스트 작성하기
            </Link>
          </div>
        ) : (
          <div className="space-y-2">
            {posts.map((post) => (
              <div
                key={post.slug}
                className="flex items-center justify-between gap-4 p-4 bg-white rounded-lg border border-surface-container hover:shadow-[0_2px_12px_rgba(0,0,0,0.06)] transition-shadow"
              >
                <div className="min-w-0">
                  <p className="font-bold text-on-surface truncate">{post.title || post.slug}</p>
                  <p className="text-[12px] text-secondary mt-0.5">
                    {post.stadium} · {post.date} · 사진 {post.photos.length}장
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <Link
                    href={`/posts/${post.slug}`}
                    target="_blank"
                    className="px-3 py-1.5 rounded text-[11px] font-bold text-secondary bg-surface-container-low hover:bg-surface-container transition-colors"
                  >
                    보기
                  </Link>
                  <Link
                    href={`/admin/edit/${post.slug}`}
                    className="px-3 py-1.5 rounded text-[11px] font-bold text-secondary bg-surface-container-low hover:bg-surface-container transition-colors"
                  >
                    수정
                  </Link>
                  <DeleteButton slug={post.slug} />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 블로그로 */}
        <div className="mt-8 text-center">
          <Link href="/" className="text-[12px] text-secondary hover:text-primary transition-colors">
            ← 블로그로 돌아가기
          </Link>
        </div>
      </div>
    </div>
  );
}

