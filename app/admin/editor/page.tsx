'use client';

import { useRef, useState, useEffect, useCallback } from 'react';
import Link from 'next/link';

/* ── 타입 ── */
interface LogoState {
  x: number;
  y: number;
  width: number;
  opacity: number;
}

/* ── 이미지 로더 ── */
function loadImg(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

/* ── 메인 컴포넌트 ── */
export default function LogoEditorPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [baseImg, setBaseImg] = useState<HTMLImageElement | null>(null);
  const [logoImg, setLogoImg] = useState<HTMLImageElement | null>(null);
  const [logo, setLogo] = useState<LogoState>({ x: 20, y: 20, width: 200, opacity: 0.9 });
  const [savedLogoUrl, setSavedLogoUrl] = useState<string | null>(null);

  const dragging = useRef(false);
  const dragOffset = useRef({ dx: 0, dy: 0 });

  /* 저장된 로고 불러오기 */
  useEffect(() => {
    const url = localStorage.getItem('ff_logo');
    if (url) setSavedLogoUrl(url);
  }, []);

  /* 캔버스 그리기 */
  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !baseImg) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = baseImg.naturalWidth;
    canvas.height = baseImg.naturalHeight;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(baseImg, 0, 0);

    if (logoImg) {
      const aspect = logoImg.naturalHeight / logoImg.naturalWidth || 1;
      const lh = logo.width * aspect;
      ctx.save();
      ctx.globalAlpha = logo.opacity;
      ctx.drawImage(logoImg, logo.x, logo.y, logo.width, lh);
      ctx.restore();
    }
  }, [baseImg, logoImg, logo]);

  useEffect(() => { draw(); }, [draw]);

  /* 파일 → 이미지 */
  const handleBaseFile = async (file: File) => {
    const url = URL.createObjectURL(file);
    const img = await loadImg(url);
    setBaseImg(img);
    // 로고를 우하단 기본값으로 재배치
    setLogo(prev => ({
      ...prev,
      x: img.naturalWidth - prev.width - 40,
      y: img.naturalHeight - prev.width * 0.5 - 40,
    }));
  };

  const handleLogoFile = async (file: File) => {
    const reader = new FileReader();
    reader.onload = async (e) => {
      const dataUrl = e.target?.result as string;
      const img = await loadImg(dataUrl);
      setLogoImg(img);
      localStorage.setItem('ff_logo', dataUrl);
      setSavedLogoUrl(dataUrl);
    };
    reader.readAsDataURL(file);
  };

  const useSavedLogo = async () => {
    if (!savedLogoUrl) return;
    const img = await loadImg(savedLogoUrl);
    setLogoImg(img);
  };

  /* 스케일 계산 (캔버스 표시 크기 vs 실제 픽셀) */
  const getScale = () => {
    const canvas = canvasRef.current;
    if (!canvas || !baseImg) return 1;
    return baseImg.naturalWidth / canvas.getBoundingClientRect().width;
  };

  const getLogoH = () => {
    if (!logoImg) return 0;
    return logo.width * ((logoImg.naturalHeight / logoImg.naturalWidth) || 1);
  };

  const hitTest = (cx: number, cy: number) =>
    cx >= logo.x && cx <= logo.x + logo.width &&
    cy >= logo.y && cy <= logo.y + getLogoH();

  /* 마우스 이벤트 */
  const toCanvas = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const scale = getScale();
    const src = 'touches' in e ? e.touches[0] : e as React.MouseEvent;
    return {
      cx: (src.clientX - rect.left) * scale,
      cy: (src.clientY - rect.top) * scale,
    };
  };

  const onPointerDown = (e: React.MouseEvent | React.TouchEvent) => {
    if (!logoImg) return;
    const { cx, cy } = toCanvas(e);
    if (hitTest(cx, cy)) {
      dragging.current = true;
      dragOffset.current = { dx: cx - logo.x, dy: cy - logo.y };
    }
  };

  const onPointerMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!dragging.current) return;
    e.preventDefault();
    const { cx, cy } = toCanvas(e);
    setLogo(prev => ({
      ...prev,
      x: cx - dragOffset.current.dx,
      y: cy - dragOffset.current.dy,
    }));
  };

  const onPointerUp = () => { dragging.current = false; };

  /* 위치 프리셋 */
  const W = baseImg?.naturalWidth ?? 800;
  const H = baseImg?.naturalHeight ?? 600;
  const lh = getLogoH();
  const PAD = 30;
  const presets = [
    { label: '↖ 좌상', x: PAD,             y: PAD },
    { label: '↗ 우상', x: W - logo.width - PAD, y: PAD },
    { label: '↙ 좌하', x: PAD,             y: H - lh - PAD },
    { label: '↘ 우하', x: W - logo.width - PAD, y: H - lh - PAD },
    { label: '⊕ 중앙', x: (W - logo.width) / 2, y: (H - lh) / 2 },
  ];

  /* 다운로드 */
  const download = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      canvas.toBlob(
        (blob) => {
          if (!blob) return;
          const a = document.createElement('a');
          a.download = 'field-frame-logo.webp';
          a.href = URL.createObjectURL(blob);
          a.click();
        },
        'image/webp',
        0.92,
      );
    } catch {
      alert('캔버스 내보내기 실패 (크로스오리진 이미지는 지원되지 않을 수 있습니다)');
    }
  };

  const inp = 'w-full accent-primary';

  return (
    <div className="min-h-screen bg-surface p-6 md:p-10">
      <div className="max-w-[1200px] mx-auto">

        {/* 헤더 */}
        <div className="flex items-center gap-4 mb-8">
          <Link
            href="/admin"
            className="text-[12px] font-bold uppercase tracking-wider text-secondary hover:text-primary transition-colors"
          >
            ← 어드민
          </Link>
          <h1 className="text-[24px] font-extrabold tracking-tight text-primary">로고 편집기</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-6 items-start">

          {/* ── 컨트롤 패널 ── */}
          <aside className="space-y-5 bg-white rounded-xl border border-surface-container p-5">

            <Ctrl label="베이스 이미지">
              <DropZone accept="image/*" hint="JPG · PNG · WebP" onFile={handleBaseFile} />
            </Ctrl>

            <Ctrl label="로고">
              <DropZone accept="image/png,image/svg+xml,image/webp,image/gif" hint="PNG · SVG (투명 배경 권장)" onFile={handleLogoFile} />
              {savedLogoUrl && !logoImg && (
                <button
                  onClick={useSavedLogo}
                  className="mt-2 w-full py-2 text-[12px] font-bold text-primary border border-primary/30 rounded-lg hover:bg-primary/5 transition-colors"
                >
                  저장된 로고 불러오기
                </button>
              )}
            </Ctrl>

            {logoImg && baseImg && (
              <>
                <Ctrl label={`크기 — ${logo.width}px`}>
                  <input type="range" className={inp} min={10} max={Math.floor(W * 0.7)}
                    value={logo.width}
                    onChange={(e) => setLogo(p => ({ ...p, width: Number(e.target.value) }))} />
                </Ctrl>

                <Ctrl label={`투명도 — ${Math.round(logo.opacity * 100)}%`}>
                  <input type="range" className={inp} min={5} max={100}
                    value={Math.round(logo.opacity * 100)}
                    onChange={(e) => setLogo(p => ({ ...p, opacity: Number(e.target.value) / 100 }))} />
                </Ctrl>

                <Ctrl label="위치 프리셋">
                  <div className="grid grid-cols-2 gap-1.5">
                    {presets.map(({ label, x, y }) => (
                      <button
                        key={label}
                        onClick={() => setLogo(p => ({ ...p, x, y }))}
                        className="py-2 text-[11px] font-bold text-secondary border border-surface-container rounded-lg hover:border-primary hover:text-primary transition-colors"
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </Ctrl>
              </>
            )}

            <button
              onClick={download}
              disabled={!baseImg}
              className="w-full bg-primary text-white py-3.5 rounded-lg text-[13px] font-bold uppercase tracking-wider hover:opacity-90 transition-opacity disabled:opacity-40"
            >
              다운로드 (WebP)
            </button>
          </aside>

          {/* ── 캔버스 ── */}
          <div>
            {baseImg ? (
              <div className="flex flex-col gap-2">
                {logoImg && (
                  <p className="text-[11px] font-bold uppercase tracking-wider text-secondary">
                    로고를 드래그해서 위치를 조정하세요
                  </p>
                )}
                <div className="rounded-xl overflow-hidden border border-surface-container bg-surface-container-low shadow-sm">
                  <canvas
                    ref={canvasRef}
                    className="w-full block select-none"
                    style={{ cursor: logoImg ? (dragging.current ? 'grabbing' : 'grab') : 'default' }}
                    onMouseDown={onPointerDown}
                    onMouseMove={onPointerMove}
                    onMouseUp={onPointerUp}
                    onMouseLeave={onPointerUp}
                    onTouchStart={onPointerDown}
                    onTouchMove={onPointerMove}
                    onTouchEnd={onPointerUp}
                  />
                </div>
              </div>
            ) : (
              <div className="h-80 flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-surface-container text-secondary">
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" className="opacity-30">
                  <rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/>
                  <polyline points="21 15 16 10 5 21"/>
                </svg>
                <p className="text-[14px]">왼쪽에서 베이스 이미지를 불러오세요</p>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}

/* ── 보조 컴포넌트 ── */
function Ctrl({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <p className="text-[11px] font-bold uppercase tracking-wider text-secondary">{label}</p>
      {children}
    </div>
  );
}

function DropZone({ accept, hint, onFile }: { accept: string; hint: string; onFile: (f: File) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  const [hover, setHover] = useState(false);
  return (
    <div
      onClick={() => ref.current?.click()}
      onDragOver={(e) => { e.preventDefault(); setHover(true); }}
      onDragLeave={() => setHover(false)}
      onDrop={(e) => {
        e.preventDefault();
        setHover(false);
        const f = e.dataTransfer.files[0];
        if (f) onFile(f);
      }}
      className={`border-2 border-dashed rounded-lg py-5 text-center cursor-pointer transition-colors ${
        hover ? 'border-primary bg-primary/5' : 'border-surface-container hover:border-primary/40'
      }`}
    >
      <p className="text-[13px] text-secondary">클릭 또는 드래그</p>
      <p className="text-[11px] text-secondary/50 mt-0.5">{hint}</p>
      <input
        ref={ref}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => { const f = e.target.files?.[0]; if (f) onFile(f); }}
      />
    </div>
  );
}
