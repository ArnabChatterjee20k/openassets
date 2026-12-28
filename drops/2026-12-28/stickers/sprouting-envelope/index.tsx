import type { z } from 'zod';
import { color } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Sprouting Envelope',
  description: 'An open envelope with a bean seedling growing out of it, for the sign-up section and thank-you page.',
  tags: ['envelope', 'sprout', 'newsletter', 'growth', 'leaf', 'doodle'],
};

export const schema = stickerSchema({ fill: '#F6F0D8', accent: '#8DB152', ink: '#33491F' }).extend({
  flower: color('Flower').default('#EE7355'),
  lining: color('Envelope lining').default('#EBCB62'),
});

/** Six fat petals. */
const bloom: Pt[] = Array.from({ length: 48 }, (_, i): Pt => {
  const a = (i / 48) * Math.PI * 2;
  const r = 17 + 10 * Math.abs(Math.sin(a * 3)) ** 0.7;
  return [127 + Math.cos(a) * r, 50 + Math.sin(a) * r];
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  lilac: { fill: '#E3D9F7', accent: '#F49CBB', ink: '#33245C', flower: '#8A7BFF', lining: '#B9A8EE' },
  terracotta: { fill: '#F3D3B4', accent: '#7E9B77', ink: '#4A2415', flower: '#D66A4E', lining: '#F2A541' },
};

export default function SproutingEnvelope(p: z.infer<typeof schema>) {
  return (
    <Sticker p={p} label="Envelope with a seedling growing out">
      {/* Back flap, then the plant, then the pocket in front of it. */}
      <Doodle shape={sk.poly([[40, 142], [128, 88], [216, 142], [128, 196]])} fill={p.lining} />
      <Line shape={sk.curve([[128, 204], [130, 146], [124, 98], [128, 70]])} ink={tint(p.accent, -0.35)} weight={p.weight * 1.6} />
      <Doodle shape={sk.curve([[126, 112], [100, 116], [64, 104], [38, 74], [38, 60], [76, 60], [110, 82]], true)} fill={p.accent} />
      <Doodle shape={sk.curve([[128, 104], [150, 110], [188, 96], [216, 62], [214, 48], [178, 52], [144, 76]], true)} fill={p.accent} />
      <Line shape={[sk.curve([[118, 108], [90, 90], [64, 76]]), sk.curve([[136, 100], [164, 80], [190, 64]])]} weight={p.weight * 0.6} />
      <Doodle shape={sk.curve(bloom, true)} fill={p.flower} />
      <Doodle shape={sk.circle(127, 50, 6)} fill={p.lining} weight={p.weight * 0.7} hatch={false} />
      <Doodle shape={sk.poly([[38, 140], [128, 194], [218, 140], [218, 226], [38, 226]])} />
      <Line shape={[sk.curve([[42, 222], [102, 180]]), sk.curve([[214, 222], [154, 180]])]} />
    </Sticker>
  );
}
