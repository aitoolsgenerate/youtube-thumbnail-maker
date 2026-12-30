import { Eraser, Paintbrush, Pipette, RotateCcw, Undo2, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { ImageLayer } from '../types';

interface EraserModalProps {
  layer: ImageLayer;
  onApply: (newSrc: string) => void;
  onClose: () => void;
}

type ToolMode = 'erase' | 'restore' | 'color-key';

export function EraserModal({ layer, onApply, onClose }: EraserModalProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const origCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [mode, setMode] = useState<ToolMode>('erase');
  const [brushSize, setBrushSize] = useState(34);
  const [tolerance, setTolerance] = useState(38);
  const [history, setHistory] = useState<ImageData[]>([]);
  const [dims, setDims] = useState({ w: 800, h: 600 });
  const drawingRef = useRef(false);
  const lastPtRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const srcToLoad = layer.src;
    const origSrc = layer.originalSrc || layer.src;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const maxDim = 960;
      const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
      const w = Math.max(1, Math.round(img.naturalWidth * scale));
      const h = Math.max(1, Math.round(img.naturalHeight * scale));
      setDims({ w, h });

      const canvas = canvasRef.current;
      if (!canvas) return;
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);
      setHistory([ctx.getImageData(0, 0, w, h)]);

      const origImg = new Image();
      origImg.crossOrigin = 'anonymous';
      origImg.onload = () => {
        const off = document.createElement('canvas');
        off.width = w;
        off.height = h;
        const octx = off.getContext('2d');
        octx?.drawImage(origImg, 0, 0, w, h);
        origCanvasRef.current = off;
      };
      origImg.src = origSrc;
    };
    img.src = srcToLoad;
  }, [layer.src, layer.originalSrc]);

  const getPt = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const c = canvasRef.current;
    if (!c) return { x: 0, y: 0 };
    const r = c.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * c.width,
      y: ((e.clientY - r.top) / r.height) * c.height,
    };
  };

  const paintStroke = (x0: number, y0: number, x1: number, y1: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dist = Math.hypot(x1 - x0, y1 - y0);
    const steps = Math.max(1, Math.ceil(dist / Math.max(2, brushSize * 0.18)));

    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = x0 + (x1 - x0) * t;
      const y = y0 + (y1 - y0) * t;

      if (mode === 'erase') {
        ctx.save();
        ctx.globalCompositeOperation = 'destination-out';
        ctx.beginPath();
        ctx.arc(x, y, brushSize / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (mode === 'restore' && origCanvasRef.current) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(x, y, brushSize / 2, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(origCanvasRef.current, 0, 0);
        ctx.restore();
      }
    }
  };

  const eraseColorAt = (cx: number, cy: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const px = Math.floor(Math.max(0, Math.min(canvas.width - 1, cx)));
    const py = Math.floor(Math.max(0, Math.min(canvas.height - 1, cy)));
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const d = data.data;
    const baseIdx = (py * canvas.width + px) * 4;
    const tr = d[baseIdx];
    const tg = d[baseIdx + 1];
    const tb = d[baseIdx + 2];
    const thr = tolerance * 2.4;

    for (let i = 0; i < d.length; i += 4) {
      const dr = d[i] - tr;
      const dg = d[i + 1] - tg;
      const db = d[i + 2] - tb;
      if (Math.sqrt(dr * dr + dg * dg + db * db) <= thr) {
        d[i + 3] = 0;
      }
    }
    ctx.putImageData(data, 0, 0);
    pushHistory();
  };

  const pushHistory = () => {
    const c = canvasRef.current;
    const ctx = c?.getContext('2d');
    if (!c || !ctx) return;
    const snap = ctx.getImageData(0, 0, c.width, c.height);
    setHistory((prev) => [...prev.slice(-14), snap]);
  };

  const handleUndo = () => {
    if (history.length <= 1) return;
    const next = history.slice(0, -1);
    const prev = next[next.length - 1];
    const c = canvasRef.current;
    const ctx = c?.getContext('2d');
    if (c && ctx && prev) {
      ctx.putImageData(prev, 0, 0);
    }
    setHistory(next);
  };

  const handleReset = () => {
    const c = canvasRef.current;
    const ctx = c?.getContext('2d');
    if (c && ctx && origCanvasRef.current) {
      ctx.clearRect(0, 0, c.width, c.height);
      ctx.drawImage(origCanvasRef.current, 0, 0);
      pushHistory();
    }
  };

  const handleApply = () => {
    const c = canvasRef.current;
    if (!c) return;
    onApply(c.toDataURL('image/png'));
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6">
      <div className="w-full max-w-4xl max-h-[92vh] bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl flex flex-col overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Manual Background Eraser
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Paint to erase areas, restore mistakes, or click a solid background color to clear it.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Toolbar */}
        <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-3 bg-slate-50 dark:bg-slate-900/60">
          <div className="flex items-center gap-1 bg-white dark:bg-slate-950 p-1 rounded-lg border border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setMode('erase')}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-md flex items-center gap-1.5 ${
                mode === 'erase' ? 'bg-rose-600 text-white' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <Eraser className="w-3.5 h-3.5" /> Erase
            </button>
            <button
              type="button"
              onClick={() => setMode('restore')}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-md flex items-center gap-1.5 ${
                mode === 'restore' ? 'bg-emerald-600 text-white' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <Paintbrush className="w-3.5 h-3.5" /> Restore
            </button>
            <button
              type="button"
              onClick={() => setMode('color-key')}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-md flex items-center gap-1.5 ${
                mode === 'color-key' ? 'bg-sky-600 text-white' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <Pipette className="w-3.5 h-3.5" /> Remove Color
            </button>
          </div>

          {mode !== 'color-key' ? (
            <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
              <span>Brush</span>
              <input
                type="range"
                min={6}
                max={120}
                value={brushSize}
                onChange={(e) => setBrushSize(Number(e.target.value))}
                className="w-28 studio-range"
              />
              <span className="font-mono-num w-9">{brushSize}px</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
              <span>Tolerance</span>
              <input
                type="range"
                min={5}
                max={100}
                value={tolerance}
                onChange={(e) => setTolerance(Number(e.target.value))}
                className="w-28 studio-range"
              />
              <span className="font-mono-num w-8">{tolerance}</span>
            </div>
          )}

          <div className="ml-auto flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleUndo}
              disabled={history.length <= 1}
              className="px-2.5 py-1.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 disabled:opacity-40 flex items-center gap-1"
            >
              <Undo2 className="w-3.5 h-3.5" /> Undo
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="px-2.5 py-1.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset
            </button>
          </div>
        </div>

        {/* Canvas workspace */}
        <div className="flex-1 overflow-auto p-4 sm:p-6 flex items-center justify-center bg-slate-100 dark:bg-slate-900">
          <div className="checkerboard rounded-lg shadow-xl overflow-hidden border border-slate-300 dark:border-slate-700 max-w-full">
            <canvas
              ref={canvasRef}
              onPointerDown={(e) => {
                const pt = getPt(e);
                if (mode === 'color-key') {
                  eraseColorAt(pt.x, pt.y);
                  return;
                }
                drawingRef.current = true;
                lastPtRef.current = pt;
                (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
                paintStroke(pt.x, pt.y, pt.x, pt.y);
              }}
              onPointerMove={(e) => {
                if (!drawingRef.current || mode === 'color-key') return;
                const pt = getPt(e);
                const prev = lastPtRef.current || pt;
                paintStroke(prev.x, prev.y, pt.x, pt.y);
                lastPtRef.current = pt;
              }}
              onPointerUp={() => {
                if (drawingRef.current) {
                  drawingRef.current = false;
                  lastPtRef.current = null;
                  pushHistory();
                }
              }}
              className="block max-w-full max-h-[56vh] w-auto h-auto touch-none"
              style={{
                cursor: mode === 'color-key' ? 'crosshair' : 'cell',
                aspectRatio: `${dims.w} / ${dims.h}`,
              }}
            />
          </div>
        </div>

        <div className="px-4 py-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleApply}
            className="px-4 py-2 text-xs font-semibold rounded-lg bg-gradient-to-r from-rose-600 to-orange-500 hover:from-rose-500 hover:to-orange-400 text-white shadow-sm cursor-pointer"
          >
            Apply to Canvas
          </button>
        </div>
      </div>
    </div>
  );
}
