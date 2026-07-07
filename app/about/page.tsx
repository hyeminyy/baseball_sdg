import Image from 'next/image';
import Link from 'next/link';
import { getProfile } from '@/lib/posts';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '정보 — Field Frame',
  description: '야구장 사진 블로그 Field Frame 소개',
  openGraph: {
    title: '정보 — Field Frame',
    description: '야구장 사진 블로그 Field Frame 소개',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: '정보 — Field Frame',
    description: '야구장 사진 블로그 Field Frame 소개',
  },
};

export default function AboutPage() {
  const profile = getProfile();

  return (
    <main className="flex-grow pt-32 pb-16 px-4">
      <div className="max-w-[640px] mx-auto text-center">
        {/* Profile photo */}
        <div className="inline-block mb-6">
          <div className="relative w-32 h-32 md:w-40 md:h-40 rounded-full overflow-hidden border border-surface-container mx-auto">
            <Image
              src={profile.avatar}
              alt={`${profile.name} 프로필 사진`}
              fill
              className="object-cover"
              sizes="160px"
              unoptimized={profile.avatar.endsWith('.svg')}
            />
          </div>
        </div>

        {/* Name & tagline */}
        <h1 className="type-headline-xl text-primary mb-2">{profile.name}</h1>
        <p className="type-label-bold uppercase tracking-widest text-secondary mb-6">
          {profile.tagline}
        </p>

        {/* Bio */}
        <div className="max-w-md mx-auto mb-10">
          <p className="type-body-md text-on-surface-variant leading-relaxed">{profile.bio}</p>
        </div>

        {/* Info list */}
        <section
          className="border-t border-surface-container pt-6 max-w-xs mx-auto"
          aria-label="연락처 정보"
        >
          <div className="space-y-6">
            {/* Instagram */}
            <div className="flex items-center justify-center gap-4 group">
              <div className="w-10 h-10 flex items-center justify-center rounded-full bg-surface-container group-hover:bg-primary transition-colors duration-300">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="text-secondary group-hover:text-white transition-colors"
                  aria-hidden="true"
                >
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
                  <circle cx="12" cy="12" r="4"/>
                  <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/>
                </svg>
              </div>
              <div className="text-left">
                <p className="type-label-bold text-secondary uppercase text-[10px]">Instagram</p>
                <Link
                  href={`https://instagram.com/${profile.instagram}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="type-body-md text-primary hover:underline underline-offset-2"
                >
                  @{profile.instagram}
                </Link>
              </div>
            </div>

            {/* Email */}
            <div className="flex items-center justify-center gap-4 group">
              <div className="w-10 h-10 flex items-center justify-center rounded-full bg-surface-container group-hover:bg-primary transition-colors duration-300">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="text-secondary group-hover:text-white transition-colors"
                  aria-hidden="true"
                >
                  <rect x="2" y="4" width="20" height="16" rx="2"/>
                  <polyline points="2,4 12,13 22,4"/>
                </svg>
              </div>
              <div className="text-left">
                <p className="type-label-bold text-secondary uppercase text-[10px]">Email</p>
                <Link
                  href={`mailto:${profile.email}`}
                  className="type-body-md text-primary hover:underline underline-offset-2"
                >
                  {profile.email}
                </Link>
              </div>
            </div>

            {/* Location */}
            <div className="flex items-center justify-center gap-4 group">
              <div className="w-10 h-10 flex items-center justify-center rounded-full bg-surface-container group-hover:bg-primary transition-colors duration-300">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="text-secondary group-hover:text-white transition-colors"
                  aria-hidden="true"
                >
                  <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/>
                  <circle cx="12" cy="9" r="2.5"/>
                </svg>
              </div>
              <div className="text-left">
                <p className="type-label-bold text-secondary uppercase text-[10px]">Location</p>
                <p className="type-body-md text-primary">{profile.location}</p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
