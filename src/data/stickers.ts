import type { StickerCategory, StickerLayer } from '../types';

export interface StickerDef {
  id: string;
  name: string;
  category: StickerCategory;
  defaultWidth: number;
  defaultHeight: number;
  defaultPrimary: string;
  defaultSecondary: string;
  defaultLabel?: string;
  supportsLabel?: boolean;
  draw: (ctx: CanvasRenderingContext2D, layer: StickerLayer, w: number, h: number) => void;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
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

function applyOptionalStroke(ctx: CanvasRenderingContext2D, layer: StickerLayer) {
  if (layer.strokeEnabled && layer.strokeWidth > 0) {
    ctx.strokeStyle = layer.strokeColor;
    ctx.lineWidth = layer.strokeWidth;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke();
  }
}

export const STICKER_CATEGORIES: { id: StickerCategory; label: string }[] = [
  { id: 'youtube', label: 'YouTube' },
  { id: 'arrows', label: 'Arrows' },
  { id: 'badges', label: 'Badges' },
  { id: 'effects', label: 'Effects' },
  { id: 'shapes', label: 'Shapes' },
  { id: 'bubbles', label: 'Bubbles' },
  { id: 'emojis', label: 'Emojis' },
];

export const STICKERS: StickerDef[] = [
  // ===== ARROWS =====
  {
    id: 'arrow_straight',
    name: 'Bold Arrow',
    category: 'arrows',
    defaultWidth: 200,
    defaultHeight: 110,
    defaultPrimary: '#EF4444',
    defaultSecondary: '#FFFFFF',
    draw: (ctx, layer, w, h) => {
      const hw = w / 2;
      const hh = h / 2;
      ctx.beginPath();
      ctx.moveTo(-hw * 0.92, -hh * 0.32);
      ctx.lineTo(hw * 0.16, -hh * 0.32);
      ctx.lineTo(hw * 0.16, -hh * 0.85);
      ctx.lineTo(hw * 0.95, 0);
      ctx.lineTo(hw * 0.16, hh * 0.85);
      ctx.lineTo(hw * 0.16, hh * 0.32);
      ctx.lineTo(-hw * 0.92, hh * 0.32);
      ctx.closePath();
      ctx.fillStyle = layer.primaryColor;
      ctx.fill();
      applyOptionalStroke(ctx, layer);
    },
  },
  {
    id: 'arrow_curved',
    name: 'Curved Arrow',
    category: 'arrows',
    defaultWidth: 220,
    defaultHeight: 150,
    defaultPrimary: '#EF4444',
    defaultSecondary: '#FFFFFF',
    draw: (ctx, layer, w, h) => {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(-w * 0.44, h * 0.34);
      ctx.quadraticCurveTo(-w * 0.1, -h * 0.5, w * 0.28, -h * 0.08);
      ctx.strokeStyle = layer.primaryColor;
      ctx.lineWidth = Math.max(10, Math.min(w, h) * 0.17);
      ctx.lineCap = 'round';
      ctx.stroke();

      // Arrowhead
      ctx.translate(w * 0.32, -h * 0.04);
      ctx.rotate(0.75);
      ctx.beginPath();
      ctx.moveTo(w * 0.14, 0);
      ctx.lineTo(-w * 0.13, -h * 0.22);
      ctx.lineTo(-w * 0.08, h * 0.22);
      ctx.closePath();
      ctx.fillStyle = layer.primaryColor;
      ctx.fill();
      if (layer.strokeEnabled && layer.strokeWidth > 0) {
        ctx.strokeStyle = layer.strokeColor;
        ctx.lineWidth = layer.strokeWidth * 0.6;
        ctx.stroke();
      }
      ctx.restore();
    },
  },
  {
    id: 'arrow_double',
    name: 'Double Arrow',
    category: 'arrows',
    defaultWidth: 230,
    defaultHeight: 96,
    defaultPrimary: '#FACC15',
    defaultSecondary: '#0F172A',
    draw: (ctx, layer, w, h) => {
      const hw = w / 2;
      const hh = h / 2;
      ctx.beginPath();
      ctx.moveTo(-hw * 0.94, 0);
      ctx.lineTo(-hw * 0.42, -hh * 0.85);
      ctx.lineTo(-hw * 0.42, -hh * 0.3);
      ctx.lineTo(hw * 0.42, -hh * 0.3);
      ctx.lineTo(hw * 0.42, -hh * 0.85);
      ctx.lineTo(hw * 0.94, 0);
      ctx.lineTo(hw * 0.42, hh * 0.85);
      ctx.lineTo(hw * 0.42, hh * 0.3);
      ctx.lineTo(-hw * 0.42, hh * 0.3);
      ctx.lineTo(-hw * 0.42, hh * 0.85);
      ctx.closePath();
      ctx.fillStyle = layer.primaryColor;
      ctx.fill();
      applyOptionalStroke(ctx, layer);
    },
  },
  {
    id: 'arrow_chevron',
    name: 'Chevron Pair',
    category: 'arrows',
    defaultWidth: 150,
    defaultHeight: 130,
    defaultPrimary: '#22D3EE',
    defaultSecondary: '#FFFFFF',
    draw: (ctx, layer, w, h) => {
      ctx.strokeStyle = layer.primaryColor;
      ctx.lineWidth = Math.max(10, Math.min(w, h) * 0.16);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (const offset of [-w * 0.18, w * 0.14]) {
        ctx.beginPath();
        ctx.moveTo(offset - w * 0.2, -h * 0.36);
        ctx.lineTo(offset + w * 0.14, 0);
        ctx.lineTo(offset - w * 0.2, h * 0.36);
        ctx.stroke();
      }
    },
  },

  // ===== YOUTUBE =====
  {
    id: 'yt_subscribe',
    name: 'Subscribe Button',
    category: 'youtube',
    defaultWidth: 270,
    defaultHeight: 78,
    defaultPrimary: '#DC2626',
    defaultSecondary: '#FFFFFF',
    defaultLabel: 'SUBSCRIBE',
    supportsLabel: true,
    draw: (ctx, layer, w, h) => {
      drawRoundedRect(ctx, -w / 2, -h / 2, w, h, h * 0.2);
      ctx.fillStyle = layer.primaryColor;
      ctx.fill();
      applyOptionalStroke(ctx, layer);

      const label = layer.label || 'SUBSCRIBE';
      ctx.fillStyle = layer.secondaryColor;
      ctx.font = `900 ${Math.round(h * 0.43)}px "Montserrat", Arial, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, 0, 2);
    },
  },
  {
    id: 'yt_subscribe_bell',
    name: 'Subscribe + Bell',
    category: 'youtube',
    defaultWidth: 320,
    defaultHeight: 82,
    defaultPrimary: '#DC2626',
    defaultSecondary: '#FFFFFF',
    defaultLabel: 'SUBSCRIBE',
    supportsLabel: true,
    draw: (ctx, layer, w, h) => {
      drawRoundedRect(ctx, -w / 2, -h / 2, w * 0.78, h, h * 0.22);
      ctx.fillStyle = layer.primaryColor;
      ctx.fill();
      applyOptionalStroke(ctx, layer);

      ctx.fillStyle = layer.secondaryColor;
      ctx.font = `900 ${Math.round(h * 0.4)}px "Montserrat", Arial, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(layer.label || 'SUBSCRIBE', -w * 0.11, 2);

      // Bell circle
      const bx = w * 0.39;
      ctx.beginPath();
      ctx.arc(bx, 0, h * 0.46, 0, Math.PI * 2);
      ctx.fillStyle = '#FACC15';
      ctx.fill();
      if (layer.strokeEnabled && layer.strokeWidth > 0) {
        ctx.strokeStyle = layer.strokeColor;
        ctx.lineWidth = layer.strokeWidth * 0.6;
        ctx.stroke();
      }
      // Simple vector bell
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.arc(bx, -h * 0.04, h * 0.17, Math.PI, 0);
      ctx.lineTo(bx + h * 0.22, h * 0.16);
      ctx.lineTo(bx - h * 0.22, h * 0.16);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.arc(bx, h * 0.2, h * 0.06, 0, Math.PI * 2);
      ctx.fill();
    },
  },
  {
    id: 'yt_logo',
    name: 'YouTube Logo',
    category: 'youtube',
    defaultWidth: 160,
    defaultHeight: 112,
    defaultPrimary: '#FF0000',
    defaultSecondary: '#FFFFFF',
    draw: (ctx, layer, w, h) => {
      drawRoundedRect(ctx, -w / 2, -h / 2, w, h, h * 0.28);
      ctx.fillStyle = layer.primaryColor;
      ctx.fill();
      applyOptionalStroke(ctx, layer);

      ctx.beginPath();
      ctx.moveTo(-w * 0.12, -h * 0.22);
      ctx.lineTo(w * 0.2, 0);
      ctx.lineTo(-w * 0.12, h * 0.22);
      ctx.closePath();
      ctx.fillStyle = layer.secondaryColor;
      ctx.fill();
    },
  },
  {
    id: 'yt_play_circle',
    name: 'Play Button',
    category: 'youtube',
    defaultWidth: 140,
    defaultHeight: 140,
    defaultPrimary: '#E11D48',
    defaultSecondary: '#FFFFFF',
    draw: (ctx, layer, w, h) => {
      const r = Math.min(w, h) / 2;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.92, 0, Math.PI * 2);
      ctx.fillStyle = layer.primaryColor;
      ctx.fill();
      applyOptionalStroke(ctx, layer);

      ctx.beginPath();
      ctx.moveTo(-r * 0.24, -r * 0.36);
      ctx.lineTo(r * 0.4, 0);
      ctx.lineTo(-r * 0.24, r * 0.36);
      ctx.closePath();
      ctx.fillStyle = layer.secondaryColor;
      ctx.fill();
    },
  },
  {
    id: 'yt_live',
    name: 'Live Badge',
    category: 'youtube',
    defaultWidth: 148,
    defaultHeight: 62,
    defaultPrimary: '#DC2626',
    defaultSecondary: '#FFFFFF',
    defaultLabel: 'LIVE',
    supportsLabel: true,
    draw: (ctx, layer, w, h) => {
      drawRoundedRect(ctx, -w / 2, -h / 2, w, h, h * 0.24);
      ctx.fillStyle = layer.primaryColor;
      ctx.fill();
      applyOptionalStroke(ctx, layer);
      ctx.beginPath();
      ctx.arc(-w * 0.28, 0, h * 0.16, 0, Math.PI * 2);
      ctx.fillStyle = layer.secondaryColor;
      ctx.fill();
      ctx.fillStyle = layer.secondaryColor;
      ctx.font = `900 ${Math.round(h * 0.48)}px "Montserrat", Arial, sans-serif`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(layer.label || 'LIVE', -w * 0.1, 2);
    },
  },

  // ===== BADGES =====
  {
    id: 'badge_burst',
    name: 'Starburst Badge',
    category: 'badges',
    defaultWidth: 170,
    defaultHeight: 170,
    defaultPrimary: '#FACC15',
    defaultSecondary: '#0F172A',
    defaultLabel: 'NEW!',
    supportsLabel: true,
    draw: (ctx, layer, w, h) => {
      const outerR = Math.min(w, h) * 0.48;
      const innerR = outerR * 0.72;
      const spikes = 14;
      ctx.beginPath();
      for (let i = 0; i < spikes * 2; i++) {
        const angle = (i * Math.PI) / spikes - Math.PI / 2;
        const r = i % 2 === 0 ? outerR : innerR;
        const x = Math.cos(angle) * r;
        const y = Math.sin(angle) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fillStyle = layer.primaryColor;
      ctx.fill();
      applyOptionalStroke(ctx, layer);

      ctx.fillStyle = layer.secondaryColor;
      ctx.font = `900 ${Math.round(outerR * 0.46)}px "Anton", Impact, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(layer.label || 'NEW!', 0, 2);
    },
  },
  {
    id: 'badge_pill',
    name: 'Label Banner',
    category: 'badges',
    defaultWidth: 220,
    defaultHeight: 64,
    defaultPrimary: '#10B981',
    defaultSecondary: '#FFFFFF',
    defaultLabel: 'TOP PICK',
    supportsLabel: true,
    draw: (ctx, layer, w, h) => {
      drawRoundedRect(ctx, -w / 2, -h / 2, w, h, h * 0.2);
      ctx.fillStyle = layer.primaryColor;
      ctx.fill();
      applyOptionalStroke(ctx, layer);
      ctx.fillStyle = layer.secondaryColor;
      ctx.font = `800 ${Math.round(h * 0.46)}px "Montserrat", Arial, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(layer.label || 'TOP PICK', 0, 2);
    },
  },
  {
    id: 'badge_vs',
    name: 'VS Circle',
    category: 'badges',
    defaultWidth: 136,
    defaultHeight: 136,
    defaultPrimary: '#FACC15',
    defaultSecondary: '#0F172A',
    defaultLabel: 'VS',
    supportsLabel: true,
    draw: (ctx, layer, w, h) => {
      const r = Math.min(w, h) * 0.47;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fillStyle = layer.primaryColor;
      ctx.fill();
      applyOptionalStroke(ctx, layer);
      ctx.fillStyle = layer.secondaryColor;
      ctx.font = `900 ${Math.round(r * 0.92)}px "Anton", Impact, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(layer.label || 'VS', 0, 4);
    },
  },
  {
    id: 'badge_crown',
    name: 'Crown',
    category: 'badges',
    defaultWidth: 160,
    defaultHeight: 120,
    defaultPrimary: '#F59E0B',
    defaultSecondary: '#FEF08A',
    draw: (ctx, layer, w, h) => {
      ctx.beginPath();
      ctx.moveTo(-w * 0.42, h * 0.35);
      ctx.lineTo(-w * 0.48, -h * 0.25);
      ctx.lineTo(-w * 0.18, h * 0.05);
      ctx.lineTo(0, -h * 0.42);
      ctx.lineTo(w * 0.18, h * 0.05);
      ctx.lineTo(w * 0.48, -h * 0.25);
      ctx.lineTo(w * 0.42, h * 0.35);
      ctx.closePath();
      ctx.fillStyle = layer.primaryColor;
      ctx.fill();
      applyOptionalStroke(ctx, layer);
      // Base band
      drawRoundedRect(ctx, -w * 0.42, h * 0.22, w * 0.84, h * 0.18, 6);
      ctx.fillStyle = layer.secondaryColor;
      ctx.fill();
    },
  },

  // ===== EFFECTS =====
  {
    id: 'effect_fire',
    name: 'Fire Flame',
    category: 'effects',
    defaultWidth: 150,
    defaultHeight: 185,
    defaultPrimary: '#F97316',
    defaultSecondary: '#FDE047',
    draw: (ctx, layer, w, h) => {
      ctx.beginPath();
      ctx.moveTo(0, -h * 0.48);
      ctx.bezierCurveTo(w * 0.38, -h * 0.22, w * 0.52, h * 0.28, 0, h * 0.48);
      ctx.bezierCurveTo(-w * 0.52, h * 0.28, -w * 0.38, -h * 0.22, 0, -h * 0.48);
      ctx.closePath();
      ctx.fillStyle = layer.primaryColor;
      ctx.fill();
      applyOptionalStroke(ctx, layer);

      ctx.beginPath();
      ctx.moveTo(0, -h * 0.12);
      ctx.bezierCurveTo(w * 0.22, h * 0.04, w * 0.28, h * 0.32, 0, h * 0.42);
      ctx.bezierCurveTo(-w * 0.28, h * 0.32, -w * 0.22, h * 0.04, 0, -h * 0.12);
      ctx.closePath();
      ctx.fillStyle = layer.secondaryColor;
      ctx.fill();
    },
  },
  {
    id: 'effect_lightning',
    name: 'Lightning Bolt',
    category: 'effects',
    defaultWidth: 140,
    defaultHeight: 200,
    defaultPrimary: '#FACC15',
    defaultSecondary: '#FFFFFF',
    draw: (ctx, layer, w, h) => {
      ctx.beginPath();
      ctx.moveTo(w * 0.14, -h * 0.48);
      ctx.lineTo(-w * 0.36, h * 0.04);
      ctx.lineTo(0, h * 0.04);
      ctx.lineTo(-w * 0.16, h * 0.48);
      ctx.lineTo(w * 0.38, -h * 0.08);
      ctx.lineTo(w * 0.04, -h * 0.08);
      ctx.closePath();
      ctx.fillStyle = layer.primaryColor;
      ctx.fill();
      applyOptionalStroke(ctx, layer);
    },
  },
  {
    id: 'effect_sparkles',
    name: 'Sparkle Stars',
    category: 'effects',
    defaultWidth: 160,
    defaultHeight: 160,
    defaultPrimary: '#FDE047',
    defaultSecondary: '#FFFFFF',
    draw: (ctx, layer, w, h) => {
      const draw4Star = (cx: number, cy: number, r: number, color: string) => {
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4;
          const rad = i % 2 === 0 ? r : r * 0.26;
          const x = cx + Math.cos(a) * rad;
          const y = cy + Math.sin(a) * rad;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fillStyle = color;
        ctx.fill();
      };
      draw4Star(-w * 0.08, 0, Math.min(w, h) * 0.38, layer.primaryColor);
      draw4Star(w * 0.28, -h * 0.26, Math.min(w, h) * 0.18, layer.secondaryColor);
      draw4Star(w * 0.24, h * 0.28, Math.min(w, h) * 0.13, layer.primaryColor);
    },
  },
  {
    id: 'effect_glow_orb',
    name: 'Glow Orb',
    category: 'effects',
    defaultWidth: 320,
    defaultHeight: 320,
    defaultPrimary: '#E11D48',
    defaultSecondary: '#FB7185',
    draw: (ctx, layer, w, h) => {
      const r = Math.min(w, h) / 2;
      const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
      grad.addColorStop(0, layer.primaryColor);
      grad.addColorStop(0.5, layer.secondaryColor + '55');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
    },
  },

  // ===== SHAPES =====
  {
    id: 'shape_circle_ring',
    name: 'Focus Ring',
    category: 'shapes',
    defaultWidth: 220,
    defaultHeight: 220,
    defaultPrimary: '#EF4444',
    defaultSecondary: '#FFFFFF',
    draw: (ctx, layer, w, h) => {
      ctx.beginPath();
      ctx.ellipse(0, 0, w * 0.44, h * 0.44, 0, 0, Math.PI * 2);
      ctx.strokeStyle = layer.primaryColor;
      ctx.lineWidth = Math.max(8, Math.min(w, h) * 0.08);
      ctx.stroke();
    },
  },
  {
    id: 'shape_dashed_ring',
    name: 'Dashed Circle',
    category: 'shapes',
    defaultWidth: 220,
    defaultHeight: 220,
    defaultPrimary: '#FACC15',
    defaultSecondary: '#FFFFFF',
    draw: (ctx, layer, w, h) => {
      ctx.save();
      ctx.setLineDash([18, 12]);
      ctx.beginPath();
      ctx.ellipse(0, 0, w * 0.44, h * 0.44, 0, 0, Math.PI * 2);
      ctx.strokeStyle = layer.primaryColor;
      ctx.lineWidth = Math.max(6, Math.min(w, h) * 0.055);
      ctx.stroke();
      ctx.restore();
    },
  },
  {
    id: 'shape_star',
    name: 'Star',
    category: 'shapes',
    defaultWidth: 150,
    defaultHeight: 150,
    defaultPrimary: '#FACC15',
    defaultSecondary: '#0F172A',
    draw: (ctx, layer, w, h) => {
      const outerR = Math.min(w, h) * 0.48;
      const innerR = outerR * 0.42;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI) / 5 - Math.PI / 2;
        const r = i % 2 === 0 ? outerR : innerR;
        const x = Math.cos(a) * r;
        const y = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fillStyle = layer.primaryColor;
      ctx.fill();
      applyOptionalStroke(ctx, layer);
    },
  },
  {
    id: 'shape_rect',
    name: 'Accent Card',
    category: 'shapes',
    defaultWidth: 340,
    defaultHeight: 180,
    defaultPrimary: '#E11D48',
    defaultSecondary: '#FFFFFF',
    draw: (ctx, layer, w, h) => {
      drawRoundedRect(ctx, -w / 2, -h / 2, w, h, Math.min(w, h) * 0.12);
      ctx.fillStyle = layer.primaryColor;
      ctx.fill();
      applyOptionalStroke(ctx, layer);
    },
  },
  {
    id: 'shape_stripe',
    name: 'Diagonal Bar',
    category: 'shapes',
    defaultWidth: 460,
    defaultHeight: 72,
    defaultPrimary: '#FACC15',
    defaultSecondary: '#0F172A',
    draw: (ctx, layer, w, h) => {
      const skew = h * 0.4;
      ctx.beginPath();
      ctx.moveTo(-w / 2 + skew, -h / 2);
      ctx.lineTo(w / 2, -h / 2);
      ctx.lineTo(w / 2 - skew, h / 2);
      ctx.lineTo(-w / 2, h / 2);
      ctx.closePath();
      ctx.fillStyle = layer.primaryColor;
      ctx.fill();
      applyOptionalStroke(ctx, layer);
    },
  },
  {
    id: 'shape_crescent',
    name: 'Crescent Moon',
    category: 'shapes',
    defaultWidth: 180,
    defaultHeight: 180,
    defaultPrimary: '#D4AF37',
    defaultSecondary: '#064E3B',
    draw: (ctx, layer, w, h) => {
      const r = Math.min(w, h) * 0.44;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0.35 * Math.PI, 1.65 * Math.PI, false);
      ctx.arc(r * 0.36, 0, r * 0.82, 1.55 * Math.PI, 0.45 * Math.PI, true);
      ctx.closePath();
      ctx.fillStyle = layer.primaryColor;
      ctx.fill();
      applyOptionalStroke(ctx, layer);
    },
  },
  {
    id: 'shape_arch',
    name: 'Islamic Arch',
    category: 'shapes',
    defaultWidth: 260,
    defaultHeight: 360,
    defaultPrimary: '#D4AF37',
    defaultSecondary: '#064E3B',
    draw: (ctx, layer, w, h) => {
      ctx.beginPath();
      ctx.moveTo(-w * 0.46, h * 0.48);
      ctx.lineTo(-w * 0.46, -h * 0.06);
      ctx.quadraticCurveTo(-w * 0.46, -h * 0.36, 0, -h * 0.48);
      ctx.quadraticCurveTo(w * 0.46, -h * 0.36, w * 0.46, -h * 0.06);
      ctx.lineTo(w * 0.46, h * 0.48);
      ctx.closePath();
      ctx.strokeStyle = layer.primaryColor;
      ctx.lineWidth = Math.max(4, Math.min(w, h) * 0.025);
      ctx.stroke();
    },
  },
  {
    id: 'shape_corner_frame',
    name: 'Camera Frame',
    category: 'shapes',
    defaultWidth: 420,
    defaultHeight: 280,
    defaultPrimary: '#FFFFFF',
    defaultSecondary: '#E11D48',
    draw: (ctx, layer, w, h) => {
      const len = Math.min(w, h) * 0.2;
      const hw = w * 0.48;
      const hh = h * 0.48;
      ctx.strokeStyle = layer.primaryColor;
      ctx.lineWidth = 6;
      ctx.lineCap = 'square';
      const corners = [
        [-hw, -hh, len, 0, 0, len],
        [hw, -hh, -len, 0, 0, len],
        [-hw, hh, len, 0, 0, -len],
        [hw, hh, -len, 0, 0, -len],
      ];
      for (const [x, y, dx, , , dy] of corners) {
        ctx.beginPath();
        ctx.moveTo(x + dx, y);
        ctx.lineTo(x, y);
        ctx.lineTo(x, y + dy);
        ctx.stroke();
      }
    },
  },
  {
    id: 'shape_hexagon',
    name: 'Hexagon',
    category: 'shapes',
    defaultWidth: 180,
    defaultHeight: 160,
    defaultPrimary: '#38BDF8',
    defaultSecondary: '#0F172A',
    draw: (ctx, layer, w, h) => {
      const r = Math.min(w, h) * 0.48;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3 - Math.PI / 6;
        const x = Math.cos(a) * r;
        const y = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fillStyle = layer.primaryColor;
      ctx.fill();
      applyOptionalStroke(ctx, layer);
    },
  },

  // ===== BUBBLES =====
  {
    id: 'bubble_speech',
    name: 'Speech Bubble',
    category: 'bubbles',
    defaultWidth: 260,
    defaultHeight: 140,
    defaultPrimary: '#FFFFFF',
    defaultSecondary: '#0F172A',
    defaultLabel: 'WAIT WHAT?!',
    supportsLabel: true,
    draw: (ctx, layer, w, h) => {
      const bh = h * 0.78;
      drawRoundedRect(ctx, -w / 2, -h / 2, w, bh, Math.min(w, bh) * 0.24);
      ctx.fillStyle = layer.primaryColor;
      ctx.fill();
      applyOptionalStroke(ctx, layer);

      // Tail
      ctx.beginPath();
      ctx.moveTo(-w * 0.16, -h / 2 + bh - 4);
      ctx.lineTo(-w * 0.26, h / 2);
      ctx.lineTo(w * 0.04, -h / 2 + bh - 4);
      ctx.closePath();
      ctx.fillStyle = layer.primaryColor;
      ctx.fill();

      ctx.fillStyle = layer.secondaryColor;
      ctx.font = `900 ${Math.round(bh * 0.28)}px "Montserrat", Arial, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(layer.label || 'WAIT WHAT?!', 0, -h / 2 + bh / 2);
    },
  },
  {
    id: 'bubble_shout',
    name: 'Shout Burst',
    category: 'bubbles',
    defaultWidth: 260,
    defaultHeight: 155,
    defaultPrimary: '#FACC15',
    defaultSecondary: '#0F172A',
    defaultLabel: 'OMG!',
    supportsLabel: true,
    draw: (ctx, layer, w, h) => {
      const spikes = 12;
      ctx.beginPath();
      for (let i = 0; i < spikes * 2; i++) {
        const angle = (i * Math.PI) / spikes;
        const factor = i % 2 === 0 ? 1 : 0.74;
        const x = Math.cos(angle) * (w / 2) * factor;
        const y = Math.sin(angle) * (h / 2) * factor;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fillStyle = layer.primaryColor;
      ctx.fill();
      applyOptionalStroke(ctx, layer);

      ctx.fillStyle = layer.secondaryColor;
      ctx.font = `900 ${Math.round(h * 0.34)}px "Bangers", Impact, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(layer.label || 'OMG!', 0, 4);
    },
  },
  {
    id: 'bubble_pill_note',
    name: 'Callout Tag',
    category: 'bubbles',
    defaultWidth: 220,
    defaultHeight: 68,
    defaultPrimary: '#0F172A',
    defaultSecondary: '#FFFFFF',
    defaultLabel: 'WATCH THIS',
    supportsLabel: true,
    draw: (ctx, layer, w, h) => {
      drawRoundedRect(ctx, -w / 2, -h / 2, w, h, h / 2);
      ctx.fillStyle = layer.primaryColor;
      ctx.fill();
      applyOptionalStroke(ctx, layer);
      ctx.fillStyle = layer.secondaryColor;
      ctx.font = `800 ${Math.round(h * 0.38)}px "Poppins", Arial, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(layer.label || 'WATCH THIS', 0, 1);
    },
  },

  // ===== EMOJIS =====
  ...['🔥', '🤯', '😱', '💰', '🚀', '✅', '❌', '⭐', '👀', '💯', '🎯', '🏆', '🎮', '💡', '👑', '⚡'].map(
    (emoji, idx): StickerDef => ({
      id: `emoji_${idx}`,
      name: emoji,
      category: 'emojis',
      defaultWidth: 120,
      defaultHeight: 120,
      defaultPrimary: '#FFFFFF',
      defaultSecondary: '#000000',
      defaultLabel: emoji,
      supportsLabel: true,
      draw: (ctx, layer, w, h) => {
        const size = Math.min(w, h) * 0.85;
        ctx.font = `${Math.round(size)}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(layer.label || emoji, 0, size * 0.05);
      },
    })
  ),
];

export const STICKER_MAP = new Map<string, StickerDef>(STICKERS.map((s) => [s.id, s]));
