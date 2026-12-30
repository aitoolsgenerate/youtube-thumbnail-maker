import { X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { ImageLayer, ImageShape } from '../types';

interface CropModalProps {
  layer: ImageLayer;
  onApply: (newSrc: string, w: number, h: number, shape: ImageShape) => void;
  onClose: () => void;
}

interface CropRect {
  x: number; // 0..1 normalized
  y: number;
  w: number;
  h: number;
}

const RATIOS: { label: string; value: number | null; shape?: ImageShape }[] = [
  { label: 'Free', value: null },
  { label: '16:9', value: 16 / 9 },
  { label: '4:3', value: 4 / 3 },
  { label: '1:1', value: 1 },
  { label: '3:4', value: 3 / 4 },
  { label: 'Circle', value: 1, shape: 'circle' },
];

export function CropModal({ layer, onApply, onClose }: CropModalProps) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [nat, setNat] = useState({ w: 1, h: 1 });
  const [crop, setCrop] = useState<CropRect>({ x: 0.08, y: 0.08, w: 0.84, h: 0.84 });
  const [ratio, setRatio] = useState<number | null>(null);
  const [targetShape, setTargetShape] = useState<ImageShape>(layer.shape);
  const dragRef = useRef<{
    kind: 'move' | 'nw' | 'ne' | 'sw' | 'se';
    sx: number;
    sy: number;
    orig: CropRect;
  } | null>(null);
  const boxRef = useRef<HTMLDivElement | null>(null);

  const selectRatio = (val: number | null, shape?: ImageShape) => {
    setRatio(val);
    if (shape) setTargetShape(shape);
    if (!val) return;
    const imgAspect = nat.w / Math.max(1, nat.h);
    let w = 0.8;
    let h = (w * imgAspect) / val;
    if (h > 0.88) {
      h = 0.88;
      w = (h * val) / imgAspect;
    }
    setCrop({ x: (1 - w) / 2, y: (1 - h) / 2, w, h });
  };

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const drag = dragRef.current;
      const box = boxRef.current;
      if (!drag || !box) return;
      const rect = box.getBoundingClientRect();
      const dx = (e.clientX - drag.sx) / Math.max(1, rect.width);
      const dy = (e.clientY - drag.sy) / Math.max(1, rect.height);
      const o = drag.orig;

      if (drag.kind === 'move') {
        const nx = Math.max(0, Math.min(1 - o.w, o.x + dx));
        const ny = Math.max(0, Math.min(1 - o.h, o.y + dy));
        setCrop({ ...o, x: nx, y: ny });
        return;
      }

      let x = o.x;
      let y = o.y;
      let w = o.w;
      let h = o.h;
      const imgAspect = nat.w / Math.max(1, nat.h);

      if (drag.kind.includes('e')) {
        w = Math.max(0.12, Math.min(1 - o.x, o.w + dx));
      }
      if (drag.kind.includes('w')) {
        const nx = Math.max(0, Math.min(o.x + o.w - 0.12, o.x + dx));
        w = o.w + (o.x - nx);
        x = nx;
      }
      if (drag.kind.includes('s')) {
        h = Math.max(0.12, Math.min(1 - o.y, o.h + dy));
      }
      if (drag.kind.includes('n')) {
        const ny = Math.max(0, Math.min(o.y + o.h - 0.12, o.y + dy));
        h = o.h + (o.y - ny);
        y = ny;
      }
      if (ratio) {
        h = (w * imgAspect) / ratio;
        if (y + h > 1) {
          h = 1 - y;
          w = (h * ratio) / imgAspect;
        }
      }
      setCrop({ x, y, w, h });
    };
    const onUp = () => {
      dragRef.current = null;
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [nat, ratio]);

  const handleApply = () => {
    const img = imgRef.current;
    if (!img) return;
    const sx = Math.round(crop.x * img.naturalWidth);
    const sy = Math.round(crop.y * img.naturalHeight);
    const sw = Math.max(1, Math.round(crop.w * img.naturalWidth));
    const sh = Math.max(1, Math.round(crop.h * img.naturalHeight));
    const off = document.createElement('canvas');
    off.width = sw;
    off.height = sh;
    const ctx = off.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
    const maxW = Math.min(layer.width, 640);
    const aspect = sw / sh;
    const outW = Math.round(maxW);
    const outH = Math.round(maxW / aspect);
    onApply(off.toDataURL('image/png'), outW, outH, targetShape);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6">
      <div className="w-full max-w-3xl max-h-[92vh] bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl flex flex-col overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Crop & Frame Image
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Drag the crop box or corners, or pick a preset ratio.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-1.5 bg-slate-50 dark:bg-slate-900/60">
          {RATIOS.map((r) => (
            <button
              key={r.label}
              type="button"
              onClick={() => selectRatio(r.value, r.shape)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors ${
                (r.shape === 'circle' && targetShape === 'circle') ||
                (!r.shape && targetShape !== 'circle' && ratio === r.value)
                  ? 'border-rose-500 bg-rose-600 text-white'
                  : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-auto p-6 flex items-center justify-center bg-slate-100 dark:bg-slate-900">
          <div ref={boxRef} className="relative inline-block checkerboard select-none">
            <img
              ref={imgRef}
              src={layer.src}
              alt={layer.name}
              onLoad={(e) => {
                const im = e.currentTarget;
                setNat({ w: im.naturalWidth, h: im.naturalHeight });
              }}
              className="block max-h-[54vh] max-w-full w-auto h-auto pointer-events-none"
              draggable={false}
            />
            <div className="absolute inset-0 bg-black/50 pointer-events-none" />
            <div
              onPointerDown={(e) => {
                e.stopPropagation();
                dragRef.current = {
                  kind: 'move',
                  sx: e.clientX,
                  sy: e.clientY,
                  orig: crop,
                };
              }}
              className={`absolute border-2 border-white shadow-lg cursor-move touch-none ${
                targetShape === 'circle' ? 'rounded-full' : ''
              }`}
              style={{
                left: `${crop.x * 100}%`,
                top: `${crop.y * 100}%`,
                width: `${crop.w * 100}%`,
                height: `${crop.h * 100}%`,
                boxShadow: '0 0 0 9999px rgba(0,0,0,0.42)',
              }}
            >
              {(['nw', 'ne', 'sw', 'se'] as const).map((corner) => (
                <div
                  key={corner}
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    dragRef.current = {
                      kind: corner,
                      sx: e.clientX,
                      sy: e.clientY,
                      orig: crop,
                    };
                  }}
                  className={`absolute w-3.5 h-3.5 bg-rose-500 border-2 border-white rounded-full touch-none ${
                    corner === 'nw'
                      ? '-left-1.5 -top-1.5 cursor-nwse-resize'
                      : corner === 'ne'
                      ? '-right-1.5 -top-1.5 cursor-nesw-resize'
                      : corner === 'sw'
                      ? '-left-1.5 -bottom-1.5 cursor-nesw-resize'
                      : '-right-1.5 -bottom-1.5 cursor-nwse-resize'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="px-4 py-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleApply}
            className="px-4 py-2 text-xs font-semibold rounded-lg bg-gradient-to-r from-rose-600 to-orange-500 text-white shadow-sm cursor-pointer"
          >
            Apply Crop
          </button>
        </div>
      </div>
    </div>
  );
}
