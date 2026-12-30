import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Lamp Scribble',
  description: 'A loose double loop with rays of light, for ringing a date, a price or a name on a poster.',
  tags: ['circle', 'scribble', 'highlight', 'annotation', 'light'],
};

export const schema = stickerSchema({ fill: '#FF9F43', accent: '#B9E35A', ink: '#F0801E' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', ink: '#24452B' },
  'die-cut': { border: true },
  leaf: { ink: '#4E8A5B', accent: '#FF9F43' },
  plum: { ink: '#7A2E5E', accent: '#FFB347' },
};

// Twice round an ellipse, drifting inward, starting and ending at different points.
// The second lap tilts the other way, so the two lines cross instead of merging.
const LOOP: Pt[] = Array.from({ length: 53 }, (_, i) => {
  const t = i / 52;
  const a = -2.5 + t * Math.PI * 2 * 2.3;
  const tilt = -0.17 + 0.34 * t;
  const k = 1 - 0.16 * t + (t > 0.9 ? (t - 0.9) * 2.6 : 0);
  const x = Math.cos(a) * 92 * k;
  const y = Math.sin(a) * 54 * k;
  return [128 + x * Math.cos(tilt) - y * Math.sin(tilt), 134 + x * Math.sin(tilt) + y * Math.cos(tilt)];
});

const ray = (deg: number, from: number, to: number) => {
  const a = (deg * Math.PI) / 180;
  return sk.curve([[128 + Math.cos(a) * from * 1.42, 134 + Math.sin(a) * from], [128 + Math.cos(a) * to * 1.36, 134 + Math.sin(a) * to]]);
};

export default function LampScribble(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Scribbled circle with rays">
      <Line shape={{ pts: LOOP, closed: false }} weight={p.weight * 1.2} />
      <Line shape={[ray(-122, 82, 104), ray(-90, 78, 108), ray(-58, 80, 104)]} ink={p.accent} weight={p.weight * 1.5} />
      <Line shape={[ray(58, 80, 100), ray(90, 76, 98), ray(122, 80, 100)]} ink={p.accent} weight={p.weight * 1.5} />
    </Sticker>
  );
}
