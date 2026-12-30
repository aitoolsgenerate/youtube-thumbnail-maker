import type { BackgroundConfig } from '../types';

export interface FontOption {
  label: string;
  family: string;
  category: 'Display' | 'Sans' | 'Serif';
  sampleWeight: number;
}

export const THUMBNAIL_FONTS: FontOption[] = [
  { label: 'Impact', family: 'Impact, "Arial Black", sans-serif', category: 'Display', sampleWeight: 900 },
  { label: 'Anton', family: '"Anton", Impact, sans-serif', category: 'Display', sampleWeight: 400 },
  { label: 'Bebas Neue', family: '"Bebas Neue", Impact, sans-serif', category: 'Display', sampleWeight: 400 },
  { label: 'Bangers', family: '"Bangers", Impact, sans-serif', category: 'Display', sampleWeight: 400 },
  { label: 'Oswald', family: '"Oswald", "Arial Narrow", sans-serif', category: 'Display', sampleWeight: 700 },
  { label: 'Montserrat', family: '"Montserrat", Arial, sans-serif', category: 'Sans', sampleWeight: 900 },
  { label: 'Poppins', family: '"Poppins", Arial, sans-serif', category: 'Sans', sampleWeight: 800 },
  { label: 'Roboto', family: '"Roboto", Arial, sans-serif', category: 'Sans', sampleWeight: 900 },
  { label: 'Arial', family: 'Arial, Helvetica, sans-serif', category: 'Sans', sampleWeight: 700 },
  { label: 'Playfair Display', family: '"Playfair Display", Georgia, serif', category: 'Serif', sampleWeight: 900 },
  { label: 'Georgia', family: 'Georgia, "Times New Roman", serif', category: 'Serif', sampleWeight: 700 },
];

export const COLOR_SWATCHES = [
  '#FFFFFF',
  '#0F172A',
  '#000000',
  '#FACC15',
  '#FB923C',
  '#EF4444',
  '#E11D48',
  '#EC4899',
  '#A855F7',
  '#6366F1',
  '#3B82F6',
  '#06B6D4',
  '#10B981',
  '#22C55E',
  '#84CC16',
  '#D4AF37',
];

export interface GradientCombo {
  name: string;
  start: string;
  end: string;
  angle: number;
  type: 'linear' | 'radial';
}

export const GRADIENT_COMBOS: GradientCombo[] = [
  { name: 'Crimson Studio', start: '#9F1239', end: '#09090B', angle: 135, type: 'linear' },
  { name: 'Electric Sky', start: '#0284C7', end: '#1E1B4B', angle: 135, type: 'linear' },
  { name: 'Solar Blaze', start: '#F59E0B', end: '#DC2626', angle: 120, type: 'linear' },
  { name: 'Emerald Dusk', start: '#065F46', end: '#022C22', angle: 145, type: 'radial' },
  { name: 'Cyber Night', start: '#1E1B4B', end: '#0F172A', angle: 135, type: 'linear' },
  { name: 'Ocean Glow', start: '#0EA5E9', end: '#0F766E', angle: 135, type: 'linear' },
  { name: 'Sunset Punch', start: '#FB7185', end: '#F59E0B', angle: 135, type: 'linear' },
  { name: 'Champagne Noir', start: '#292524', end: '#0C0A09', angle: 135, type: 'radial' },
  { name: 'Bright Citrus', start: '#FDE047', end: '#F97316', angle: 135, type: 'linear' },
  { name: 'Clean Frost', start: '#F8FAFC', end: '#CBD5E1', angle: 145, type: 'linear' },
  { name: 'Royal Gold', start: '#1C1917', end: '#713F12', angle: 135, type: 'linear' },
  { name: 'Mint Flash', start: '#34D399', end: '#0284C7', angle: 125, type: 'linear' },
];

export const DEFAULT_BACKGROUND: BackgroundConfig = {
  mode: 'gradient',
  solidColor: '#0F172A',
  gradientStart: '#1E293B',
  gradientEnd: '#090D16',
  gradientAngle: 135,
  gradientType: 'linear',
  imageSrc: null,
  blur: 0,
  brightness: 100,
  contrast: 100,
  opacity: 1,
  vignette: 0.3,
  pattern: 'grid',
  patternColor: '#FFFFFF',
  patternOpacity: 0.06,
};
