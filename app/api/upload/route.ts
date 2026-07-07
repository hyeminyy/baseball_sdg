import { NextRequest, NextResponse } from 'next/server';
import { put } from '@vercel/blob';
import sharp from 'sharp';
import fs from 'fs';
import path from 'path';

async function toWebp(buffer: Buffer): Promise<Buffer> {
  return sharp(buffer)
    .resize(2048, 2048, { fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 85 })
    .toBuffer();
}

export async function POST(req: NextRequest) {
  const formData = await req.formData();
  const files = formData.getAll('files') as File[];
  const slug = (formData.get('slug') as string) || 'uploads';

  const useBlob = !!process.env.BLOB_READ_WRITE_TOKEN;
  const savedPaths: string[] = [];

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const ext = path.extname(file.name).toLowerCase();
    const base = path.basename(file.name, path.extname(file.name));
    const isSvg = ext === '.svg';

    const inputBuffer = Buffer.from(await file.arrayBuffer());
    const outputBuffer = isSvg ? inputBuffer : await toWebp(inputBuffer);
    const filename = isSvg ? file.name : `${base}.webp`;
    const contentType = isSvg ? 'image/svg+xml' : 'image/webp';

    if (useBlob) {
      const blob = await put(`photos/${slug}/${filename}`, outputBuffer, {
        access: 'public',
        contentType,
        addRandomSuffix: true,
      });
      savedPaths.push(blob.url);
    } else {
      const uploadDir = path.join(process.cwd(), 'public', 'photos', slug);
      fs.mkdirSync(uploadDir, { recursive: true });

      let outName = filename;
      let filePath = path.join(uploadDir, outName);
      if (fs.existsSync(filePath)) {
        outName = isSvg
          ? `${base}-${Date.now()}-${i}${ext}`
          : `${base}-${Date.now()}-${i}.webp`;
        filePath = path.join(uploadDir, outName);
      }

      fs.writeFileSync(filePath, outputBuffer);
      savedPaths.push(`/photos/${slug}/${outName}`);
    }
  }

  return NextResponse.json({ paths: savedPaths });
}
