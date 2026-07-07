import Link from 'next/link';
import type { Profile } from '@/lib/types';

interface FooterProps {
  profile: Profile;
}

const CURRENT_YEAR = new Date().getFullYear();

export default function Footer({ profile }: FooterProps) {
  return (
    <footer className="w-full py-6 px-4 md:px-16 flex flex-col md:flex-row justify-between items-center gap-4 bg-surface border-t border-surface-container-high">
      <span className="type-label-bold text-primary">{profile.siteName}</span>
      <p className="type-caption text-secondary" suppressHydrationWarning>
        © {CURRENT_YEAR} {profile.siteName}. All rights reserved.
      </p>
      <div className="flex gap-6">
        <Link
          href={`https://instagram.com/${profile.instagram}`}
          target="_blank"
          rel="noopener noreferrer"
          className="type-caption text-secondary hover:text-primary transition-colors"
        >
          Instagram
        </Link>
        <Link
          href={`mailto:${profile.email}`}
          className="type-caption text-secondary hover:text-primary transition-colors"
        >
          Contact
        </Link>
      </div>
    </footer>
  );
}
