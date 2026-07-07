'use client';

import { useRouter } from 'next/navigation';

export default function DeleteButton({ slug }: { slug: string }) {
  const router = useRouter();

  const handleDelete = async () => {
    if (!confirm(`"${slug}" 포스트를 삭제할까요?`)) return;
    await fetch(`/api/posts/${slug}`, { method: 'DELETE' });
    router.refresh();
  };

  return (
    <button
      onClick={handleDelete}
      className="px-3 py-1.5 rounded text-[11px] font-bold text-error bg-error-container/30 hover:bg-error-container/60 transition-colors"
    >
      삭제
    </button>
  );
}
