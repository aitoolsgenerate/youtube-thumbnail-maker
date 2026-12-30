export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;

export type LayerType = 'text' | 'image' | 'sticker';

export interface BaseLayer {
  id: string;
  type: LayerType;
  name: string;
  x: number; // center X on 1280x720 canvas
  y: number; // center Y on 1280x720 canvas
  width: number;
  height: number;
  rotation: number; // degrees
  opacity: number; // 0..1
  visible: boolean;
  locked: boolean;
  flipX?: boolean;
  flipY?: boolean;
}

export interface TextLayer extends BaseLayer {
  type: 'text';
  text: string;
  fontFamily: string;
  fontSize: number;
  fontWeight: number; // 400 | 600 | 700 | 800 | 900
  italic: boolean;
  align: 'left' | 'center' | 'right';
  color: string;
  letterSpacing: number; // px
  lineHeight: number; // multiplier e.g. 1.05
  // Text background box
  bgEnabled: boolean;
  bgColor: string;
  bgOpacity: number;
  bgPaddingX: number;
  bgPaddingY: number;
  bgRadius: number;
  // Stroke / outline
  strokeEnabled: boolean;
  strokeColor: string;
  strokeWidth: number;
  // Shadow / glow
  shadowEnabled: boolean;
  shadowColor: string;
  shadowBlur: number;
  shadowOffsetX: number;
  shadowOffsetY: number;
  // Optional subtle uppercase toggle
  uppercase?: boolean;
}

export type ImageShape = 'rect' | 'rounded' | 'circle';

export interface ImageLayer extends BaseLayer {
  type: 'image';
  src: string; // data URL (possibly cropped or background-erased)
  originalSrc?: string; // original uploaded image before crop/erase
  shape: ImageShape;
  cornerRadius: number;
  // Border
  borderEnabled: boolean;
  borderColor: string;
  borderWidth: number;
  // Shadow / glow
  shadowEnabled: boolean;
  shadowColor: string;
  shadowBlur: number;
  shadowOffsetX: number;
  shadowOffsetY: number;
  // Color filters
  brightness: number; // 0..200 (%)
  contrast: number; // 0..200 (%)
  saturation: number; // 0..200 (%)
  blur: number; // 0..30 (px)
}

export type StickerCategory =
  | 'arrows'
  | 'shapes'
  | 'youtube'
  | 'effects'
  | 'bubbles'
  | 'badges'
  | 'emojis';

export interface StickerLayer extends BaseLayer {
  type: 'sticker';
  stickerId: string;
  primaryColor: string;
  secondaryColor: string;
  label?: string; // for badges, subscribe buttons, speech bubbles, emojis
  strokeEnabled: boolean;
  strokeColor: string;
  strokeWidth: number;
  shadowEnabled: boolean;
  shadowColor: string;
  shadowBlur: number;
  shadowOffsetX: number;
  shadowOffsetY: number;
}

export type CanvasLayer = TextLayer | ImageLayer | StickerLayer;

export type BackgroundMode = 'solid' | 'gradient' | 'image';

export type BackgroundPattern =
  | 'none'
  | 'grid'
  | 'dots'
  | 'sunburst'
  | 'diagonal'
  | 'halftone'
  | 'islamic'
  | 'scanlines';

export interface BackgroundConfig {
  mode: BackgroundMode;
  solidColor: string;
  gradientStart: string;
  gradientEnd: string;
  gradientAngle: number; // degrees
  gradientType: 'linear' | 'radial';
  imageSrc: string | null;
  blur: number; // 0..30 px
  brightness: number; // 0..200 %
  contrast: number; // 0..200 %
  opacity: number; // 0..1
  vignette: number; // 0..1
  pattern: BackgroundPattern;
  patternColor: string;
  patternOpacity: number; // 0..1
}

export interface ThumbnailProject {
  id: string;
  name: string;
  category?: string;
  updatedAt: number;
  createdAt: number;
  background: BackgroundConfig;
  layers: CanvasLayer[];
}

export interface SavedProjectEntry {
  project: ThumbnailProject;
  previewDataUrl: string;
}

export type TemplateCategory =
  | 'Gaming'
  | 'Education'
  | 'Technology'
  | 'Business'
  | 'E-commerce'
  | 'Vlogging'
  | 'Cooking'
  | 'Travel'
  | 'News'
  | 'Kids Videos'
  | 'Islamic Videos'
  | 'Entertainment'
  | 'Fitness'
  | 'Tutorials'
  | 'Product Reviews';

export interface TemplateDef {
  id: string;
  name: string;
  category: TemplateCategory;
  tags: string[];
  background: BackgroundConfig;
  layers: CanvasLayer[];
}

export interface PresetDef {
  id: string;
  name: string;
  subtitle: string;
  swatch: [string, string, string];
  background: Partial<BackgroundConfig>;
  headingStyle: {
    fontFamily: string;
    color: string;
    strokeEnabled: boolean;
    strokeColor: string;
    strokeWidth: number;
    shadowEnabled: boolean;
    shadowColor: string;
    shadowBlur: number;
    shadowOffsetX: number;
    shadowOffsetY: number;
    bgEnabled: boolean;
    bgColor: string;
  };
  subtitleStyle: {
    fontFamily: string;
    color: string;
    bgEnabled: boolean;
    bgColor: string;
    strokeEnabled: boolean;
    strokeColor: string;
    strokeWidth: number;
  };
  accentColor: string;
}

export type SidebarTab =
  | 'templates'
  | 'presets'
  | 'text'
  | 'uploads'
  | 'elements'
  | 'background'
  | 'layers';

export interface UploadedAsset {
  id: string;
  name: string;
  src: string;
  width: number;
  height: number;
  addedAt: number;
}
