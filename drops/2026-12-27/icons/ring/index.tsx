import type { SVGProps } from 'react';
import { HeartIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema, type Glyph } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: 'Ring',
  description: 'Engagement ring with a cut stone. Marks the ceremony section and the "just engaged" sign-up step.',
  tags: ['wedding', 'ring', 'engagement', 'proposal', 'marriage'],
};

export const schema = iconSchema({ primary: '#000000', accent: '#2EF2C4', surface: '#E6FFFA' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  regular: { weight: 'regular' },
  bold: { weight: 'bold' },
  thin: { weight: 'thin' },
  duotone: { weight: 'duotone', primary: '#06303F' },
  tile: { container: 'squircle', fill: 'solid', surface: '#021B26', primary: '#2EF2C4', scale: 0.56 },
  coral: { container: 'circle', fill: 'solid', surface: '#FF7A59', primary: '#021B26', accent: '#E6FFFA', weight: 'bold', scale: 0.56 },
};

// Phosphor has no ring, so this one is drawn on its 256 grid with its stroke
// weights: a round band and a cut stone, with the facets knocked out when solid.
const STROKE: Record<string, number> = { thin: 8, light: 12, regular: 16, bold: 24, duotone: 16 };
const STONE = 'M96,24 H160 L184,56 L128,108 L72,56 Z';

function RingGlyph({ weight = 'regular', color, size }: { weight?: string; color?: string; size?: number | string }) {
  const root: SVGProps<SVGSVGElement> = { xmlns: 'http://www.w3.org/2000/svg', width: size, height: size, viewBox: '0 0 256 256', fill: color };
  if (weight === 'fill') {
    return (
      <svg {...root}>
        <path fillRule="evenodd" d="M98,16 H158 A8,8 0 0 1 164.4,19.2 L190.4,53.2 A8,8 0 0 1 189.6,63 L153.5,96.4 A72,72 0 1 1 102.5,96.4 L66.4,63 A8,8 0 0 1 65.6,53.2 L91.6,19.2 A8,8 0 0 1 98,16 Z M128,116 A48,48 0 1 0 128,212 A48,48 0 1 0 128,116 Z M88,50 V58 H168 V50 Z" />
      </svg>
    );
  }
  const line = { fill: 'none', stroke: color, strokeWidth: STROKE[weight], strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return (
    <svg {...root}>
      {weight === 'duotone' && (
        <path d={STONE} opacity="0.2" />
      )}
      <path d={STONE} {...line} />
      <path d="M72,56 H184" {...line} />
      <path d="M103,85 A72,72 0 1 0 153,85" {...line} transform="translate(0 7)" />
    </svg>
  );
}

export default function Icon(p: z.infer<typeof schema>) {
  return <IconArt glyph={RingGlyph as unknown as Glyph} badgeGlyph={HeartIcon} p={p} id="ring" />;
}
