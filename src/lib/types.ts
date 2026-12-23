import type { ComponentType } from 'react';
import type { z } from 'zod';

export type Kind = 'icon' | 'sticker' | 'icon3d' | 'card3d' | 'banner' | 'video' | 'scene' | 'widget';

/** Directory name under drops/<date>/ for each kind. */
export const KIND_DIRS: Record<Kind, string> = {
  icon: 'icons',
  sticker: 'stickers',
  icon3d: 'icons3d',
  card3d: 'cards3d',
  banner: 'banners',
  video: 'videos',
  scene: 'scenes',
  widget: 'widgets',
};
export const DIR_KINDS = Object.fromEntries(Object.entries(KIND_DIRS).map(([k, d]) => [d, k])) as Record<string, Kind>;

export const KIND_LABELS: Record<Kind, string> = {
  icon: 'Icons',
  sticker: 'Stickers',
  icon3d: '3D Icons',
  card3d: '3D Cards',
  banner: 'Banners',
  video: 'Video Templates',
  scene: 'Scenes',
  widget: 'Pixel Widgets',
};

/** Occasions/use-cases for video templates. The daily drop rotates through these. */
export const VIDEO_CATEGORIES = [
  'launch',
  'tech',
  'greeting',
  'announcement',
  'countdown',
  'promo',
  'quote',
  'event',
  'thank-you',
  'milestone',
  'intro',
  'lower-third',
] as const;
export type VideoCategory = (typeof VIDEO_CATEGORIES)[number];

export interface AssetMeta {
  kind: Kind;
  name: string;
  /** Required for videos: what occasion the template is for. */
  category?: VideoCategory;
  description?: string;
  tags?: string[];
}

export interface VideoConfig {
  width: number;
  height: number;
  fps: number;
  durationInFrames: number;
}

/** Animated SVG scenes: canvas size and loop length (SMIL durations must divide it). */
export interface SceneConfig {
  width: number;
  height: number;
  loop: number;
}

/** Pixel widgets: card size in px and loop length in seconds. */
export interface WidgetConfig {
  width: number;
  height: number;
  loop: number;
}

/** Light-beam project cards: a small 3D object on a dark card lit by seeded beams. */
export const CARD3D_SIZE = { width: 592, height: 210 };

/** Banner components receive the target canvas size alongside their params. */
export interface BannerSize {
  width: number;
  height: number;
}

export const BANNER_SIZES: Record<string, BannerSize> = {
  og: { width: 1200, height: 630 },
  x: { width: 1600, height: 900 },
  linkedin: { width: 1584, height: 396 },
  youtube: { width: 2560, height: 1440 },
  square: { width: 1080, height: 1080 },
};

/**
 * The contract every drops/<date>/<kind>/<slug>/index.tsx must satisfy.
 * - icon:   default export renders a single <svg viewBox=...> (no width/height)
 * - sticker: like icon, built with <Sticker>/<Doodle>/<Line> from @/kit and a stickerSchema()
 * - icon3d: default export renders react-three-fiber objects (no <Canvas>)
 * - card3d: like icon3d, plus a beamSchema(); the renderer adds the seeded light-beam card
 * - banner: default export renders a full-bleed element of size props.width x props.height
 * - video:  default export is a Remotion composition component; `video` config required
 * - scene:  default export renders one root <svg viewBox> animated with SMIL; `scene` config required
 * - widget: default export renders one <PixelWidget> from @/kit with a ditherSchema(); `widget` config required
 */
export interface AssetModule<S extends z.AnyZodObject = z.AnyZodObject> {
  meta: AssetMeta;
  schema: S;
  variants: Record<string, Partial<z.input<S>>>;
  default: ComponentType<any>;
  video?: VideoConfig;
  scene?: SceneConfig;
  widget?: WidgetConfig;
}

export interface DropInfo {
  date: string;
  theme: string;
  description: string;
  palette: string[];
  /** Names from PALETTES / FONT_PAIRINGS the drop started from (used to rotate directions). */
  direction?: { palette: string; fonts: string };
  /** The ideas.md / ideas-gathered.md entry the kit was built from. Claude names the kit
   *  itself (often with an invented brand), so the theme can't tell which idea was used. */
  idea?: string;
}

export interface AssetRef {
  id: string; // "<date>/<dir>/<slug>"
  date: string;
  kind: Kind;
  slug: string;
}

export function parseAssetPath(path: string): AssetRef | null {
  const m = path.match(/drops\/(\d{4}-\d{2}-\d{2}(?:-\d+)?)\/([a-z0-9]+)\/([a-z0-9-]+)\/index\.tsx$/);
  if (!m || !DIR_KINDS[m[2]]) return null;
  return { id: `${m[1]}/${m[2]}/${m[3]}`, date: m[1], kind: DIR_KINDS[m[2]], slug: m[3] };
}

/** Resolve a variant name (or 'default') to fully-parsed params. */
export function resolveParams(mod: AssetModule, variant = 'default'): Record<string, unknown> {
  const overrides = variant === 'default' ? {} : (mod.variants[variant] ?? {});
  return mod.schema.parse(overrides);
}

export const variantNames = (mod: AssetModule) => ['default', ...Object.keys(mod.variants)];
