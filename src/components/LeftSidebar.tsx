import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  ImagePlus,
  Layers,
  LayoutTemplate,
  Lock,
  Palette,
  Search,
  Sparkles,
  Sticker,
  Trash2,
  Type,
  Unlock,
  Upload,
  X,
} from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { COLOR_SWATCHES, GRADIENT_COMBOS } from '../data/fonts';
import { THUMBNAIL_PRESETS } from '../data/presets';
import { STICKER_CATEGORIES, STICKERS } from '../data/stickers';
import { TEMPLATE_CATEGORIES, TEMPLATES } from '../data/templates';
import type {
  BackgroundConfig,
  BackgroundPattern,
  CanvasLayer,
  PresetDef,
  SidebarTab,
  StickerCategory,
  TemplateCategory,
  TemplateDef,
  UploadedAsset,
} from '../types';
import { StickerThumb, TemplateThumb } from './TemplateThumb';

interface LeftSidebarProps {
  activeTab: SidebarTab;
  onTabChange: (tab: SidebarTab) => void;
  drawerOpen: boolean;
  onCloseDrawer: () => void;
  background: BackgroundConfig;
  onUpdateBackground: (patch: Partial<BackgroundConfig>, commit?: boolean) => void;
  layers: CanvasLayer[];
  selectedId: string | null;
  onSelectLayer: (id: string) => void;
  onMoveLayerOrder: (id: string, dir: 'up' | 'down') => void;
  onUpdateLayer: (id: string, patch: Partial<CanvasLayer>, commit?: boolean) => void;
  onDeleteLayer: (id: string) => void;
  onApplyTemplate: (tpl: TemplateDef) => void;
  onApplyPreset: (preset: PresetDef) => void;
  onAddText: (kind: 'heading' | 'subtitle' | 'badge' | 'outline' | 'neon') => void;
  onAddSticker: (stickerId: string) => void;
  uploads: UploadedAsset[];
  onUploadFiles: (files: FileList, target: 'layer' | 'background') => void;
  onAddUploadToCanvas: (asset: UploadedAsset) => void;
  onDeleteUpload: (id: string) => void;
  fontsReady: boolean;
}

const RAIL_ITEMS: { id: SidebarTab; label: string; icon: typeof LayoutTemplate }[] = [
  { id: 'templates', label: 'Templates', icon: LayoutTemplate },
  { id: 'presets', label: 'Presets', icon: Sparkles },
  { id: 'text', label: 'Text', icon: Type },
  { id: 'uploads', label: 'Uploads', icon: Upload },
  { id: 'elements', label: 'Elements', icon: Sticker },
  { id: 'background', label: 'Background', icon: Palette },
  { id: 'layers', label: 'Layers', icon: Layers },
];

const PATTERNS: { id: BackgroundPattern; label: string }[] = [
  { id: 'none', label: 'None' },
  { id: 'grid', label: 'Grid' },
  { id: 'dots', label: 'Dots' },
  { id: 'sunburst', label: 'Sunburst' },
  { id: 'diagonal', label: 'Diagonal' },
  { id: 'halftone', label: 'Halftone' },
  { id: 'scanlines', label: 'Scanlines' },
  { id: 'islamic', label: 'Geometric' },
];

export function LeftSidebar({
  activeTab,
  onTabChange,
  drawerOpen,
  onCloseDrawer,
  background,
  onUpdateBackground,
  layers,
  selectedId,
  onSelectLayer,
  onMoveLayerOrder,
  onUpdateLayer,
  onDeleteLayer,
  onApplyTemplate,
  onApplyPreset,
  onAddText,
  onAddSticker,
  uploads,
  onUploadFiles,
  onAddUploadToCanvas,
  onDeleteUpload,
  fontsReady,
}: LeftSidebarProps) {
  const [tplSearch, setTplSearch] = useState('');
  const [tplCat, setTplCat] = useState<'All' | TemplateCategory>('All');
  const [stkCat, setStkCat] = useState<StickerCategory>('youtube');
  const layerInputRef = useRef<HTMLInputElement | null>(null);
  const bgInputRef = useRef<HTMLInputElement | null>(null);

  const filteredTemplates = useMemo(() => {
    const q = tplSearch.trim().toLowerCase();
    return TEMPLATES.filter((t) => {
      if (tplCat !== 'All' && t.category !== tplCat) return false;
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.tags.some((tag) => tag.toLowerCase().includes(q))
      );
    });
  }, [tplSearch, tplCat]);

  const filteredStickers = useMemo(
    () => STICKERS.filter((s) => s.category === stkCat),
    [stkCat]
  );

  const renderDrawerBody = () => {
    if (activeTab === 'templates') {
      return (
        <div className="flex flex-col h-full">
          <div className="p-3 space-y-2.5 border-b border-slate-200 dark:border-slate-800 shrink-0">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={tplSearch}
                onChange={(e) => setTplSearch(e.target.value)}
                placeholder="Search 32 templates..."
                className="w-full h-8 pl-8 pr-3 text-xs rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 outline-none focus:border-rose-500"
              />
            </div>
            <div className="flex gap-1.5 overflow-x-auto pb-1 studio-scroll">
              <button
                type="button"
                onClick={() => setTplCat('All')}
                className={`px-2.5 py-1 text-[11px] font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
                  tplCat === 'All'
                    ? 'bg-rose-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                All ({TEMPLATES.length})
              </button>
              {TEMPLATE_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setTplCat(cat)}
                  className={`px-2.5 py-1 text-[11px] font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
                    tplCat === cat
                      ? 'bg-rose-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto studio-scroll p-3 space-y-3">
            {filteredTemplates.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 text-center py-8">
                No templates match &ldquo;{tplSearch}&rdquo;.
              </p>
            ) : (
              filteredTemplates.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => onApplyTemplate(tpl)}
                  className="group w-full text-left rounded-lg overflow-hidden border border-slate-200 dark:border-slate-800 hover:border-rose-500 dark:hover:border-rose-500 bg-slate-50 dark:bg-slate-900/60 transition-all cursor-pointer p-1.5"
                >
                  <div className="relative overflow-hidden rounded-md">
                    <TemplateThumb template={tpl} fontsReady={fontsReady} />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors flex items-center justify-center">
                      <span className="opacity-0 group-hover:opacity-100 transition-opacity text-[11px] font-semibold bg-rose-600 text-white px-2.5 py-1 rounded-md shadow">
                        Use Template
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-1.5 px-0.5">
                    <span className="text-xs font-medium text-slate-800 dark:text-slate-200 truncate">
                      {tpl.name}
                    </span>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 shrink-0">
                      {tpl.category}
                    </span>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      );
    }

    if (activeTab === 'presets') {
      return (
        <div className="flex-1 overflow-y-auto studio-scroll p-3 space-y-2.5">
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            Instantly restyle the background, typography, strokes, and shadows on your current thumbnail.
          </p>
          {THUMBNAIL_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => onApplyPreset(preset)}
              className="w-full text-left p-3 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-rose-500 dark:hover:border-rose-500 bg-slate-50 dark:bg-slate-900/70 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="flex -space-x-1 shrink-0">
                  {preset.swatch.map((color) => (
                    <span
                      key={color}
                      className="w-6 h-6 rounded-full border-2 border-white dark:border-slate-950 shadow-sm"
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                    {preset.name}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {preset.subtitle}
                  </div>
                </div>
              </div>
            </button>
          ))}
        </div>
      );
    }

    if (activeTab === 'text') {
      return (
        <div className="flex-1 overflow-y-auto studio-scroll p-3 space-y-2.5">
          <button
            type="button"
            onClick={() => onAddText('heading')}
            className="w-full py-3 px-4 rounded-lg bg-gradient-to-r from-rose-600 to-orange-500 hover:from-rose-500 hover:to-orange-400 text-white font-semibold text-sm text-center shadow-sm transition-all cursor-pointer"
          >
            + Add Heading
          </button>
          <button
            type="button"
            onClick={() => onAddText('subtitle')}
            className="w-full py-2.5 px-4 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 hover:border-rose-500 text-slate-900 dark:text-slate-100 font-medium text-xs text-center transition-colors cursor-pointer"
          >
            + Add Subtitle
          </button>

          <div className="pt-2">
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-2">
              Quick Styles
            </div>
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => onAddText('outline')}
                className="w-full p-3 rounded-lg bg-slate-900 border border-slate-700 hover:border-rose-500 text-center cursor-pointer transition-colors"
              >
                <span
                  className="text-2xl font-black text-yellow-400 tracking-wide"
                  style={{
                    fontFamily: '"Anton", Impact, sans-serif',
                    WebkitTextStroke: '1.5px #000',
                  }}
                >
                  BOLD IMPACT
                </span>
              </button>
              <button
                type="button"
                onClick={() => onAddText('badge')}
                className="w-full p-3 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-rose-500 flex items-center justify-center cursor-pointer transition-colors"
              >
                <span className="px-3 py-1 rounded-md bg-rose-600 text-white font-extrabold text-sm tracking-wide">
                  HIGHLIGHT TAG
                </span>
              </button>
              <button
                type="button"
                onClick={() => onAddText('neon')}
                className="w-full p-3 rounded-lg bg-indigo-950 border border-indigo-800 hover:border-cyan-400 text-center cursor-pointer transition-colors"
              >
                <span
                  className="text-2xl font-black text-cyan-300"
                  style={{
                    fontFamily: '"Bangers", Impact, sans-serif',
                    textShadow: '0 0 12px #a855f7',
                  }}
                >
                  NEON GLOW
                </span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    if (activeTab === 'uploads') {
      return (
        <div className="flex-1 overflow-y-auto studio-scroll p-3 space-y-3">
          <input
            ref={layerInputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => {
              if (e.target.files?.length) {
                onUploadFiles(e.target.files, 'layer');
                e.target.value = '';
              }
            }}
          />
          <button
            type="button"
            onClick={() => layerInputRef.current?.click()}
            className="w-full py-6 px-4 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-rose-500 dark:hover:border-rose-500 bg-slate-50 dark:bg-slate-900/60 flex flex-col items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <ImagePlus className="w-6 h-6 text-rose-500" />
            <div className="text-xs font-semibold text-slate-800 dark:text-slate-100">
              Upload Photos / Products
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 text-center">
              PNG, JPG, WebP · Multiple files supported
            </div>
          </button>

          <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
            Tip: After adding an image to the canvas, select it to use the <strong className="text-slate-700 dark:text-slate-200">Manual Background Eraser</strong>, <strong className="text-slate-700 dark:text-slate-200">Crop Tool</strong>, borders, shadows, and glow effects.
          </p>

          {uploads.length > 0 && (
            <div className="space-y-2">
              <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                Your Uploads ({uploads.length})
              </div>
              <div className="grid grid-cols-2 gap-2">
                {uploads.map((asset) => (
                  <div
                    key={asset.id}
                    className="group relative rounded-lg overflow-hidden border border-slate-200 dark:border-slate-800 checkerboard aspect-square"
                  >
                    <button
                      type="button"
                      onClick={() => onAddUploadToCanvas(asset)}
                      className="w-full h-full flex items-center justify-center p-1 cursor-pointer"
                      title={`Add ${asset.name} to canvas`}
                    >
                      <img
                        src={asset.src}
                        alt={asset.name}
                        className="max-w-full max-h-full object-contain"
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteUpload(asset.id)}
                      title="Remove from uploads"
                      className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 w-6 h-6 rounded bg-black/70 text-white flex items-center justify-center transition-opacity"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      );
    }

    if (activeTab === 'elements') {
      return (
        <div className="flex flex-col h-full">
          <div className="p-3 border-b border-slate-200 dark:border-slate-800 shrink-0">
            <div className="flex gap-1.5 overflow-x-auto pb-1 studio-scroll">
              {STICKER_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setStkCat(cat.id)}
                  className={`px-2.5 py-1 text-[11px] font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
                    stkCat === cat.id
                      ? 'bg-rose-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>
          <div className="flex-1 overflow-y-auto studio-scroll p-3">
            <div className="grid grid-cols-3 gap-2">
              {filteredStickers.map((stk) => (
                <button
                  key={stk.id}
                  type="button"
                  onClick={() => onAddSticker(stk.id)}
                  title={`Add ${stk.name}`}
                  className="aspect-square rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 hover:border-rose-500 flex flex-col items-center justify-center p-1.5 gap-1 transition-colors cursor-pointer"
                >
                  <StickerThumb stickerId={stk.id} />
                  {stk.category !== 'emojis' && (
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 truncate max-w-full">
                      {stk.name.split(' ')[0]}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      );
    }

    if (activeTab === 'background') {
      return (
        <div className="flex-1 overflow-y-auto studio-scroll p-3 space-y-4">
          {/* Mode toggle */}
          <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800">
            {(['solid', 'gradient', 'image'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => onUpdateBackground({ mode }, true)}
                className={`py-1.5 text-xs font-medium rounded-md capitalize transition-colors ${
                  background.mode === mode
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>

          {background.mode === 'solid' && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Color
                </label>
                <input
                  type="color"
                  value={background.solidColor}
                  onChange={(e) => onUpdateBackground({ solidColor: e.target.value }, true)}
                  className="w-8 h-7 rounded cursor-pointer border border-slate-300 dark:border-slate-700 bg-transparent"
                />
              </div>
              <div className="grid grid-cols-8 gap-1.5">
                {COLOR_SWATCHES.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => onUpdateBackground({ solidColor: hex }, true)}
                    className={`w-6 h-6 rounded-md border ${
                      background.solidColor.toLowerCase() === hex.toLowerCase()
                        ? 'border-rose-500 scale-110'
                        : 'border-slate-300 dark:border-slate-700'
                    }`}
                    style={{ backgroundColor: hex }}
                    title={hex}
                  />
                ))}
              </div>
            </div>
          )}

          {background.mode === 'gradient' && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <label className="text-[11px] text-slate-500 dark:text-slate-400 flex flex-col gap-1">
                  Start Color
                  <input
                    type="color"
                    value={background.gradientStart}
                    onChange={(e) => onUpdateBackground({ gradientStart: e.target.value }, true)}
                    className="w-full h-8 rounded cursor-pointer border border-slate-300 dark:border-slate-700 bg-transparent"
                  />
                </label>
                <label className="text-[11px] text-slate-500 dark:text-slate-400 flex flex-col gap-1">
                  End Color
                  <input
                    type="color"
                    value={background.gradientEnd}
                    onChange={(e) => onUpdateBackground({ gradientEnd: e.target.value }, true)}
                    className="w-full h-8 rounded cursor-pointer border border-slate-300 dark:border-slate-700 bg-transparent"
                  />
                </label>
              </div>
              <div className="flex gap-1.5">
                {(['linear', 'radial'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => onUpdateBackground({ gradientType: t }, true)}
                    className={`flex-1 py-1.5 text-xs font-medium rounded-md border capitalize ${
                      background.gradientType === t
                        ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400'
                        : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
              {background.gradientType === 'linear' && (
                <SliderRow
                  label="Angle"
                  value={background.gradientAngle}
                  min={0}
                  max={360}
                  unit="°"
                  onChange={(v) => onUpdateBackground({ gradientAngle: v }, false)}
                  onCommit={() => onUpdateBackground({}, true)}
                />
              )}
              <div>
                <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-2">
                  Color Combinations
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {GRADIENT_COMBOS.map((g) => (
                    <button
                      key={g.name}
                      type="button"
                      title={g.name}
                      onClick={() =>
                        onUpdateBackground(
                          {
                            mode: 'gradient',
                            gradientStart: g.start,
                            gradientEnd: g.end,
                            gradientAngle: g.angle,
                            gradientType: g.type,
                          },
                          true
                        )
                      }
                      className="h-10 rounded-md border border-slate-300 dark:border-slate-700 hover:scale-105 transition-transform cursor-pointer"
                      style={{
                        background:
                          g.type === 'radial'
                            ? `radial-gradient(circle, ${g.start}, ${g.end})`
                            : `linear-gradient(${g.angle}deg, ${g.start}, ${g.end})`,
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}

          {background.mode === 'image' && (
            <div className="space-y-2.5">
              <input
                ref={bgInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files?.length) {
                    onUploadFiles(e.target.files, 'background');
                    e.target.value = '';
                  }
                }}
              />
              <button
                type="button"
                onClick={() => bgInputRef.current?.click()}
                className="w-full py-4 px-3 rounded-lg border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-rose-500 text-xs font-medium text-slate-700 dark:text-slate-200 flex items-center justify-center gap-2 cursor-pointer"
              >
                <ImagePlus className="w-4 h-4 text-rose-500" />
                {background.imageSrc ? 'Replace Background Image' : 'Upload Background Image'}
              </button>
              {background.imageSrc && (
                <button
                  type="button"
                  onClick={() => onUpdateBackground({ imageSrc: null, mode: 'gradient' }, true)}
                  className="w-full py-1.5 text-xs text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-md"
                >
                  Remove Background Image
                </button>
              )}
            </div>
          )}

          {/* Adjustments */}
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-3">
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              Adjustments
            </div>
            <SliderRow
              label="Blur"
              value={background.blur}
              min={0}
              max={24}
              unit="px"
              onChange={(v) => onUpdateBackground({ blur: v }, false)}
              onCommit={() => onUpdateBackground({}, true)}
            />
            <SliderRow
              label="Brightness"
              value={background.brightness}
              min={20}
              max={200}
              unit="%"
              onChange={(v) => onUpdateBackground({ brightness: v }, false)}
              onCommit={() => onUpdateBackground({}, true)}
            />
            <SliderRow
              label="Contrast"
              value={background.contrast}
              min={20}
              max={200}
              unit="%"
              onChange={(v) => onUpdateBackground({ contrast: v }, false)}
              onCommit={() => onUpdateBackground({}, true)}
            />
            <SliderRow
              label="Opacity"
              value={Math.round(background.opacity * 100)}
              min={0}
              max={100}
              unit="%"
              onChange={(v) => onUpdateBackground({ opacity: v / 100 }, false)}
              onCommit={() => onUpdateBackground({}, true)}
            />
            <SliderRow
              label="Vignette"
              value={Math.round(background.vignette * 100)}
              min={0}
              max={85}
              unit="%"
              onChange={(v) => onUpdateBackground({ vignette: v / 100 }, false)}
              onCommit={() => onUpdateBackground({}, true)}
            />
          </div>

          {/* Overlay pattern */}
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                Texture Pattern
              </span>
              <input
                type="color"
                value={background.patternColor}
                onChange={(e) => onUpdateBackground({ patternColor: e.target.value }, true)}
                className="w-6 h-5 rounded cursor-pointer border border-slate-300 dark:border-slate-700 bg-transparent"
                title="Pattern color"
              />
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {PATTERNS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onUpdateBackground({ pattern: p.id }, true)}
                  className={`py-1.5 text-[11px] font-medium rounded-md border ${
                    background.pattern === p.id
                      ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400'
                      : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
            {background.pattern !== 'none' && (
              <SliderRow
                label="Pattern Opacity"
                value={Math.round(background.patternOpacity * 100)}
                min={2}
                max={45}
                unit="%"
                onChange={(v) => onUpdateBackground({ patternOpacity: v / 100 }, false)}
                onCommit={() => onUpdateBackground({}, true)}
              />
            )}
          </div>
        </div>
      );
    }

    // Layers tab
    const reversed = [...layers].reverse();
    return (
      <div className="flex-1 overflow-y-auto studio-scroll p-3 space-y-1.5">
        {reversed.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400 text-center py-8">
            No layers yet. Add text, images, or elements.
          </p>
        ) : (
          reversed.map((layer) => {
            const active = layer.id === selectedId;
            return (
              <div
                key={layer.id}
                onClick={() => onSelectLayer(layer.id)}
                className={`flex items-center gap-2 p-2 rounded-lg border cursor-pointer transition-colors ${
                  active
                    ? 'border-rose-500 bg-rose-50/70 dark:bg-rose-950/30'
                    : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900'
                }`}
              >
                <span className="text-[10px] font-mono-num uppercase text-slate-400 w-7 shrink-0">
                  {layer.type === 'text' ? 'TXT' : layer.type === 'image' ? 'IMG' : 'STK'}
                </span>
                <span
                  className={`text-xs flex-1 min-w-0 truncate ${
                    layer.visible
                      ? 'text-slate-800 dark:text-slate-200 font-medium'
                      : 'text-slate-400 line-through'
                  }`}
                >
                  {layer.name}
                </span>
                <div className="flex items-center gap-0.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                  <button
                    type="button"
                    onClick={() => onMoveLayerOrder(layer.id, 'up')}
                    title="Move up"
                    className="p-1 text-slate-400 hover:text-slate-800 dark:hover:text-white rounded"
                  >
                    <ArrowUp className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onMoveLayerOrder(layer.id, 'down')}
                    title="Move down"
                    className="p-1 text-slate-400 hover:text-slate-800 dark:hover:text-white rounded"
                  >
                    <ArrowDown className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateLayer(layer.id, { visible: !layer.visible }, true)}
                    title={layer.visible ? 'Hide' : 'Show'}
                    className="p-1 text-slate-400 hover:text-slate-800 dark:hover:text-white rounded"
                  >
                    {layer.visible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateLayer(layer.id, { locked: !layer.locked }, true)}
                    title={layer.locked ? 'Unlock' : 'Lock'}
                    className="p-1 text-slate-400 hover:text-slate-800 dark:hover:text-white rounded"
                  >
                    {layer.locked ? <Lock className="w-3 h-3 text-amber-500" /> : <Unlock className="w-3 h-3" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteLayer(layer.id)}
                    title="Delete"
                    className="p-1 text-slate-400 hover:text-rose-500 rounded"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    );
  };

  const activeItem = RAIL_ITEMS.find((i) => i.id === activeTab);

  return (
    <aside className="flex shrink-0 h-full z-20 relative">
      {/* Desktop Icon Rail */}
      <nav className="hidden md:flex flex-col items-center w-16 py-2 gap-1 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 shrink-0">
        {RAIL_ITEMS.map(({ id, label, icon: Icon }) => {
          const active = drawerOpen && activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onTabChange(id)}
              title={label}
              className={`w-13 h-13 flex flex-col items-center justify-center gap-1 rounded-lg transition-colors cursor-pointer ${
                active
                  ? 'bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400'
                  : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="text-[10px] font-medium leading-none">{label}</span>
            </button>
          );
        })}
      </nav>

      {/* Expandable Tool Drawer */}
      {drawerOpen && (
        <div className="fixed md:static inset-x-0 bottom-14 md:bottom-auto md:inset-x-auto h-[58vh] md:h-full w-full md:w-[292px] border-t md:border-t-0 md:border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 flex flex-col shadow-2xl md:shadow-none z-40">
          <div className="h-10 px-3 flex items-center justify-between border-b border-slate-200 dark:border-slate-800 shrink-0">
            <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              {activeItem?.label}
            </span>
            <button
              type="button"
              onClick={onCloseDrawer}
              title="Close panel"
              className="w-7 h-7 flex items-center justify-center rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          {renderDrawerBody()}
        </div>
      )}

      {/* Mobile Bottom Navigation Rail */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 h-14 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 flex items-center justify-around px-1 z-40">
        {RAIL_ITEMS.map(({ id, label, icon: Icon }) => {
          const active = drawerOpen && activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onTabChange(id)}
              className={`flex flex-col items-center justify-center gap-0.5 px-2 py-1.5 rounded-lg min-w-[44px] min-h-[44px] ${
                active ? 'text-rose-600 dark:text-rose-400' : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="text-[9px] font-medium leading-none">{label.slice(0, 6)}</span>
            </button>
          );
        })}
      </nav>
    </aside>
  );
}

function SliderRow({
  label,
  value,
  min,
  max,
  unit,
  onChange,
  onCommit,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  unit: string;
  onChange: (value: number) => void;
  onCommit: () => void;
}) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-[11px]">
        <span className="text-slate-600 dark:text-slate-400">{label}</span>
        <span className="font-mono-num text-slate-800 dark:text-slate-200">
          {value}
          {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        onPointerUp={onCommit}
        className="w-full studio-range"
      />
    </div>
  );
}
