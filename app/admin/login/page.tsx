'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();
  const [id, setId] = useState('');
  const [pw, setPw] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/admin-auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, password: pw }),
      });
      if (res.ok) {
        router.push('/admin');
        router.refresh();
      } else {
        const json = await res.json();
        setError(json.error);
      }
    } catch {
      setError('오류가 발생했습니다');
    } finally {
      setLoading(false);
    }
  };

  const inp = 'w-full border border-surface-container rounded-lg px-4 py-3 text-[15px] bg-white focus:outline-none focus:border-primary transition-colors';

  return (
    <div className="min-h-screen bg-surface flex items-center justify-center px-4">
      <div className="w-full max-w-xs">
        <h1 className="text-[26px] font-extrabold text-primary text-center mb-8 tracking-tight">
          관리자
        </h1>
        <form onSubmit={handleSubmit} className="space-y-3">
          {error && (
            <p className="text-[13px] text-error text-center">{error}</p>
          )}
          <input
            type="text"
            placeholder="아이디"
            value={id}
            onChange={(e) => setId(e.target.value)}
            className={inp}
            autoFocus
          />
          <input
            type="password"
            placeholder="비밀번호"
            value={pw}
            onChange={(e) => setPw(e.target.value)}
            className={inp}
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary text-white py-3 rounded-lg text-[13px] font-bold uppercase tracking-wider hover:opacity-90 transition-opacity disabled:opacity-40 mt-1"
          >
            {loading ? '로그인 중...' : '로그인'}
          </button>
        </form>
      </div>
    </div>
  );
}
