'use client';

import { useRouter } from 'next/navigation';

export default function LogoutButton() {
  const router = useRouter();

  const logout = async () => {
    await fetch('/api/admin-auth', { method: 'DELETE' });
    router.push('/admin/login');
    router.refresh();
  };

  return (
    <button
      onClick={logout}
      className="px-3 py-1.5 rounded text-[11px] font-bold text-secondary bg-surface-container-low hover:bg-surface-container transition-colors"
    >
      로그아웃
    </button>
  );
}
