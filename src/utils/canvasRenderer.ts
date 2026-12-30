import { STICKER_MAP } from '../data/stickers';
import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  type BackgroundConfig,
  type CanvasLayer,
  type ImageLayer,
  type StickerLayer,
  type TextLayer,
  type ThumbnailProject,
} from '../types';

const imageCache = new Map<string, HTMLImageElement>();

export function getCachedImage(src: string): HTMLImageElement | null {
  if (!src) return null;
  const cached = imageCache.get(src);
  if (cached && cached.complete && cached.naturalWidth > 0) {
    return cached;
  }
  if (!cached) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = src;
    imageCache.set(src, img);
  }
  return null;
}

export function loadImageAsync(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const cached = imageCache.get(src);
    if (cached && cached.complete && cached.naturalWidth > 0) {
      resolve(cached);
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      imageCache.set(src, img);
      resolve(img);
    };
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawBackgroundPattern(
  ctx: CanvasRenderingContext2D,
  bg: BackgroundConfig,
  w: number,
  h: number
) {
  if (!bg.pattern || bg.pattern === 'none' || bg.patternOpacity <= 0) return;

  ctx.save();
  ctx.globalAlpha = bg.patternOpacity;
  ctx.fillStyle = bg.patternColor || '#FFFFFF';
  ctx.strokeStyle = bg.patternColor || '#FFFFFF';

  if (bg.pattern === 'grid') {
    const step = 48;
    ctx.lineWidth = 1.5;
    for (let x = 0; x <= w; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y <= h; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
  } else if (bg.pattern === 'dots') {
    const step = 34;
    for (let x = step / 2; x < w; x += step) {
      for (let y = step / 2; y < h; y += step) {
        ctx.beginPath();
        ctx.arc(x, y, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (bg.pattern === 'halftone') {
    const step = 42;
    for (let x = step / 2; x < w; x += step) {
      for (let y = step / 2; y < h; y += step) {
        const dist = Math.hypot(x - w / 2, y - h / 2) / Math.hypot(w / 2, h / 2);
        const r = Math.max(2, dist * 10);
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (bg.pattern === 'sunburst') {
    const cx = w * 0.5;
    const cy = h * 0.5;
    const rays = 18;
    const outerR = Math.hypot(w, h) * 0.7;
    for (let i = 0; i < rays; i++) {
      const a0 = (i * 2 * Math.PI) / rays;
      const a1 = a0 + Math.PI / rays;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, outerR, a0, a1);
      ctx.closePath();
      ctx.fill();
    }
  } else if (bg.pattern === 'diagonal') {
    const step = 56;
    ctx.lineWidth = 10;
    for (let x = -h; x < w + h; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + h, h);
      ctx.stroke();
    }
  } else if (bg.pattern === 'scanlines') {
    ctx.lineWidth = 2;
    for (let y = 0; y < h; y += 8) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
  } else if (bg.pattern === 'islamic') {
    // Subtle repeating 8-point geometric star lattice
    const step = 96;
    ctx.lineWidth = 1.6;
    for (let x = 0; x <= w + step; x += step) {
      for (let y = 0; y <= h + step; y += step) {
        const r = 34;
        ctx.beginPath();
        ctx.rect(x - r * 0.65, y - r * 0.65, r * 1.3, r * 1.3);
        ctx.stroke();
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(Math.PI / 4);
        ctx.beginPath();
        ctx.rect(-r * 0.65, -r * 0.65, r * 1.3, r * 1.3);
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  ctx.restore();
}

export function drawBackground(
  ctx: CanvasRenderingContext2D,
  bg: BackgroundConfig,
  w = CANVAS_WIDTH,
  h = CANVAS_HEIGHT
) {
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, bg.opacity));
  ctx.filter = `blur(${bg.blur}px) brightness(${bg.brightness}%) contrast(${bg.contrast}%)`;

  if (bg.mode === 'solid') {
    ctx.fillStyle = bg.solidColor;
    ctx.fillRect(0, 0, w, h);
  } else if (bg.mode === 'gradient') {
    if (bg.gradientType === 'radial') {
      const grad = ctx.createRadialGradient(w * 0.5, h * 0.45, w * 0.05, w * 0.5, h * 0.5, w * 0.72);
      grad.addColorStop(0, bg.gradientStart);
      grad.addColorStop(1, bg.gradientEnd);
      ctx.fillStyle = grad;
    } else {
      const rad = ((bg.gradientAngle - 90) * Math.PI) / 180;
      const cx = w / 2;
      const cy = h / 2;
      const half = Math.hypot(w, h) / 2;
      const grad = ctx.createLinearGradient(
        cx - Math.cos(rad) * half,
        cy - Math.sin(rad) * half,
        cx + Math.cos(rad) * half,
        cy + Math.sin(rad) * half
      );
      grad.addColorStop(0, bg.gradientStart);
      grad.addColorStop(1, bg.gradientEnd);
      ctx.fillStyle = grad;
    }
    ctx.fillRect(0, 0, w, h);
  } else if (bg.mode === 'image' && bg.imageSrc) {
    // Paint dark fallback behind blurred edges
    ctx.fillStyle = bg.solidColor || '#0F172A';
    ctx.fillRect(0, 0, w, h);
    const img = getCachedImage(bg.imageSrc);
    if (img) {
      // Expand slightly when blurring so edges don't go translucent
      const pad = bg.blur * 2.2;
      const imgRatio = img.naturalWidth / img.naturalHeight;
      const canvasRatio = (w + pad * 2) / (h + pad * 2);
      let drawW = w + pad * 2;
      let drawH = h + pad * 2;
      if (imgRatio > canvasRatio) {
        drawW = drawH * imgRatio;
      } else {
        drawH = drawW / imgRatio;
      }
      ctx.drawImage(img, (w - drawW) / 2, (h - drawH) / 2, drawW, drawH);
    }
  } else {
    ctx.fillStyle = bg.solidColor || '#0F172A';
    ctx.fillRect(0, 0, w, h);
  }

  ctx.filter = 'none';
  drawBackgroundPattern(ctx, bg, w, h);

  if (bg.vignette > 0) {
    const vig = ctx.createRadialGradient(w / 2, h / 2, w * 0.25, w / 2, h / 2, w * 0.72);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, `rgba(0,0,0,${Math.min(0.85, bg.vignette)})`);
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
  }

  ctx.restore();
}

function measureTextWithSpacing(
  ctx: CanvasRenderingContext2D,
  text: string,
  letterSpacing: number
): number {
  if (!letterSpacing) {
    return ctx.measureText(text).width;
  }
  let total = 0;
  for (let i = 0; i < text.length; i++) {
    total += ctx.measureText(text[i]).width;
    if (i < text.length - 1) total += letterSpacing;
  }
  return total;
}

function drawTextWithSpacing(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  letterSpacing: number,
  align: 'left' | 'center' | 'right',
  mode: 'fill' | 'stroke'
) {
  if (!letterSpacing) {
    ctx.textAlign = align;
    if (mode === 'stroke') ctx.strokeText(text, x, y);
    else ctx.fillText(text, x, y);
    return;
  }

  const totalWidth = measureTextWithSpacing(ctx, text, letterSpacing);
  let cursor = x;
  if (align === 'center') cursor = x - totalWidth / 2;
  else if (align === 'right') cursor = x - totalWidth;

  ctx.textAlign = 'left';
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (mode === 'stroke') ctx.strokeText(ch, cursor, y);
    else ctx.fillText(ch, cursor, y);
    cursor += ctx.measureText(ch).width + letterSpacing;
  }
}

export function measureTextLayerBounds(
  ctx: CanvasRenderingContext2D,
  layer: TextLayer
): { width: number; height: number } {
  const display = layer.uppercase ? layer.text.toUpperCase() : layer.text;
  const lines = display.split('\n');
  ctx.save();
  ctx.font = `${layer.italic ? 'italic ' : ''}${layer.fontWeight} ${layer.fontSize}px ${layer.fontFamily}`;
  let maxW = 60;
  for (const line of lines) {
    const w = measureTextWithSpacing(ctx, line, layer.letterSpacing);
    if (w > maxW) maxW = w;
  }
  ctx.restore();
  const padX = layer.bgEnabled ? layer.bgPaddingX * 2 : 12;
  const padY = layer.bgEnabled ? layer.bgPaddingY * 2 : 8;
  const linePx = layer.fontSize * layer.lineHeight;
  return {
    width: Math.max(80, Math.round(maxW + padX + (layer.strokeEnabled ? layer.strokeWidth : 0))),
    height: Math.max(40, Math.round(lines.length * linePx + padY)),
  };
}

function drawTextLayer(ctx: CanvasRenderingContext2D, layer: TextLayer) {
  const display = layer.uppercase ? layer.text.toUpperCase() : layer.text;
  const lines = display.split('\n');
  const linePx = layer.fontSize * layer.lineHeight;
  const totalTextH = lines.length * linePx;

  ctx.font = `${layer.italic ? 'italic ' : ''}${layer.fontWeight} ${layer.fontSize}px ${layer.fontFamily}`;
  ctx.textBaseline = 'middle';

  let maxW = 0;
  for (const line of lines) {
    const lw = measureTextWithSpacing(ctx, line, layer.letterSpacing);
    if (lw > maxW) maxW = lw;
  }

  // Background box
  if (layer.bgEnabled) {
    ctx.save();
    ctx.globalAlpha = layer.opacity * layer.bgOpacity;
    const bw = maxW + layer.bgPaddingX * 2;
    const bh = totalTextH + layer.bgPaddingY * 2;
    drawRoundedRectPath(ctx, -bw / 2, -bh / 2, bw, bh, layer.bgRadius);
    ctx.fillStyle = layer.bgColor;
    if (layer.shadowEnabled) {
      ctx.shadowColor = layer.shadowColor;
      ctx.shadowBlur = layer.shadowBlur;
      ctx.shadowOffsetX = layer.shadowOffsetX;
      ctx.shadowOffsetY = layer.shadowOffsetY;
    }
    ctx.fill();
    ctx.restore();
  }

  // Apply text shadow/glow
  if (layer.shadowEnabled) {
    ctx.shadowColor = layer.shadowColor;
    ctx.shadowBlur = layer.shadowBlur;
    ctx.shadowOffsetX = layer.shadowOffsetX;
    ctx.shadowOffsetY = layer.shadowOffsetY;
  }

  let anchorX = 0;
  if (layer.align === 'left') anchorX = -maxW / 2;
  else if (layer.align === 'right') anchorX = maxW / 2;

  lines.forEach((line, i) => {
    const y = -totalTextH / 2 + linePx * i + linePx / 2;

    if (layer.strokeEnabled && layer.strokeWidth > 0) {
      ctx.lineJoin = 'round';
      ctx.miterLimit = 2;
      ctx.strokeStyle = layer.strokeColor;
      ctx.lineWidth = layer.strokeWidth;
      drawTextWithSpacing(ctx, line, anchorX, y, layer.letterSpacing, layer.align, 'stroke');
    }

    // Clear shadow after stroke if bg is disabled? Keep for lush glow/depth.
    ctx.fillStyle = layer.color;
    if (layer.strokeEnabled && layer.shadowEnabled) {
      ctx.shadowColor = 'transparent';
    }
    drawTextWithSpacing(ctx, line, anchorX, y, layer.letterSpacing, layer.align, 'fill');
    if (layer.strokeEnabled && layer.shadowEnabled) {
      ctx.shadowColor = layer.shadowColor;
    }
  });
}

function drawImageLayer(ctx: CanvasRenderingContext2D, layer: ImageLayer) {
  const img = getCachedImage(layer.src);
  const w = layer.width;
  const h = layer.height;
  const hw = w / 2;
  const hh = h / 2;

  const traceShape = () => {
    if (layer.shape === 'circle') {
      ctx.beginPath();
      ctx.ellipse(0, 0, hw, hh, 0, 0, Math.PI * 2);
      ctx.closePath();
    } else if (layer.shape === 'rounded') {
      drawRoundedRectPath(ctx, -hw, -hh, w, h, layer.cornerRadius);
    } else {
      ctx.beginPath();
      ctx.rect(-hw, -hh, w, h);
      ctx.closePath();
    }
  };

  // Shadow pass (drawn behind clipped image)
  if (layer.shadowEnabled) {
    ctx.save();
    traceShape();
    ctx.shadowColor = layer.shadowColor;
    ctx.shadowBlur = layer.shadowBlur;
    ctx.shadowOffsetX = layer.shadowOffsetX;
    ctx.shadowOffsetY = layer.shadowOffsetY;
    ctx.fillStyle = 'rgba(0,0,0,0.01)';
    if (layer.borderEnabled) {
      ctx.strokeStyle = layer.borderColor;
      ctx.lineWidth = layer.borderWidth;
      ctx.stroke();
    } else if (img) {
      ctx.drawImage(img, -hw, -hh, w, h);
    }
    ctx.restore();
  }

  // Clipped image
  ctx.save();
  traceShape();
  ctx.clip();
  ctx.filter = `brightness(${layer.brightness}%) contrast(${layer.contrast}%) saturate(${layer.saturation}%) blur(${layer.blur}px)`;
  if (img) {
    ctx.drawImage(img, -hw, -hh, w, h);
  } else {
    ctx.fillStyle = 'rgba(148, 163, 184, 0.2)';
    ctx.fillRect(-hw, -hh, w, h);
  }
  ctx.restore();

  // Border stroke
  if (layer.borderEnabled && layer.borderWidth > 0) {
    ctx.save();
    traceShape();
    ctx.strokeStyle = layer.borderColor;
    ctx.lineWidth = layer.borderWidth;
    ctx.stroke();
    ctx.restore();
  }
}

function drawStickerLayer(ctx: CanvasRenderingContext2D, layer: StickerLayer) {
  const def = STICKER_MAP.get(layer.stickerId);
  if (!def) return;
  if (layer.shadowEnabled) {
    ctx.shadowColor = layer.shadowColor;
    ctx.shadowBlur = layer.shadowBlur;
    ctx.shadowOffsetX = layer.shadowOffsetX;
    ctx.shadowOffsetY = layer.shadowOffsetY;
  }
  def.draw(ctx, layer, layer.width, layer.height);
}

export function drawLayer(ctx: CanvasRenderingContext2D, layer: CanvasLayer) {
  if (!layer.visible) return;
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, layer.opacity));
  ctx.translate(layer.x, layer.y);
  ctx.rotate((layer.rotation * Math.PI) / 180);
  ctx.scale(layer.flipX ? -1 : 1, layer.flipY ? -1 : 1);

  if (layer.type === 'text') {
    drawTextLayer(ctx, layer);
  } else if (layer.type === 'image') {
    drawImageLayer(ctx, layer);
  } else if (layer.type === 'sticker') {
    drawStickerLayer(ctx, layer);
  }

  ctx.restore();
}

export function renderProjectToCanvas(
  ctx: CanvasRenderingContext2D,
  project: ThumbnailProject,
  scale = 1
) {
  const w = CANVAS_WIDTH * scale;
  const h = CANVAS_HEIGHT * scale;
  ctx.save();
  ctx.clearRect(0, 0, w, h);
  ctx.scale(scale, scale);

  drawBackground(ctx, project.background, CANVAS_WIDTH, CANVAS_HEIGHT);
  for (const layer of project.layers) {
    drawLayer(ctx, layer);
  }

  ctx.restore();
}

export async function preloadProjectImages(project: ThumbnailProject): Promise<void> {
  const urls: string[] = [];
  if (project.background.mode === 'image' && project.background.imageSrc) {
    urls.push(project.background.imageSrc);
  }
  for (const layer of project.layers) {
    if (layer.type === 'image' && layer.src) {
      urls.push(layer.src);
    }
  }
  await Promise.allSettled(urls.map((url) => loadImageAsync(url)));
}

export async function exportProjectDataUrl(
  project: ThumbnailProject,
  format: 'png' | 'jpeg' = 'png',
  quality = 0.92,
  scale = 1
): Promise<string> {
  await preloadProjectImages(project);
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    await document.fonts.ready;
  }
  const off = document.createElement('canvas');
  off.width = Math.round(CANVAS_WIDTH * scale);
  off.height = Math.round(CANVAS_HEIGHT * scale);
  const ctx = off.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');
  // For JPEG, always fill solid backdrop behind transparent canvas opacity
  if (format === 'jpeg') {
    ctx.fillStyle = project.background.solidColor || '#0F172A';
    ctx.fillRect(0, 0, off.width, off.height);
  }
  renderProjectToCanvas(ctx, project, scale);
  return off.toDataURL(format === 'png' ? 'image/png' : 'image/jpeg', quality);
}

export function renderPreviewDataUrl(project: ThumbnailProject, width = 320): string {
  const scale = width / CANVAS_WIDTH;
  const off = document.createElement('canvas');
  off.width = Math.round(CANVAS_WIDTH * scale);
  off.height = Math.round(CANVAS_HEIGHT * scale);
  const ctx = off.getContext('2d');
  if (!ctx) return '';
  renderProjectToCanvas(ctx, project, scale);
  return off.toDataURL('image/jpeg', 0.8);
}
