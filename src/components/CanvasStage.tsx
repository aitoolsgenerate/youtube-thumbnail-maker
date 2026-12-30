import {
  ArrowDown,
  ArrowUp,
  Copy,
  EyeOff,
  Lock,
  Redo2,
  RotateCw,
  Trash2,
  Undo2,
  Unlock,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  type CanvasLayer,
  type TextLayer,
  type ThumbnailProject,
} from '../types';
import {
  measureTextLayerBounds,
  preloadProjectImages,
  renderProjectToCanvas,
} from '../utils/canvasRenderer';

interface CanvasStageProps {
  project: ThumbnailProject;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onUpdateLayer: (id: string, patch: Partial<CanvasLayer>, commit?: boolean) => void;
  onDeleteLayer: (id: string) => void;
  onDuplicateLayer: (id: string) => void;
  onMoveLayerOrder: (id: string, direction: 'up' | 'down') => void;
  zoom: number;
  onZoomChange: (zoom: number) => void;
  onFitZoomReady: (fitFn: () => void) => void;
  showSafeZone: boolean;
  showGrid: boolean;
  snapEnabled: boolean;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  fontsReady: boolean;
}

type HandleType = 'move' | 'nw' | 'ne' | 'sw' | 'se' | 'e' | 'w' | 'n' | 's' | 'rotate';

interface DragState {
  layerId: string;
  handle: HandleType;
  startPointerX: number;
  startPointerY: number;
  origX: number;
  origY: number;
  origW: number;
  origH: number;
  origRot: number;
  origFontSize: number;
  startAngle: number;
  moved: boolean;
}

export function CanvasStage({
  project,
  selectedId,
  onSelect,
  onUpdateLayer,
  onDeleteLayer,
  onDuplicateLayer,
  onMoveLayerOrder,
  zoom,
  onZoomChange,
  onFitZoomReady,
  showSafeZone,
  showGrid,
  snapEnabled,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  fontsReady,
}: CanvasStageProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [imageTick, setImageTick] = useState(0);
  const [guides, setGuides] = useState<{ x: number | null; y: number | null }>({ x: null, y: null });
  const [editingTextId, setEditingTextId] = useState<string | null>(null);
  const dragRef = useRef<DragState | null>(null);
  const latestBoundsRef = useRef<Map<string, { w: number; h: number }>>(new Map());

  const fitToContainer = () => {
    const el = containerRef.current;
    if (!el) return;
    const padX = window.innerWidth < 768 ? 28 : 72;
    const padY = window.innerWidth < 768 ? 36 : 76;
    const availW = Math.max(240, el.clientWidth - padX);
    const availH = Math.max(160, el.clientHeight - padY);
    const fit = Math.min(availW / CANVAS_WIDTH, availH / CANVAS_HEIGHT, 1.0);
    onZoomChange(Math.max(0.22, Math.round(fit * 100) / 100));
  };

  useEffect(() => {
    onFitZoomReady(fitToContainer);
    // Initial auto-fit
    fitToContainer();
    const onResize = () => fitToContainer();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Preload any images used in project & trigger repaint
  useEffect(() => {
    let active = true;
    preloadProjectImages(project).then(() => {
      if (active) setImageTick((t) => t + 1);
    });
    return () => {
      active = false;
    };
  }, [project.background.imageSrc, project.layers]);

  // Paint HTML5 Canvas at true 1280x720
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    renderProjectToCanvas(ctx, project, 1);

    // Keep measured bounding boxes updated for text layers
    const map = new Map<string, { w: number; h: number }>();
    for (const layer of project.layers) {
      if (layer.type === 'text') {
        const b = measureTextLayerBounds(ctx, layer);
        map.set(layer.id, { w: b.width, h: b.height });
      } else {
        map.set(layer.id, { w: layer.width, h: layer.height });
      }
    }
    latestBoundsRef.current = map;
  }, [project, imageTick, fontsReady]);

  const selectedLayer = project.layers.find((l) => l.id === selectedId) || null;
  const selectedBounds = selectedLayer
    ? latestBoundsRef.current.get(selectedLayer.id) || {
        w: selectedLayer.width,
        h: selectedLayer.height,
      }
    : null;

  const clientToCanvas = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * CANVAS_WIDTH,
      y: ((clientY - rect.top) / rect.height) * CANVAS_HEIGHT,
    };
  };

  const hitTestLayer = (cx: number, cy: number): CanvasLayer | null => {
    for (let i = project.layers.length - 1; i >= 0; i--) {
      const layer = project.layers[i];
      if (!layer.visible) continue;
      const bounds = latestBoundsRef.current.get(layer.id) || {
        w: layer.width,
        h: layer.height,
      };
      const dx = cx - layer.x;
      const dy = cy - layer.y;
      const rad = (-layer.rotation * Math.PI) / 180;
      const lx = dx * Math.cos(rad) - dy * Math.sin(rad);
      const ly = dx * Math.sin(rad) + dy * Math.cos(rad);
      const pad = 10;
      if (
        Math.abs(lx) <= bounds.w / 2 + pad &&
        Math.abs(ly) <= bounds.h / 2 + pad
      ) {
        return layer;
      }
    }
    return null;
  };

  const startDrag = (
    e: React.PointerEvent,
    layer: CanvasLayer,
    handle: HandleType
  ) => {
    if (layer.locked) return;
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    const pt = clientToCanvas(e.clientX, e.clientY);
    const bounds = latestBoundsRef.current.get(layer.id) || {
      w: layer.width,
      h: layer.height,
    };
    const startAngle = Math.atan2(pt.y - layer.y, pt.x - layer.x) * (180 / Math.PI);
    dragRef.current = {
      layerId: layer.id,
      handle,
      startPointerX: pt.x,
      startPointerY: pt.y,
      origX: layer.x,
      origY: layer.y,
      origW: bounds.w,
      origH: bounds.h,
      origRot: layer.rotation,
      origFontSize: layer.type === 'text' ? layer.fontSize : 0,
      startAngle,
      moved: false,
    };
  };

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (editingTextId) {
      setEditingTextId(null);
    }
    const pt = clientToCanvas(e.clientX, e.clientY);
    const hit = hitTestLayer(pt.x, pt.y);
    if (hit) {
      onSelect(hit.id);
      if (!hit.locked) {
        startDrag(e, hit, 'move');
      }
    } else {
      onSelect(null);
    }
  };

  const handleCanvasDoubleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const pt = clientToCanvas(e.clientX, e.clientY);
    const hit = hitTestLayer(pt.x, pt.y);
    if (hit && hit.type === 'text' && !hit.locked) {
      onSelect(hit.id);
      setEditingTextId(hit.id);
    }
  };

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag) return;
      const pt = clientToCanvas(e.clientX, e.clientY);
      const dx = pt.x - drag.startPointerX;
      const dy = pt.y - drag.startPointerY;
      if (Math.hypot(dx, dy) > 2) drag.moved = true;

      const target = project.layers.find((l) => l.id === drag.layerId);
      if (!target) return;

      if (drag.handle === 'move') {
        let nx = drag.origX + dx;
        let ny = drag.origY + dy;
        let gx: number | null = null;
        let gy: number | null = null;

        if (snapEnabled) {
          const snapThresh = 10;
          const xTargets = [CANVAS_WIDTH / 2, CANVAS_WIDTH / 3, (CANVAS_WIDTH * 2) / 3];
          const yTargets = [CANVAS_HEIGHT / 2, CANVAS_HEIGHT / 3, (CANVAS_HEIGHT * 2) / 3];
          for (const t of xTargets) {
            if (Math.abs(nx - t) < snapThresh) {
              nx = t;
              gx = t;
              break;
            }
          }
          for (const t of yTargets) {
            if (Math.abs(ny - t) < snapThresh) {
              ny = t;
              gy = t;
              break;
            }
          }
        }
        setGuides({ x: gx, y: gy });
        onUpdateLayer(drag.layerId, { x: Math.round(nx), y: Math.round(ny) }, false);
      } else if (drag.handle === 'rotate') {
        const curAngle = Math.atan2(pt.y - drag.origY, pt.x - drag.origX) * (180 / Math.PI);
        let rot = Math.round(drag.origRot + (curAngle - drag.startAngle));
        if (e.shiftKey) {
          rot = Math.round(rot / 15) * 15;
        }
        onUpdateLayer(drag.layerId, { rotation: rot }, false);
      } else {
        // Rotate pointer delta into local layer coordinates
        const rad = (-drag.origRot * Math.PI) / 180;
        const ldx = dx * Math.cos(rad) - dy * Math.sin(rad);
        const ldy = dx * Math.sin(rad) + dy * Math.cos(rad);

        let nw = drag.origW;
        let nh = drag.origH;
        const isCorner = drag.handle.length === 2;

        if (drag.handle.includes('e')) nw = drag.origW + ldx * 2;
        if (drag.handle.includes('w')) nw = drag.origW - ldx * 2;
        if (drag.handle.includes('s')) nh = drag.origH + ldy * 2;
        if (drag.handle.includes('n')) nh = drag.origH - ldy * 2;

        nw = Math.max(40, nw);
        nh = Math.max(32, nh);

        if (target.type === 'text') {
          const ratio = isCorner
            ? Math.max(nw / Math.max(1, drag.origW), nh / Math.max(1, drag.origH))
            : nw / Math.max(1, drag.origW);
          const nextSize = Math.round(Math.max(16, Math.min(280, drag.origFontSize * ratio)));
          onUpdateLayer(drag.layerId, { fontSize: nextSize }, false);
        } else {
          if (isCorner && !e.shiftKey) {
            const aspect = drag.origW / Math.max(1, drag.origH);
            const scale = Math.max(nw / drag.origW, nh / drag.origH);
            nw = Math.max(40, drag.origW * scale);
            nh = Math.max(32, nw / aspect);
          }
          onUpdateLayer(drag.layerId, { width: Math.round(nw), height: Math.round(nh) }, false);
        }
      }
    };

    const onUp = () => {
      const drag = dragRef.current;
      if (!drag) return;
      dragRef.current = null;
      setGuides({ x: null, y: null });
      if (drag.moved) {
        const layer = project.layers.find((l) => l.id === drag.layerId);
        if (layer) {
          // Commit snapshot to history
          onUpdateLayer(drag.layerId, {}, true);
        }
      }
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [project.layers, snapEnabled, onUpdateLayer]);

  const stageW = Math.round(CANVAS_WIDTH * zoom);
  const stageH = Math.round(CANVAS_HEIGHT * zoom);

  return (
    <div
      ref={containerRef}
      className="relative flex-1 min-w-0 min-h-0 overflow-auto bg-slate-100 dark:bg-[#0B0F19] flex flex-col items-center justify-center p-4 sm:p-8 select-none"
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) {
          onSelect(null);
          setEditingTextId(null);
        }
      }}
    >
      {/* Floating compact mobile undo/redo */}
      <div className="md:hidden absolute top-3 left-3 z-20 flex items-center gap-1 bg-white/90 dark:bg-slate-900/90 backdrop-blur border border-slate-200 dark:border-slate-700 rounded-lg p-1 shadow-sm">
        <button
          type="button"
          onClick={onUndo}
          disabled={!canUndo}
          aria-label="Undo"
          className="h-8 w-8 flex items-center justify-center rounded text-slate-700 dark:text-slate-200 disabled:opacity-35"
        >
          <Undo2 className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={onRedo}
          disabled={!canRedo}
          aria-label="Redo"
          className="h-8 w-8 flex items-center justify-center rounded text-slate-700 dark:text-slate-200 disabled:opacity-35"
        >
          <Redo2 className="w-4 h-4" />
        </button>
      </div>

      {/* Canvas wrapper */}
      <div className="relative flex flex-col items-center gap-3">
        {/* Selected layer quick floating bar */}
        {selectedLayer && !editingTextId && (
          <div className="flex items-center gap-1 px-2 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-lg text-slate-700 dark:text-slate-200 z-20">
            <span className="text-[11px] font-medium px-1.5 max-w-[140px] truncate text-slate-500 dark:text-slate-400">
              {selectedLayer.name}
            </span>
            <div className="w-px h-4 bg-slate-200 dark:bg-slate-700 mx-0.5" />
            <button
              type="button"
              onClick={() => onMoveLayerOrder(selectedLayer.id, 'up')}
              title="Bring forward"
              className="h-7 w-7 flex items-center justify-center rounded hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onMoveLayerOrder(selectedLayer.id, 'down')}
              title="Send backward"
              className="h-7 w-7 flex items-center justify-center rounded hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <ArrowDown className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onDuplicateLayer(selectedLayer.id)}
              title="Duplicate (Ctrl+D)"
              className="h-7 w-7 flex items-center justify-center rounded hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Copy className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() =>
                onUpdateLayer(selectedLayer.id, { locked: !selectedLayer.locked }, true)
              }
              title={selectedLayer.locked ? 'Unlock layer' : 'Lock layer'}
              className="h-7 w-7 flex items-center justify-center rounded hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {selectedLayer.locked ? (
                <Lock className="w-3.5 h-3.5 text-amber-500" />
              ) : (
                <Unlock className="w-3.5 h-3.5" />
              )}
            </button>
            <button
              type="button"
              onClick={() => onUpdateLayer(selectedLayer.id, { visible: false }, true)}
              title="Hide layer"
              className="h-7 w-7 flex items-center justify-center rounded hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <EyeOff className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onDeleteLayer(selectedLayer.id)}
              title="Delete (Del)"
              className="h-7 w-7 flex items-center justify-center rounded text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/60"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        <div
          className="relative checkerboard shadow-2xl ring-1 ring-slate-300 dark:ring-slate-700/80"
          style={{ width: stageW, height: stageH }}
        >
          <canvas
            ref={canvasRef}
            width={CANVAS_WIDTH}
            height={CANVAS_HEIGHT}
            onPointerDown={handleCanvasPointerDown}
            onDoubleClick={handleCanvasDoubleClick}
            className="w-full h-full block touch-none cursor-crosshair"
          />

          {/* Optional rule-of-thirds grid overlay */}
          {showGrid && (
            <div className="absolute inset-0 pointer-events-none">
              <div className="absolute left-1/3 top-0 bottom-0 w-px bg-white/30" />
              <div className="absolute left-2/3 top-0 bottom-0 w-px bg-white/30" />
              <div className="absolute top-1/3 left-0 right-0 h-px bg-white/30" />
              <div className="absolute top-2/3 left-0 right-0 h-px bg-white/30" />
            </div>
          )}

          {/* Optional YouTube timestamp & safe zone guide */}
          {showSafeZone && (
            <div className="absolute inset-0 pointer-events-none">
              <div className="absolute inset-[4%] border border-dashed border-amber-400/70 rounded" />
              <div
                className="absolute right-[2.2%] bottom-[4%] bg-black/85 text-white font-mono-num font-semibold rounded px-2 py-0.5 text-[11px]"
                style={{ transformOrigin: 'bottom right' }}
              >
                12:48
              </div>
            </div>
          )}

          {/* Smart alignment snap guides */}
          {guides.x !== null && (
            <div
              className="absolute top-0 bottom-0 w-px bg-rose-500 pointer-events-none"
              style={{ left: `${(guides.x / CANVAS_WIDTH) * 100}%` }}
            />
          )}
          {guides.y !== null && (
            <div
              className="absolute left-0 right-0 h-px bg-rose-500 pointer-events-none"
              style={{ top: `${(guides.y / CANVAS_HEIGHT) * 100}%` }}
            />
          )}

          {/* Interactive selection box with handles */}
          {selectedLayer && selectedLayer.visible && selectedBounds && !editingTextId && (
            <div
              className="absolute pointer-events-none"
              style={{
                left: `${(selectedLayer.x / CANVAS_WIDTH) * 100}%`,
                top: `${(selectedLayer.y / CANVAS_HEIGHT) * 100}%`,
                width: `${(selectedBounds.w / CANVAS_WIDTH) * 100}%`,
                height: `${(selectedBounds.h / CANVAS_HEIGHT) * 100}%`,
                transform: `translate(-50%, -50%) rotate(${selectedLayer.rotation}deg)`,
              }}
            >
              <div
                className={`absolute inset-0 border-2 ${
                  selectedLayer.locked ? 'border-amber-500 border-dashed' : 'border-rose-500'
                } pointer-events-auto cursor-move touch-none`}
                onPointerDown={(e) => startDrag(e, selectedLayer, 'move')}
                onDoubleClick={() => {
                  if (selectedLayer.type === 'text' && !selectedLayer.locked) {
                    setEditingTextId(selectedLayer.id);
                  }
                }}
              />

              {!selectedLayer.locked && (
                <>
                  {/* Rotate handle */}
                  <div className="absolute left-1/2 -top-8 -translate-x-1/2 flex flex-col items-center pointer-events-none">
                    <button
                      type="button"
                      onPointerDown={(e) => startDrag(e, selectedLayer, 'rotate')}
                      title="Drag to rotate (Shift snaps 15°)"
                      className="w-6 h-6 rounded-full bg-white dark:bg-slate-900 border-2 border-rose-500 text-rose-500 flex items-center justify-center shadow pointer-events-auto cursor-grab active:cursor-grabbing touch-none"
                    >
                      <RotateCw className="w-3 h-3" />
                    </button>
                    <div className="w-px h-2 bg-rose-500" />
                  </div>

                  {/* Corner & edge resize handles */}
                  {(
                    [
                      ['nw', '-left-1.5 -top-1.5 cursor-nwse-resize'],
                      ['ne', '-right-1.5 -top-1.5 cursor-nesw-resize'],
                      ['sw', '-left-1.5 -bottom-1.5 cursor-nesw-resize'],
                      ['se', '-right-1.5 -bottom-1.5 cursor-nwse-resize'],
                      ['n', 'left-1/2 -top-1.5 -translate-x-1/2 cursor-ns-resize'],
                      ['s', 'left-1/2 -bottom-1.5 -translate-x-1/2 cursor-ns-resize'],
                      ['w', '-left-1.5 top-1/2 -translate-y-1/2 cursor-ew-resize'],
                      ['e', '-right-1.5 top-1/2 -translate-y-1/2 cursor-ew-resize'],
                    ] as [HandleType, string][]
                  ).map(([handle, posClass]) => (
                    <div
                      key={handle}
                      onPointerDown={(e) => startDrag(e, selectedLayer, handle)}
                      className={`absolute w-3.5 h-3.5 rounded-full bg-white border-2 border-rose-500 shadow pointer-events-auto touch-none ${posClass}`}
                    />
                  ))}
                </>
              )}
            </div>
          )}

          {/* Inline double-click text editor overlay */}
          {editingTextId &&
            (() => {
              const tl = project.layers.find(
                (l): l is TextLayer => l.id === editingTextId && l.type === 'text'
              );
              if (!tl) return null;
              const bounds = latestBoundsRef.current.get(tl.id) || { w: 400, h: 100 };
              return (
                <textarea
                  autoFocus
                  value={tl.text}
                  onChange={(e) => onUpdateLayer(tl.id, { text: e.target.value }, false)}
                  onBlur={() => {
                    onUpdateLayer(tl.id, {}, true);
                    setEditingTextId(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') {
                      onUpdateLayer(tl.id, {}, true);
                      setEditingTextId(null);
                    }
                  }}
                  aria-label="Edit text"
                  className="absolute z-30 bg-slate-950/85 text-white border-2 border-rose-500 rounded-md p-2 outline-none resize-none text-center font-bold shadow-xl"
                  style={{
                    left: `${(tl.x / CANVAS_WIDTH) * 100}%`,
                    top: `${(tl.y / CANVAS_HEIGHT) * 100}%`,
                    width: Math.max(200, Math.round(bounds.w * zoom) + 32),
                    height: Math.max(76, Math.round(bounds.h * zoom) + 28),
                    transform: 'translate(-50%, -50%)',
                    fontSize: Math.max(16, Math.min(48, Math.round(tl.fontSize * zoom * 0.55))),
                  }}
                />
              );
            })()}
        </div>

        {/* Quiet dimension metadata below canvas */}
        <div className="flex items-center gap-3 text-[11px] font-mono-num text-slate-500 dark:text-slate-400">
          <span>1280 × 720 px</span>
          <span aria-hidden="true">·</span>
          <span>16:9 YouTube HD</span>
          <span aria-hidden="true">·</span>
          <span>Double-click text to edit</span>
        </div>
      </div>
    </div>
  );
}
