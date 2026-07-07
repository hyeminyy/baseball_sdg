import { NextRequest, NextResponse } from 'next/server';
import { put } from '@vercel/blob';
import fs from 'fs';
import path from 'path';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const files = formData.getAll('files') as File[];
    const slug = (formData.get('slug') as string) || 'uploads';

    const useBlob = !!process.env.BLOB_READ_WRITE_TOKEN;
    const savedPaths: string[] = [];

    for (const file of files) {
      const buffer = Buffer.from(await file.arrayBuffer());
      const filename = file.name;

      if (useBlob) {
        const blob = await put(`photos/${slug}/${filename}`, buffer, {
          access: 'public',
          contentType: file.type || 'image/webp',
          addRandomSuffix: true,
        });
        savedPaths.push(blob.url);
      } else {
        const uploadDir = path.join(process.cwd(), 'public', 'photos', slug);
        fs.mkdirSync(uploadDir, { recursive: true });

        let outName = filename;
        let filePath = path.join(uploadDir, outName);
        if (fs.existsSync(filePath)) {
          const ext = path.extname(filename);
          const base = path.basename(filename, ext);
          outName = `${base}-${Date.now()}${ext}`;
          filePath = path.join(uploadDir, outName);
        }

        fs.writeFileSync(filePath, buffer);
        savedPaths.push(`/photos/${slug}/${outName}`);
      }
    }

    return NextResponse.json({ paths: savedPaths });
  } catch (e) {
    console.error('[upload]', e);
    return NextResponse.json(
      { error: (e as Error).message ?? 'upload failed' },
      { status: 500 },
    );
  }
}
