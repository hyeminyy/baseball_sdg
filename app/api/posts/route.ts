import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { isGitHubMode, upsertFile } from '@/lib/github';

const postsDir = path.join(process.cwd(), 'content', 'posts');

export async function GET() {
  const files = fs.readdirSync(postsDir).filter((f) => f.endsWith('.json'));
  const posts = files
    .map((file) => {
      const slug = file.replace(/\.json$/, '');
      const raw = fs.readFileSync(path.join(postsDir, file), 'utf-8');
      return { ...JSON.parse(raw), slug };
    })
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  return NextResponse.json(posts);
}

export async function POST(req: NextRequest) {
  const { slug, ...data } = await req.json();
  if (!slug) return NextResponse.json({ error: 'slug required' }, { status: 400 });

  const content = JSON.stringify(data, null, 2);

  if (isGitHubMode()) {
    try {
      await upsertFile(`content/posts/${slug}.json`, content, `post: add ${slug}`);
      return NextResponse.json({ success: true, slug });
    } catch (e) {
      return NextResponse.json({ error: (e as Error).message }, { status: 500 });
    }
  }

  // 로컬 개발: 파일시스템
  const filePath = path.join(postsDir, `${slug}.json`);
  if (fs.existsSync(filePath))
    return NextResponse.json({ error: '이미 존재하는 슬러그입니다' }, { status: 409 });
  fs.writeFileSync(filePath, content, 'utf-8');
  return NextResponse.json({ success: true, slug });
}
