import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Folded Map',
  description: 'A three-panel crayon map with a river, a dashed route and an X marking the spot, for service-area pages and "find us" sections.',
  tags: ['map', 'route', 'service area', 'local', 'doodle'],
};

export const schema = stickerSchema({ fill: '#D9EFE6', accent: '#FF5A36', ink: '#1F4A3A' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  lime: { fill: '#E6FF9A', accent: '#1F6B5E', ink: '#2F4A12' },
  sand: { fill: '#F5E2C0', accent: '#C8553D', ink: '#5A3A1A' },
};

// Dashes along a smooth path: every other segment of a resampled curve.
function dashes(path: Pt[], n: number): Pt[][] {
  const out: Pt[][] = [];
  const at = (t: number): Pt => {
    const f = t * (path.length - 1);
    const i = Math.min(path.length - 2, Math.floor(f));
    const k = f - i;
    return [path[i][0] + (path[i + 1][0] - path[i][0]) * k, path[i][1] + (path[i + 1][1] - path[i][1]) * k];
  };
  for (let i = 0; i < n; i++) {
    const t0 = i / n, t1 = t0 + 0.6 / n;
    out.push([at(t0), at((t0 + t1) / 2), at(t1)]);
  }
  return out;
}

export default function FoldedMap(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const mid = tint(p.fill, -0.16);
  const river = '#3FA7A0';
  return (
    <Sticker p={p} label="Folded map">
      {/* Three panels, alternately lit and shaded like a real fold. */}
      <Doodle shape={sk.poly([[30, 68], [98, 44], [98, 196], [30, 220]])} />
      <Doodle shape={sk.poly([[98, 44], [160, 68], [160, 220], [98, 196]])} fill={mid} />
      <Doodle shape={sk.poly([[160, 68], [228, 44], [228, 196], [160, 220]])} />
      {/* A river band across the lower panels. */}
      <Line shape={sk.curve([[34, 168], [70, 150], [98, 160], [130, 182], [160, 176], [196, 150], [226, 154]])} ink={river} weight={p.weight * 2.2} />
      {/* Dashed route to the X. */}
      <Line shape={dashes([[48, 118], [80, 98], [112, 108], [140, 124], [170, 110], [190, 90]], 6).map((d) => sk.curve(d))} weight={p.weight * 0.9} />
      <Line shape={[sk.poly([[184, 62], [218, 96]], { closed: false }), sk.poly([[218, 62], [184, 96]], { closed: false })]} ink={p.accent} weight={p.weight * 1.6} />
    </Sticker>
  );
}
