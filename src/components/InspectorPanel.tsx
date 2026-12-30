import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Copy,
  Crop,
  Eraser,
  FlipHorizontal,
  FlipVertical,
  Grid3X3,
  Italic,
  Magnet,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { COLOR_SWATCHES, THUMBNAIL_FONTS } from '../data/fonts';
import { STICKER_MAP } from '../data/stickers';
import type { CanvasLayer, ImageLayer, StickerLayer, TextLayer } from '../types';

interface InspectorPanelProps {
  selectedLayer: CanvasLayer | null;
  onUpdateLayer: (id: string, patch: Partial<CanvasLayer>, commit?: boolean) => void;
  onDuplicateLayer: (id: string) => void;
  onDeleteLayer: (id: string) => void;
  onOpenEraser: (layer: ImageLayer) => void;
  onOpenCrop: (layer: ImageLayer) => void;
  showGrid: boolean;
  onToggleGrid: () => void;
  showSafeZone: boolean;
  onToggleSafeZone: () => void;
  snapEnabled: boolean;
  onToggleSnap: () => void;
  onOpenBackgroundTab: () => void;
}

export function InspectorPanel({
  selectedLayer,
  onUpdateLayer,
  onDuplicateLayer,
  onDeleteLayer,
  onOpenEraser,
  onOpenCrop,
  showGrid,
  onToggleGrid,
  showSafeZone,
  onToggleSafeZone,
  snapEnabled,
  onToggleSnap,
  onOpenBackgroundTab,
}: InspectorPanelProps) {
  return (
    <aside className="hidden lg:flex flex-col w-[276px] shrink-0 h-full border-l border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 z-20">
      <div className="h-10 px-3.5 flex items-center justify-between border-b border-slate-200 dark:border-slate-800 shrink-0">
        <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
          {!selectedLayer
            ? 'Canvas'
            : selectedLayer.type === 'text'
            ? 'Text Properties'
            : selectedLayer.type === 'image'
            ? 'Image Properties'
            : 'Element Properties'}
        </span>
        {selectedLayer && (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onDuplicateLayer(selectedLayer.id)}
              title="Duplicate layer"
              className="w-7 h-7 flex items-center justify-center rounded text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Copy className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onDeleteLayer(selectedLayer.id)}
              title="Delete layer"
              className="w-7 h-7 flex items-center justify-center rounded text-slate-500 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/50"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto studio-scroll p-3.5 space-y-4">
        {!selectedLayer && (
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                Canvas Guides
              </div>
              <ToggleBtn
                icon={ShieldCheck}
                label="YouTube Safe Zone"
                active={showSafeZone}
                onClick={onToggleSafeZone}
              />
              <ToggleBtn
                icon={Grid3X3}
                label="Rule of Thirds Grid"
                active={showGrid}
                onClick={onToggleGrid}
              />
              <ToggleBtn
                icon={Magnet}
                label="Smart Snap Alignment"
                active={snapEnabled}
                onClick={onToggleSnap}
              />
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
              <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                Output Size
              </div>
              <div className="text-xs text-slate-700 dark:text-slate-300 font-mono-num">
                1280 × 720 px · 16:9 HD
              </div>
              <button
                type="button"
                onClick={onOpenBackgroundTab}
                className="w-full py-2 px-3 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-rose-500 text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
              >
                Edit Background
              </button>
            </div>

            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed pt-2 border-t border-slate-200 dark:border-slate-800">
              Select any text, image, or sticker on the canvas to adjust colors, strokes, shadows, borders, glow, rotation, or erase image backgrounds.
            </p>
          </div>
        )}

        {selectedLayer?.type === 'text' && (
          <TextInspector
            layer={selectedLayer}
            onUpdate={(patch, commit) => onUpdateLayer(selectedLayer.id, patch, commit)}
          />
        )}

        {selectedLayer?.type === 'image' && (
          <ImageInspector
            layer={selectedLayer}
            onUpdate={(patch, commit) => onUpdateLayer(selectedLayer.id, patch, commit)}
            onOpenEraser={() => onOpenEraser(selectedLayer)}
            onOpenCrop={() => onOpenCrop(selectedLayer)}
          />
        )}

        {selectedLayer?.type === 'sticker' && (
          <StickerInspector
            layer={selectedLayer}
            onUpdate={(patch, commit) => onUpdateLayer(selectedLayer.id, patch, commit)}
          />
        )}

        {/* Common Transform & Opacity */}
        {selectedLayer && (
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-3">
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              Transform
            </div>
            <Slider
              label="Rotation"
              value={selectedLayer.rotation}
              min={-180}
              max={180}
              unit="°"
              onChange={(v) => onUpdateLayer(selectedLayer.id, { rotation: v }, false)}
              onCommit={() => onUpdateLayer(selectedLayer.id, {}, true)}
            />
            <Slider
              label="Opacity"
              value={Math.round(selectedLayer.opacity * 100)}
              min={0}
              max={100}
              unit="%"
              onChange={(v) => onUpdateLayer(selectedLayer.id, { opacity: v / 100 }, false)}
              onCommit={() => onUpdateLayer(selectedLayer.id, {}, true)}
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() =>
                  onUpdateLayer(selectedLayer.id, { flipX: !selectedLayer.flipX }, true)
                }
                className={`flex-1 py-1.5 rounded-md border text-[11px] font-medium flex items-center justify-center gap-1 ${
                  selectedLayer.flipX
                    ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400'
                    : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                }`}
              >
                <FlipHorizontal className="w-3.5 h-3.5" /> Flip H
              </button>
              <button
                type="button"
                onClick={() =>
                  onUpdateLayer(selectedLayer.id, { flipY: !selectedLayer.flipY }, true)
                }
                className={`flex-1 py-1.5 rounded-md border text-[11px] font-medium flex items-center justify-center gap-1 ${
                  selectedLayer.flipY
                    ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400'
                    : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                }`}
              >
                <FlipVertical className="w-3.5 h-3.5" /> Flip V
              </button>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}

function TextInspector({
  layer,
  onUpdate,
}: {
  layer: TextLayer;
  onUpdate: (patch: Partial<TextLayer>, commit?: boolean) => void;
}) {
  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
          Text Content
        </label>
        <textarea
          rows={3}
          value={layer.text}
          onChange={(e) => onUpdate({ text: e.target.value, name: e.target.value.slice(0, 22) }, false)}
          onBlur={() => onUpdate({}, true)}
          className="w-full p-2 text-xs rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 outline-none focus:border-rose-500 resize-none"
        />
      </div>

      <div className="space-y-2">
        <label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
          Font Family
        </label>
        <select
          value={layer.fontFamily}
          onChange={(e) => onUpdate({ fontFamily: e.target.value }, true)}
          className="w-full h-8 px-2 text-xs rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 outline-none focus:border-rose-500"
        >
          {THUMBNAIL_FONTS.map((f) => (
            <option key={f.label} value={f.family}>
              {f.label}
            </option>
          ))}
        </select>

        <Slider
          label="Font Size"
          value={layer.fontSize}
          min={18}
          max={260}
          unit="px"
          onChange={(v) => onUpdate({ fontSize: v }, false)}
          onCommit={() => onUpdate({}, true)}
        />

        <div className="grid grid-cols-5 gap-1">
          <button
            type="button"
            onClick={() => onUpdate({ fontWeight: layer.fontWeight >= 700 ? 400 : 900 }, true)}
            title="Bold"
            className={`h-8 rounded-md border flex items-center justify-center ${
              layer.fontWeight >= 700
                ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400'
                : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
            }`}
          >
            <Bold className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onUpdate({ italic: !layer.italic }, true)}
            title="Italic"
            className={`h-8 rounded-md border flex items-center justify-center ${
              layer.italic
                ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400'
                : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
            }`}
          >
            <Italic className="w-3.5 h-3.5" />
          </button>
          {(['left', 'center', 'right'] as const).map((al) => {
            const Icon = al === 'left' ? AlignLeft : al === 'center' ? AlignCenter : AlignRight;
            return (
              <button
                key={al}
                type="button"
                onClick={() => onUpdate({ align: al }, true)}
                title={`Align ${al}`}
                className={`h-8 rounded-md border flex items-center justify-center ${
                  layer.align === al
                    ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400'
                    : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
              </button>
            );
          })}
        </div>

        <Slider
          label="Letter Spacing"
          value={layer.letterSpacing}
          min={-6}
          max={28}
          unit="px"
          onChange={(v) => onUpdate({ letterSpacing: v }, false)}
          onCommit={() => onUpdate({}, true)}
        />
        <Slider
          label="Line Height"
          value={Math.round(layer.lineHeight * 100)}
          min={75}
          max={170}
          unit="%"
          onChange={(v) => onUpdate({ lineHeight: v / 100 }, false)}
          onCommit={() => onUpdate({}, true)}
        />
      </div>

      {/* Color */}
      <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
        <ColorRow
          label="Text Color"
          value={layer.color}
          onChange={(c) => onUpdate({ color: c }, true)}
        />
        <div className="grid grid-cols-8 gap-1">
          {COLOR_SWATCHES.slice(0, 8).map((hex) => (
            <button
              key={hex}
              type="button"
              onClick={() => onUpdate({ color: hex }, true)}
              className="w-6 h-5 rounded border border-slate-300 dark:border-slate-700"
              style={{ backgroundColor: hex }}
            />
          ))}
        </div>
      </div>

      {/* Background box */}
      <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
        <SectionToggle
          label="Text Background"
          enabled={layer.bgEnabled}
          onToggle={(v) => onUpdate({ bgEnabled: v }, true)}
        />
        {layer.bgEnabled && (
          <div className="space-y-2">
            <ColorRow
              label="Box Color"
              value={layer.bgColor}
              onChange={(c) => onUpdate({ bgColor: c }, true)}
            />
            <Slider
              label="Box Opacity"
              value={Math.round(layer.bgOpacity * 100)}
              min={10}
              max={100}
              unit="%"
              onChange={(v) => onUpdate({ bgOpacity: v / 100 }, false)}
              onCommit={() => onUpdate({}, true)}
            />
            <Slider
              label="Padding"
              value={layer.bgPaddingX}
              min={6}
              max={64}
              unit="px"
              onChange={(v) => onUpdate({ bgPaddingX: v, bgPaddingY: Math.round(v * 0.45) }, false)}
              onCommit={() => onUpdate({}, true)}
            />
            <Slider
              label="Corner Radius"
              value={layer.bgRadius}
              min={0}
              max={60}
              unit="px"
              onChange={(v) => onUpdate({ bgRadius: v }, false)}
              onCommit={() => onUpdate({}, true)}
            />
          </div>
        )}
      </div>

      {/* Outline / Stroke */}
      <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
        <SectionToggle
          label="Outline / Stroke"
          enabled={layer.strokeEnabled}
          onToggle={(v) => onUpdate({ strokeEnabled: v }, true)}
        />
        {layer.strokeEnabled && (
          <div className="space-y-2">
            <ColorRow
              label="Stroke Color"
              value={layer.strokeColor}
              onChange={(c) => onUpdate({ strokeColor: c }, true)}
            />
            <Slider
              label="Width"
              value={layer.strokeWidth}
              min={1}
              max={24}
              unit="px"
              onChange={(v) => onUpdate({ strokeWidth: v }, false)}
              onCommit={() => onUpdate({}, true)}
            />
          </div>
        )}
      </div>

      {/* Shadow & Glow */}
      <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
        <SectionToggle
          label="Shadow & Glow"
          enabled={layer.shadowEnabled}
          onToggle={(v) => onUpdate({ shadowEnabled: v }, true)}
        />
        {layer.shadowEnabled && (
          <div className="space-y-2">
            <ColorRow
              label="Color"
              value={layer.shadowColor.startsWith('#') ? layer.shadowColor : '#000000'}
              onChange={(c) => onUpdate({ shadowColor: c }, true)}
            />
            <Slider
              label="Blur / Glow"
              value={layer.shadowBlur}
              min={0}
              max={50}
              unit="px"
              onChange={(v) => onUpdate({ shadowBlur: v }, false)}
              onCommit={() => onUpdate({}, true)}
            />
            <Slider
              label="Offset Y"
              value={layer.shadowOffsetY}
              min={-24}
              max={24}
              unit="px"
              onChange={(v) => onUpdate({ shadowOffsetY: v }, false)}
              onCommit={() => onUpdate({}, true)}
            />
          </div>
        )}
      </div>
    </div>
  );
}

function ImageInspector({
  layer,
  onUpdate,
  onOpenEraser,
  onOpenCrop,
}: {
  layer: ImageLayer;
  onUpdate: (patch: Partial<ImageLayer>, commit?: boolean) => void;
  onOpenEraser: () => void;
  onOpenCrop: () => void;
}) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={onOpenEraser}
          className="py-2.5 px-2.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
        >
          <Eraser className="w-3.5 h-3.5" />
          Erase BG
        </button>
        <button
          type="button"
          onClick={onOpenCrop}
          className="py-2.5 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 hover:border-rose-500 text-slate-800 dark:text-slate-100 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
        >
          <Crop className="w-3.5 h-3.5" />
          Crop
        </button>
      </div>

      {/* Shape mask */}
      <div className="space-y-2">
        <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
          Frame Shape
        </span>
        <div className="grid grid-cols-3 gap-1">
          {(['rect', 'rounded', 'circle'] as const).map((shape) => (
            <button
              key={shape}
              type="button"
              onClick={() => onUpdate({ shape }, true)}
              className={`py-1.5 text-[11px] font-medium rounded-md border capitalize ${
                layer.shape === shape
                  ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400'
                  : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
              }`}
            >
              {shape}
            </button>
          ))}
        </div>
        {layer.shape === 'rounded' && (
          <Slider
            label="Corner Radius"
            value={layer.cornerRadius}
            min={0}
            max={120}
            unit="px"
            onChange={(v) => onUpdate({ cornerRadius: v }, false)}
            onCommit={() => onUpdate({}, true)}
          />
        )}
      </div>

      {/* Border */}
      <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
        <SectionToggle
          label="Border"
          enabled={layer.borderEnabled}
          onToggle={(v) => onUpdate({ borderEnabled: v }, true)}
        />
        {layer.borderEnabled && (
          <div className="space-y-2">
            <ColorRow
              label="Color"
              value={layer.borderColor}
              onChange={(c) => onUpdate({ borderColor: c }, true)}
            />
            <Slider
              label="Width"
              value={layer.borderWidth}
              min={1}
              max={24}
              unit="px"
              onChange={(v) => onUpdate({ borderWidth: v }, false)}
              onCommit={() => onUpdate({}, true)}
            />
          </div>
        )}
      </div>

      {/* Shadow & Glow */}
      <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
        <SectionToggle
          label="Shadow & Glow"
          enabled={layer.shadowEnabled}
          onToggle={(v) => onUpdate({ shadowEnabled: v }, true)}
        />
        {layer.shadowEnabled && (
          <div className="space-y-2">
            <ColorRow
              label="Color"
              value={layer.shadowColor.startsWith('#') ? layer.shadowColor : '#000000'}
              onChange={(c) => onUpdate({ shadowColor: c }, true)}
            />
            <Slider
              label="Blur / Glow"
              value={layer.shadowBlur}
              min={0}
              max={60}
              unit="px"
              onChange={(v) => onUpdate({ shadowBlur: v }, false)}
              onCommit={() => onUpdate({}, true)}
            />
          </div>
        )}
      </div>

      {/* Color adjustments */}
      <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
        <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
          Image Adjustments
        </span>
        <Slider
          label="Brightness"
          value={layer.brightness}
          min={20}
          max={200}
          unit="%"
          onChange={(v) => onUpdate({ brightness: v }, false)}
          onCommit={() => onUpdate({}, true)}
        />
        <Slider
          label="Contrast"
          value={layer.contrast}
          min={20}
          max={200}
          unit="%"
          onChange={(v) => onUpdate({ contrast: v }, false)}
          onCommit={() => onUpdate({}, true)}
        />
        <Slider
          label="Saturation"
          value={layer.saturation}
          min={0}
          max={220}
          unit="%"
          onChange={(v) => onUpdate({ saturation: v }, false)}
          onCommit={() => onUpdate({}, true)}
        />
      </div>
    </div>
  );
}

function StickerInspector({
  layer,
  onUpdate,
}: {
  layer: StickerLayer;
  onUpdate: (patch: Partial<StickerLayer>, commit?: boolean) => void;
}) {
  const def = STICKER_MAP.get(layer.stickerId);
  return (
    <div className="space-y-4">
      {def?.supportsLabel && (
        <div className="space-y-1.5">
          <label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            Label / Text
          </label>
          <input
            type="text"
            value={layer.label || ''}
            onChange={(e) => onUpdate({ label: e.target.value }, false)}
            onBlur={() => onUpdate({}, true)}
            className="w-full h-8 px-2.5 text-xs rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 outline-none focus:border-rose-500"
          />
        </div>
      )}

      <div className="space-y-2">
        <ColorRow
          label="Primary Color"
          value={layer.primaryColor}
          onChange={(c) => onUpdate({ primaryColor: c }, true)}
        />
        <ColorRow
          label="Secondary Color"
          value={layer.secondaryColor}
          onChange={(c) => onUpdate({ secondaryColor: c }, true)}
        />
      </div>

      <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
        <SectionToggle
          label="Outline"
          enabled={layer.strokeEnabled}
          onToggle={(v) => onUpdate({ strokeEnabled: v }, true)}
        />
        {layer.strokeEnabled && (
          <div className="space-y-2">
            <ColorRow
              label="Color"
              value={layer.strokeColor}
              onChange={(c) => onUpdate({ strokeColor: c }, true)}
            />
            <Slider
              label="Width"
              value={layer.strokeWidth}
              min={1}
              max={20}
              unit="px"
              onChange={(v) => onUpdate({ strokeWidth: v }, false)}
              onCommit={() => onUpdate({}, true)}
            />
          </div>
        )}
      </div>

      <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
        <SectionToggle
          label="Shadow & Glow"
          enabled={layer.shadowEnabled}
          onToggle={(v) => onUpdate({ shadowEnabled: v }, true)}
        />
        {layer.shadowEnabled && (
          <div className="space-y-2">
            <ColorRow
              label="Color"
              value={layer.shadowColor.startsWith('#') ? layer.shadowColor : '#000000'}
              onChange={(c) => onUpdate({ shadowColor: c }, true)}
            />
            <Slider
              label="Blur"
              value={layer.shadowBlur}
              min={0}
              max={50}
              unit="px"
              onChange={(v) => onUpdate({ shadowBlur: v }, false)}
              onCommit={() => onUpdate({}, true)}
            />
          </div>
        )}
      </div>
    </div>
  );
}

function ColorRow({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="text-[11px] text-slate-600 dark:text-slate-400">{label}</span>
      <div className="flex items-center gap-1.5">
        <span className="text-[10px] font-mono-num text-slate-500 uppercase">{value}</span>
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-7 h-6 rounded border border-slate-300 dark:border-slate-700 cursor-pointer bg-transparent"
        />
      </div>
    </div>
  );
}

function SectionToggle({
  label,
  enabled,
  onToggle,
}: {
  label: string;
  enabled: boolean;
  onToggle: (val: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">{label}</span>
      <button
        type="button"
        onClick={() => onToggle(!enabled)}
        className={`w-9 h-5 rounded-full transition-colors p-0.5 cursor-pointer ${
          enabled ? 'bg-rose-600' : 'bg-slate-300 dark:bg-slate-700'
        }`}
        aria-pressed={enabled}
      >
        <span
          className={`block w-4 h-4 rounded-full bg-white shadow transition-transform ${
            enabled ? 'translate-x-4' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  );
}

function ToggleBtn({
  icon: Icon,
  label,
  active,
  onClick,
}: {
  icon: typeof Grid3X3;
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full flex items-center justify-between px-3 py-2 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
        active
          ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400'
          : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900'
      }`}
    >
      <span className="flex items-center gap-2">
        <Icon className="w-3.5 h-3.5" />
        {label}
      </span>
      <span className="text-[10px] font-semibold">{active ? 'ON' : 'OFF'}</span>
    </button>
  );
}

function Slider({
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
  onChange: (v: number) => void;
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
