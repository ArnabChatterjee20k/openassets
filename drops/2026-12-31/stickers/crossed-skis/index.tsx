import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Crossed Skis',
  description: 'A pair of classic skis stuck in the snow in an X, for club posts, race days and "see you out there".',
  tags: ['skis', 'cross-country', 'club', 'race', 'doodle'],
};

export const schema = stickerSchema({ fill: '#E4572E', accent: '#6FA9C6', ink: '#1C3646' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  sunrise: { fill: '#F2A541', accent: '#E4572E', ink: '#4A1E14' },
  spruce: { fill: '#3F8F6E', accent: '#E8B93E', ink: '#15362A' },
};

/** A ski leaning at `deg`, tip up. Local x is across the ski, y runs up it. */
function ski(deg: number, cx: number) {
  const a = (deg * Math.PI) / 180;
  // Both skis share one profile, mirrored, so the tips match.
  const s = Math.sign(deg);
  const put = ([x, y]: Pt): Pt => [cx + s * x * Math.cos(a) + y * Math.sin(a), 214 + s * x * Math.sin(a) - y * Math.cos(a)];
  // Long and slim, with a round shovel tip.
  const body: Pt[] = [[-12, 0], [-13, 50], [-12, 100], [-14, 146], [-13, 168], [-4, 186], [6, 188], [14, 172], [14, 146], [12, 100], [13, 50], [12, 0]];
  return { body: body.map(put), put };
}

export default function CrossedSkis(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  // They cross low down, so bindings and tips stay clear of each other.
  const L = ski(-25, 152);
  const R = ski(25, 104);
  const stripe = (k: typeof L, y: number): ReturnType<typeof sk.poly> => sk.poly([k.put([-12, y]), k.put([12, y])], { closed: false });
  const binding = (k: typeof L) => sk.poly([[-19, 96], [19, 96], [19, 116], [-19, 116]].map(([x, y]) => k.put([x, y])));
  return (
    <Sticker p={p} label="Crossed skis">
      <Doodle shape={sk.curve(L.body, true)} fill={p.accent} />
      <Doodle shape={binding(L)} fill={p.ink} hatch={false} weight={p.weight * 0.6} />
      <Line shape={stripe(L, 148)} weight={p.weight * 0.9} />
      <Doodle shape={sk.curve(R.body, true)} />
      <Doodle shape={binding(R)} fill={p.ink} hatch={false} weight={p.weight * 0.6} />
      <Line shape={stripe(R, 148)} weight={p.weight * 0.9} />
      {/* The drift they stand in */}
      <Doodle shape={sk.curve([[34, 216], [48, 196], [74, 188], [100, 200], [128, 206], [156, 200], [182, 188], [208, 196], [222, 216], [186, 228], [128, 230], [70, 228]], true)} fill="#F3F8FA" />
    </Sticker>
  );
}
