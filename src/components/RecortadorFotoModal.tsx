import React, { useEffect, useRef, useState } from 'react';
import { Check, X, ZoomIn } from 'lucide-react';

interface RecortadorFotoModalProps {
  file: File | null;
  targetWidth: number;
  targetHeight: number;
  titulo: string;
  circular?: boolean;
  onCancel: () => void;
  onConfirm: (blob: Blob) => void;
}

export function RecortadorFotoModal({
  file,
  targetWidth,
  targetHeight,
  titulo,
  circular = false,
  onCancel,
  onConfirm,
}: RecortadorFotoModalProps) {
  const [imgSrc, setImgSrc] = useState<string>('');
  const [imgSize, setImgSize] = useState<{ w: number; h: number } | null>(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    if (!file) {
      setImgSrc('');
      setImgSize(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setImgSrc(url);
    setZoom(1);
    setOffset({ x: 0, y: 0 });
    return () => URL.revokeObjectURL(url);
  }, [file]);

  if (!file || !imgSrc) return null;

  const aspect = targetWidth / targetHeight;

  const clampOffset = (nx: number, ny: number, z: number) => {
    if (!frameRef.current || !imgSize) return { x: nx, y: ny };
    const fw = frameRef.current.clientWidth;
    const fh = frameRef.current.clientHeight;
    const baseScale = Math.max(fw / imgSize.w, fh / imgSize.h);
    const dw = imgSize.w * baseScale * z;
    const dh = imgSize.h * baseScale * z;
    const maxX = Math.max(0, (dw - fw) / 2);
    const maxY = Math.max(0, (dh - fh) / 2);
    return {
      x: Math.min(maxX, Math.max(-maxX, nx)),
      y: Math.min(maxY, Math.max(-maxY, ny)),
    };
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    dragStartRef.current = { x: e.clientX, y: e.clientY, ox: offset.x, oy: offset.y };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    setOffset(clampOffset(dragStartRef.current.ox + dx, dragStartRef.current.oy + dy, zoom));
  };

  const handlePointerUp = () => {
    setDragging(false);
    dragStartRef.current = null;
  };

  const handleZoomChange = (newZoom: number) => {
    setZoom(newZoom);
    setOffset((prev) => clampOffset(prev.x, prev.y, newZoom));
  };

  const handleConfirm = () => {
    if (!frameRef.current || !imgRef.current || !imgSize) return;
    const fw = frameRef.current.clientWidth;
    const fh = frameRef.current.clientHeight;
    const baseScale = Math.max(fw / imgSize.w, fh / imgSize.h);
    const scale = baseScale * zoom;

    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const ratioOut = targetWidth / fw;
    const drawW = imgSize.w * scale * ratioOut;
    const drawH = imgSize.h * scale * ratioOut;
    const drawX = (targetWidth - drawW) / 2 + offset.x * ratioOut;
    const drawY = (targetHeight - drawH) / 2 + offset.y * ratioOut;

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, targetWidth, targetHeight);
    ctx.drawImage(imgRef.current, drawX, drawY, drawW, drawH);

    canvas.toBlob(
      (blob) => {
        if (blob) onConfirm(blob);
      },
      'image/jpeg',
      0.9,
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Encuadrá la foto"
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-md rounded-3xl border border-[var(--border)] bg-[var(--card)] p-5 text-[var(--text)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h2 className="text-base font-extrabold">Encuadrá la foto</h2>
            <p className="text-[11px] text-[var(--muted)]">{titulo} · Arrastrá para acomodar</p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Cancelar recorte"
            className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--bg)] text-[var(--muted)] hover:text-[var(--text)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Área de encuadre */}
        <div className="flex justify-center">
          <div
            ref={frameRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            style={{ aspectRatio: `${aspect}` }}
            className={`relative w-full max-h-[52vh] touch-none select-none overflow-hidden border-2 border-[#FACC15] bg-[#0F172A] ${
              circular ? 'rounded-full max-w-[260px]' : 'rounded-2xl'
            } ${dragging ? 'cursor-grabbing' : 'cursor-grab'}`}
          >
            <img
              ref={imgRef}
              src={imgSrc}
              alt="Vista previa"
              onLoad={(e) => {
                setImgSize({
                  w: e.currentTarget.naturalWidth,
                  h: e.currentTarget.naturalHeight,
                });
              }}
              draggable={false}
              style={{
                position: 'absolute',
                left: '50%',
                top: '50%',
                width:
                  imgSize && frameRef.current
                    ? `${
                        imgSize.w *
                        Math.max(
                          frameRef.current.clientWidth / imgSize.w,
                          frameRef.current.clientHeight / imgSize.h,
                        ) *
                        zoom
                      }px`
                    : '100%',
                height: 'auto',
                maxWidth: 'none',
                transform: `translate(calc(-50% + ${offset.x}px), calc(-50% + ${offset.y}px))`,
              }}
            />
          </div>
        </div>

        {/* Control de zoom */}
        <div className="mt-4 flex items-center gap-3">
          <ZoomIn className="h-4 w-4 shrink-0 text-[#FACC15]" />
          <input
            type="range"
            min={1}
            max={3}
            step={0.05}
            value={zoom}
            onChange={(e) => handleZoomChange(parseFloat(e.target.value))}
            aria-label="Zoom"
            className="w-full accent-[#1E3A8A]"
          />
          <span className="w-10 text-right text-xs font-bold tabular-nums">
            {zoom.toFixed(1)}x
          </span>
        </div>

        <div className="mt-5 flex gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 rounded-xl border border-[var(--border)] bg-[var(--bg)] py-2.5 text-xs font-bold text-[var(--text)]"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#1E3A8A] py-2.5 text-xs font-extrabold text-[#FACC15] shadow"
          >
            <Check className="h-4 w-4" />
            Usar esta foto
          </button>
        </div>
      </div>
    </div>
  );
}
