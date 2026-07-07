'use client';

import { useState, useRef, useCallback } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';

interface PostData {
  slug: string;
  title: string;
  date: string;
  stadium: string;
  players: string[];
  cover: string;
  coverPosition?: string;
  photos: string[];
  body: string;
}


interface Props {
  initial?: PostData;
  mode: 'new' | 'edit';
}

export default function PostForm({ initial, mode }: Props) {
  const router = useRouter();
  const today = new Date().toISOString().split('T')[0];
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dragIdxRef = useRef<number | null>(null);

  const [slug, setSlug] = useState(initial?.slug ?? '');
  const [title, setTitle] = useState(initial?.title ?? '');
  const [date, setDate] = useState(initial?.date ?? today);
  const [stadium, setStadium] = useState(initial?.stadium ?? '');
  const [players, setPlayers] = useState<string[]>(initial?.players ?? []);
  const [playerInput, setPlayerInput] = useState('');
  const [body, setBody] = useState(initial?.body ?? '');

  // 커버와 사진 목록 통합 — cover path로 어느 사진이 커버인지 추적
  const initPhotos = (() => {
    if (!initial) return [];
    // 기존 커버가 photos 배열에 없으면 맨 앞에 추가
    if (initial.cover && !initial.photos.includes(initial.cover)) {
      return [initial.cover, ...initial.photos];
    }
    return initial.photos;
  })();
  const [photos, setPhotos] = useState<string[]>(initPhotos);
  const [coverPhoto, setCoverPhoto] = useState<string>(initial?.cover ?? '');
  const [coverPosition, setCoverPosition] = useState<string>(initial?.coverPosition ?? 'center');

  // 실제 커버: ★로 명시 지정한 경우에만
  const effectiveCover = coverPhoto && photos.includes(coverPhoto) ? coverPhoto : '';

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [dropOver, setDropOver] = useState(false);

  /* ── 클라이언트 리사이즈 (Vercel 4.5MB 제한 우회) ── */
  const resizeToWebp = (file: File): Promise<Blob> =>
    new Promise((resolve) => {
      if (file.type === 'image/svg+xml') { resolve(file); return; }
      const img = new window.Image();
      const url = URL.createObjectURL(file);
      img.onload = () => {
        const MAX = 2048;
        let { width, height } = img;
        if (width > MAX || height > MAX) {
          if (width >= height) { height = Math.round(height * MAX / width); width = MAX; }
          else { width = Math.round(width * MAX / height); height = MAX; }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width; canvas.height = height;
        canvas.getContext('2d')!.drawImage(img, 0, 0, width, height);
        URL.revokeObjectURL(url);
        canvas.toBlob((b) => resolve(b!), 'image/webp', 0.85);
      };
      img.src = url;
    });

  /* ── 업로드 (파일 1장씩 전송 — Vercel 4.5MB 제한 우회) ── */
  const upload = useCallback(async (files: FileList) => {
    const targetSlug = slug || 'uploads';
    setUploading(true);
    setError('');
    try {
      const allPaths: string[] = [];
      for (const file of Array.from(files)) {
        const blob = await resizeToWebp(file);
        const name = file.type === 'image/svg+xml'
          ? file.name
          : file.name.replace(/\.[^.]+$/, '.webp');
        const fd = new FormData();
        fd.append('files', blob, name);
        fd.append('slug', targetSlug);
        const res = await fetch('/api/upload', { method: 'POST', body: fd });
        const { paths, error: e } = await res.json();
        if (e) throw new Error(e);
        allPaths.push(...paths);
      }
      setPhotos((prev) => [...prev, ...allPaths]);
    } catch {
      setError('업로드에 실패했습니다');
    } finally {
      setUploading(false);
    }
  }, [slug, photos.length, coverPhoto]);

  /* ── 드래그 앤 드롭 (사진 업로드) ── */
  const onAreaDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDropOver(false);
    if (e.dataTransfer.files.length) upload(e.dataTransfer.files);
  };

  /* ── 사진 순서 변경 (드래그) ── */
  const onPhotoDragStart = (i: number) => { dragIdxRef.current = i; };
  const onPhotoDragOver = (e: React.DragEvent, i: number) => {
    e.preventDefault();
    const from = dragIdxRef.current;
    if (from === null || from === i) return;
    setPhotos((prev) => {
      const arr = [...prev];
      const [item] = arr.splice(from, 1);
      arr.splice(i, 0, item);
      return arr;
    });
    dragIdxRef.current = i;
  };
  const onPhotoDragEnd = () => { dragIdxRef.current = null; };

  /* ── 선수 ── */
  const addPlayer = () => {
    const name = playerInput.trim();
    if (name) { setPlayers((p) => [...p, name]); setPlayerInput(''); }
  };

  /* ── 저장 ── */
  const save = async () => {
    if (!slug || !title || !date || !stadium) {
      setError('슬러그 · 제목 · 날짜 · 구장은 필수입니다');
      return;
    }
    setSaving(true);
    setError('');
    const payload = { slug, title, date, stadium, players, cover: effectiveCover, coverPosition, photos, body };
    try {
      const res = await fetch(
        mode === 'new' ? '/api/posts' : `/api/posts/${slug}`,
        { method: mode === 'new' ? 'POST' : 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) },
      );
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? '저장 실패');
      router.push('/admin');
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : '저장 실패');
    } finally {
      setSaving(false);
    }
  };

  const inp = 'w-full border border-surface-container rounded-lg px-3.5 py-2.5 text-[15px] bg-white focus:outline-none focus:border-primary transition-colors';

  return (
    <div className="space-y-5">
      {error && (
        <div className="p-3 bg-error-container text-on-error-container rounded-lg text-[13px]">{error}</div>
      )}

      {/* ── Row 1: 슬러그 + 제목 ── */}
      <div className={mode === 'new' ? 'grid grid-cols-2 gap-4' : ''}>
        {mode === 'new' && (
          <F label="URL 슬러그 *" hint="영문·숫자·하이픈">
            <input
              className={inp}
              value={slug}
              onChange={(e) => setSlug(e.target.value.replace(/[^a-z0-9-]/g, ''))}
              placeholder="sajik-2026-july"
            />
          </F>
        )}
        <F label="제목 *">
          <input className={inp} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="사직의 황혼" />
        </F>
      </div>

      {/* ── Row 2: 날짜 + 구장 ── */}
      <div className="grid grid-cols-2 gap-4">
        <F label="날짜 *">
          <input type="date" className={inp} value={date} onChange={(e) => setDate(e.target.value)} />
        </F>
        <F label="구장 *">
          <input className={inp} value={stadium} onChange={(e) => setStadium(e.target.value)} placeholder="사직야구장" />
        </F>
      </div>

      {/* ── Row 3: 선수 ── */}
      <F label="선수" hint="Enter로 추가">
        <div className="flex gap-2">
          <input
            className={`${inp} flex-1`}
            value={playerInput}
            onChange={(e) => setPlayerInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addPlayer(); } }}
            placeholder="신동건"
          />
          <button onClick={addPlayer} className="px-4 py-2.5 bg-surface-container-low rounded-lg text-[12px] font-bold text-secondary hover:bg-surface-container transition-colors">
            추가
          </button>
        </div>
        {players.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-2">
            {players.map((p, i) => (
              <span key={i} className="flex items-center gap-1.5 bg-surface-container-low border border-surface-container px-3 py-1 rounded-full text-[12px] font-bold text-secondary">
                #{p}
                <button onClick={() => setPlayers(players.filter((_, j) => j !== i))} className="hover:text-primary">×</button>
              </span>
            ))}
          </div>
        )}
      </F>

      {/* ── 사진 (커버 통합) ── */}
      <F
        label={`사진${photos.length > 0 ? ` (${photos.length}장)` : ''}`}
        hint="★ 눌러서 커버 지정 · 드래그로 순서 변경"
      >
        {/* 업로드 영역 */}
        <div
          onClick={() => fileInputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setDropOver(true); }}
          onDragLeave={() => setDropOver(false)}
          onDrop={onAreaDrop}
          className={`border-2 border-dashed rounded-lg text-center cursor-pointer transition-colors py-5 ${
            dropOver ? 'border-primary bg-primary/5' : 'border-surface-container hover:border-primary/40'
          }`}
        >
          <p className="text-[14px] text-secondary">
            {uploading ? '업로드 중...' : '클릭 또는 드래그 — 한번에 여러 장 선택 가능'}
          </p>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => e.target.files && upload(e.target.files)}
        />

        {/* ── 커버 크롭 피커 (커버 지정 시 표시) ── */}
        {effectiveCover && (
          <div className="mt-3 flex gap-3">
            {/* 좌: 전체 이미지 — 클릭으로 기준점 지정 */}
            <div
              className="relative flex-1 rounded-lg overflow-hidden cursor-crosshair select-none bg-surface-container-low"
              style={{ aspectRatio: '3/2' }}
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const x = ((e.clientX - rect.left) / rect.width * 100).toFixed(1);
                const y = ((e.clientY - rect.top) / rect.height * 100).toFixed(1);
                setCoverPosition(`${x}% ${y}%`);
              }}
            >
              <Image
                src={effectiveCover}
                alt="기준점 선택"
                fill
                className="object-cover pointer-events-none"
                unoptimized
              />
              {/* 3분할 가이드 */}
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  backgroundImage:
                    'linear-gradient(rgba(255,255,255,0.2) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.2) 1px,transparent 1px)',
                  backgroundSize: '33.33% 33.33%',
                }}
              />
              <FocalDot position={coverPosition} />
              {/* 힌트 */}
              <span className="absolute bottom-2 left-1/2 -translate-x-1/2 bg-black/50 text-white text-[10px] px-2 py-0.5 rounded-full pointer-events-none">
                클릭해서 기준점 지정
              </span>
            </div>

            {/* 우: 미리보기 두 종류 */}
            <div className="shrink-0 w-28 flex flex-col gap-3">
              {/* 갤러리 카드 4:5 */}
              <div className="flex flex-col gap-1">
                <p className="text-[10px] font-bold uppercase tracking-wider text-secondary text-center">갤러리 카드</p>
                <div
                  className="relative w-full rounded-lg overflow-hidden bg-surface-container-low"
                  style={{ aspectRatio: '4/5' }}
                >
                  <Image
                    src={effectiveCover}
                    alt="카드 미리보기"
                    fill
                    className="object-cover pointer-events-none"
                    style={{ objectPosition: coverPosition || '50% 50%' }}
                    unoptimized
                  />
                </div>
              </div>
              {/* 커버 / 히어로 16:9 */}
              <div className="flex flex-col gap-1">
                <p className="text-[10px] font-bold uppercase tracking-wider text-secondary text-center">커버</p>
                <div
                  className="relative w-full rounded-lg overflow-hidden bg-surface-container-low"
                  style={{ aspectRatio: '16/9' }}
                >
                  <Image
                    src={effectiveCover}
                    alt="커버 미리보기"
                    fill
                    className="object-cover pointer-events-none"
                    style={{ objectPosition: coverPosition || '50% 50%' }}
                    unoptimized
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── 사진 그리드 ── */}
        {photos.length > 0 && (
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 mt-3">
            {photos.map((src, i) => {
              const isCover = src === effectiveCover;
              return (
                <div
                  key={`${src}-${i}`}
                  draggable
                  onDragStart={() => onPhotoDragStart(i)}
                  onDragOver={(e) => onPhotoDragOver(e, i)}
                  onDragEnd={onPhotoDragEnd}
                  className="relative aspect-square rounded-lg overflow-hidden group cursor-grab active:cursor-grabbing bg-surface-container-low"
                >
                  <Image
                    src={src}
                    alt={`사진 ${i + 1}`}
                    fill
                    className="object-cover select-none"
                    style={isCover ? { objectPosition: coverPosition || '50% 50%' } : undefined}
                    unoptimized
                    draggable={false}
                  />

                  {/* 어두운 오버레이 */}
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors pointer-events-none" />

                  {/* 순번 배지 */}
                  <span className="absolute top-1.5 left-1.5 bg-black/60 text-white text-[11px] font-bold min-w-[20px] h-5 px-1 rounded-full flex items-center justify-center">
                    {i + 1}
                  </span>

                  {/* ★ 커버 지정 */}
                  <button
                    onClick={(e) => { e.stopPropagation(); setCoverPhoto(isCover ? '' : src); if (!isCover) setCoverPosition('50% 50%'); }}
                    title={isCover ? '커버 해제' : '커버로 지정'}
                    className={`absolute top-1.5 right-1.5 w-6 h-6 rounded-full flex items-center justify-center text-[13px] transition-all ${
                      isCover
                        ? 'bg-amber-400 text-black opacity-100'
                        : 'bg-black/50 text-white/70 opacity-0 group-hover:opacity-100 hover:text-white'
                    }`}
                  >
                    ★
                  </button>

                  {/* 커버 테두리 */}
                  {isCover && (
                    <div className="absolute inset-0 rounded-lg ring-2 ring-amber-400 pointer-events-none" />
                  )}

                  {/* 삭제 */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setPhotos(photos.filter((_, j) => j !== i));
                      if (isCover) setCoverPhoto('');
                    }}
                    className="absolute bottom-1.5 right-1.5 bg-black/60 text-white w-5 h-5 rounded-full text-[11px] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/80"
                  >
                    ×
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </F>

      {/* ── 본문 ── */}
      <F label="본문" hint="마크다운 지원">
        <textarea
          className={`${inp} resize-y font-mono text-[14px] leading-relaxed`}
          rows={7}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="촬영 후기나 메모..."
        />
      </F>

      {/* 미리보기 + 저장 */}
      <div className="flex gap-3">
        <button
          type="button"
          onClick={() => {
            const payload = { slug, title, date, stadium, players, cover: effectiveCover, coverPosition, photos, body };
            sessionStorage.setItem('preview_post', JSON.stringify(payload));
            window.open('/preview', '_blank');
          }}
          className="flex-1 border border-surface-container text-secondary py-3.5 rounded-lg text-[13px] font-bold uppercase tracking-wider hover:border-primary hover:text-primary transition-colors"
        >
          미리보기
        </button>
        <button
          onClick={save}
          disabled={saving || uploading}
          className="flex-1 bg-primary text-white py-3.5 rounded-lg text-[13px] font-bold uppercase tracking-wider hover:opacity-90 transition-opacity disabled:opacity-40"
        >
          {saving ? '저장 중...' : mode === 'new' ? '게시하기' : '수정 저장'}
        </button>
      </div>
    </div>
  );
}

function F({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline gap-2">
        <label className="text-[11px] font-bold uppercase tracking-wider text-secondary">{label}</label>
        {hint && <span className="text-[11px] text-secondary/50">{hint}</span>}
      </div>
      {children}
    </div>
  );
}

function FocalDot({ position }: { position: string }) {
  const parts = position ? position.split(' ') : ['50%', '50%'];
  const x = parts[0] ?? '50%';
  const y = parts[1] ?? '50%';
  return (
    <div
      className="absolute pointer-events-none"
      style={{ left: x, top: y, transform: 'translate(-50%, -50%)' }}
    >
      {/* 바깥 원 */}
      <div className="w-6 h-6 rounded-full border-2 border-white shadow-[0_0_0_1.5px_rgba(0,0,0,0.6)]" />
      {/* 수평선 */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-px bg-white/80 shadow-sm" />
      {/* 수직선 */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-px h-8 bg-white/80 shadow-sm" />
    </div>
  );
}
