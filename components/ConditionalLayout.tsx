'use client';

import { usePathname } from 'next/navigation';
import Nav from './Nav';
import Footer from './Footer';
import type { Profile } from '@/lib/types';

interface Props {
  children: React.ReactNode;
  profile: Profile;
}

export default function ConditionalLayout({ children, profile }: Props) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith('/admin');

  if (isAdmin) return <>{children}</>;

  return (
    <>
      <Nav siteName={profile.siteName} />
      <div className="flex-1 flex flex-col">{children}</div>
      <Footer profile={profile} />
    </>
  );
}
