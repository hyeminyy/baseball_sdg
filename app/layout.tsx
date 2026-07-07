import type { Metadata } from 'next';
import { Hanken_Grotesk } from 'next/font/google';
import './globals.css';
import ConditionalLayout from '@/components/ConditionalLayout';
import { getProfile } from '@/lib/posts';

const hankenGrotesk = Hanken_Grotesk({
  subsets: ['latin'],
  weight: ['400', '700', '800'],
  variable: '--font-hanken-grotesk',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_BASE_URL ?? 'http://localhost:3000'),
  title: 'Field Frame | 야구장 사진 블로그',
  description: '야구장에서 포착한 찰나의 순간들을 기록합니다.',
  openGraph: {
    title: 'Field Frame | 야구장 사진 블로그',
    description: '야구장에서 포착한 찰나의 순간들을 기록합니다.',
    siteName: 'Field Frame',
    locale: 'ko_KR',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Field Frame | 야구장 사진 블로그',
    description: '야구장에서 포착한 찰나의 순간들을 기록합니다.',
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const profile = getProfile();

  return (
    <html lang="ko" className={hankenGrotesk.variable} suppressHydrationWarning>
      <body className="min-h-screen flex flex-col bg-background text-on-background">
        <ConditionalLayout profile={profile}>{children}</ConditionalLayout>
      </body>
    </html>
  );
}
