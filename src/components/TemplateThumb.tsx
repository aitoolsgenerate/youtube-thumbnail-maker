import { useEffect, useState } from 'react';
import { STICKER_MAP } from '../data/stickers';
import type { StickerLayer, TemplateDef, ThumbnailProject } from '../types';
import { renderPreviewDataUrl } from '../utils/canvasRenderer';

const tplPreviewCache = new Map<string, string>();

export function TemplateThumb({ template, fontsReady }: { template: TemplateDef; fontsReady: boolean }) {
  const [src, setSrc] = useState<string>(() => tplPreviewCache.get(`${template.id}_${fontsReady}`) || '');

  useEffect(() => {
    const key = `${template.id}_${fontsReady}`;
    const existing = tplPreviewCache.get(key);
    if (existing) {
      setSrc(existing);
      return;
    }
    const proj: ThumbnailProject = {
      id: template.id,
      name: template.name,
      createdAt: 0,
      updatedAt: 0,
      background: template.background,
      layers: template.layers,
    };
    const url = renderPreviewDataUrl(proj, 280);
    tplPreviewCache.set(key, url);
    setSrc(url);
  }, [template, fontsReady]);

  if (!src) {
    return (
      <div
        className="aspect-video w-full rounded-md"
        style={{
          background: `linear-gradient(135deg, ${template.background.gradientStart}, ${template.background.gradientEnd})`,
        }}
      />
    );
  }

  return (
    <img
      src={src}
      alt={template.name}
      className="aspect-video w-full rounded-md object-cover block"
      draggable={false}
    />
  );
}

const stickerPreviewCache = new Map<string, string>();

export function StickerThumb({ stickerId }: { stickerId: string }) {
  const [src, setSrc] = useState<string>(() => stickerPreviewCache.get(stickerId) || '');

  useEffect(() => {
    const existing = stickerPreviewCache.get(stickerId);
    if (existing) {
      setSrc(existing);
      return;
    }
    const def = STICKER_MAP.get(stickerId);
    if (!def) return;
    const off = document.createElement('canvas');
    off.width = 128;
    off.height = 128;
    const ctx = off.getContext('2d');
    if (!ctx) return;

    const maxDim = Math.max(def.defaultWidth, def.defaultHeight);
    const scale = 92 / maxDim;
    const w = def.defaultWidth * scale;
    const h = def.defaultHeight * scale;
    const fakeLayer: StickerLayer = {
      id: 'preview',
      type: 'sticker',
      name: def.name,
      stickerId: def.id,
      x: 64,
      y: 64,
      width: w,
      height: h,
      rotation: 0,
      opacity: 1,
      visible: true,
      locked: false,
      primaryColor: def.defaultPrimary,
      secondaryColor: def.defaultSecondary,
      label: def.defaultLabel,
      strokeEnabled: false,
      strokeColor: '#000000',
      strokeWidth: 4,
      shadowEnabled: false,
      shadowColor: 'rgba(0,0,0,0.4)',
      shadowBlur: 0,
      shadowOffsetX: 0,
      shadowOffsetY: 0,
    };

    ctx.save();
    ctx.translate(64, 64);
    def.draw(ctx, fakeLayer, w, h);
    ctx.restore();
    const url = off.toDataURL('image/png');
    stickerPreviewCache.set(stickerId, url);
    setSrc(url);
  }, [stickerId]);

  if (!src) return <div className="w-10 h-10" />;
  return <img src={src} alt={stickerId} className="w-12 h-12 object-contain pointer-events-none" draggable={false} />;
}
