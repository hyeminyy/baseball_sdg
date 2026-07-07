import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { isGitHubMode, upsertFile, deleteFile } from '@/lib/github';

const postsDir = path.join(process.cwd(), 'content', 'posts');

type Ctx = { params: Promise<{ slug: string }> };

export async function GET(_req: NextRequest, { params }: Ctx) {
  const { slug } = await params;
  const filePath = path.join(postsDir, `${slug}.json`);
  if (!fs.existsSync(filePath))
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  const raw = fs.readFileSync(filePath, 'utf-8');
  return NextResponse.json({ ...JSON.parse(raw), slug });
}

export async function PUT(req: NextRequest, { params }: Ctx) {
  const { slug } = await params;
  const { slug: _s, ...data } = await req.json();
  const content = JSON.stringify(data, null, 2);

  if (isGitHubMode()) {
    try {
      await upsertFile(`content/posts/${slug}.json`, content, `post: update ${slug}`);
      return NextResponse.json({ success: true });
    } catch (e) {
      return NextResponse.json({ error: (e as Error).message }, { status: 500 });
    }
  }

  fs.writeFileSync(path.join(postsDir, `${slug}.json`), content, 'utf-8');
  return NextResponse.json({ success: true });
}

export async function DELETE(_req: NextRequest, { params }: Ctx) {
  const { slug } = await params;

  if (isGitHubMode()) {
    try {
      await deleteFile(`content/posts/${slug}.json`, `post: delete ${slug}`);
      return NextResponse.json({ success: true });
    } catch (e) {
      return NextResponse.json({ error: (e as Error).message }, { status: 500 });
    }
  }

  const filePath = path.join(postsDir, `${slug}.json`);
  if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  return NextResponse.json({ success: true });
}
