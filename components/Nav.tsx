'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

interface NavProps {
  siteName: string;
}

const links = [
  { href: '/', label: '홈' },
  { href: '/gallery', label: '갤러리' },
  { href: '/about', label: '정보' },
];

export default function Nav({ siteName }: NavProps) {
  const pathname = usePathname();
  const isHome = pathname === '/';
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    if (!isHome) return;
    const onScroll = () => setScrolled(window.scrollY > 50);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      setScrolled(false); // 홈을 떠날 때 cleanup에서 초기화
    };
  }, [isHome]);

  const showSolid = !isHome || scrolled;

  return (
    <header
      className={[
        'fixed top-0 left-0 w-full z-50 transition-all duration-500',
        showSolid
          ? 'bg-surface/95 backdrop-blur-md border-b border-surface-container shadow-[0_4px_20px_rgba(0,0,0,0.04)] py-3'
          : 'bg-transparent py-4',
      ].join(' ')}
    >
      <div className="max-w-[1200px] mx-auto px-4 md:px-16 flex items-center justify-between">
        {/* Logo */}
        <Link
          href="/"
          className={[
            'type-headline-lg tracking-tight transition-colors duration-300',
            showSolid ? 'text-primary' : 'text-white',
          ].join(' ')}
        >
          {siteName}
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-6">
          {links.map(({ href, label }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={[
                  'type-label-bold uppercase tracking-wider transition-colors duration-300 pb-1',
                  active
                    ? showSolid
                      ? 'text-primary border-b-2 border-primary'
                      : 'text-white border-b-2 border-white'
                    : showSolid
                    ? 'text-secondary hover:text-primary'
                    : 'text-white/70 hover:text-white',
                ].join(' ')}
              >
                {label}
              </Link>
            );
          })}
        </nav>

        {/* Mobile hamburger — simple inline links */}
        <nav className="flex md:hidden items-center gap-4">
          {links.map(({ href, label }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={[
                  'type-label-bold text-[10px] uppercase tracking-wider transition-colors',
                  active
                    ? showSolid
                      ? 'text-primary'
                      : 'text-white'
                    : showSolid
                    ? 'text-secondary'
                    : 'text-white/60',
                ].join(' ')}
              >
                {label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
