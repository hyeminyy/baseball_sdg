import fs from 'fs';
import path from 'path';
import type { Post, PostWithSlug, Profile } from './types';
export { formatDate, formatDateShort } from './format';

const postsDir = path.join(process.cwd(), 'content', 'posts');
const profilePath = path.join(process.cwd(), 'content', 'profile.json');

// Decap CMS가 list+field 위젯으로 [{photo: "..."}, ...] 형태로 저장하므로
// 기존 string[] 형태와 모두 지원하도록 정규화
function toStringArray(
  arr: unknown[],
  key: string
): string[] {
  return arr.map((item) =>
    typeof item === 'string' ? item : (item as Record<string, string>)[key] ?? ''
  );
}

function normalizePost(raw: Post, slug: string): PostWithSlug {
  return {
    ...raw,
    slug,
    players: toStringArray(raw.players as unknown[], 'player'),
    photos: toStringArray(raw.photos as unknown[], 'photo'),
  };
}

export function getAllPosts(): PostWithSlug[] {
  const files = fs.readdirSync(postsDir).filter((f) => f.endsWith('.json'));
  const posts = files.map((file) => {
    const slug = file.replace(/\.json$/, '');
    const raw = fs.readFileSync(path.join(postsDir, file), 'utf-8');
    return normalizePost(JSON.parse(raw) as Post, slug);
  });
  return posts.sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
}

export function getPost(slug: string): PostWithSlug | null {
  const filePath = path.join(postsDir, `${slug}.json`);
  if (!fs.existsSync(filePath)) return null;
  const raw = fs.readFileSync(filePath, 'utf-8');
  return normalizePost(JSON.parse(raw) as Post, slug);
}

export function getProfile(): Profile {
  const raw = fs.readFileSync(profilePath, 'utf-8');
  return JSON.parse(raw) as Profile;
}


export function getAdjacentPosts(slug: string): {
  prev: PostWithSlug | null;
  next: PostWithSlug | null;
} {
  const posts = getAllPosts(); // newest first
  const idx = posts.findIndex((p) => p.slug === slug);
  if (idx === -1) return { prev: null, next: null };
  return {
    prev: posts[idx + 1] ?? null, // older
    next: posts[idx - 1] ?? null, // newer
  };
}
