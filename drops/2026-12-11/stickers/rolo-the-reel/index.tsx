import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Rolo the Reel',
  description: "Reelway's original mascot: a round film reel whose top two sprocket holes are its eyes, unspooling a strip of film behind it.",
  tags: ['mascot', 'film reel', 'character', 'cute', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FFA94D', accent: '#2BB24C', ink: '#7A3300' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  lemon: { fill: '#FFE066', accent: '#FF3D7F', ink: '#6B4A00' },
  lime: { fill: '#9BE06A', accent: '#FF7A00', ink: '#1F5A2A' },
};

const C: Pt = [116, 120];
const R = 82;
const at = (deg: number, r: number): Pt => [C[0] + Math.cos((deg * Math.PI) / 180) * r, C[1] + Math.sin((deg * Math.PI) / 180) * r];

export default function Rolo(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  // The film strip unspools from the reel's lower right: a band offset from a
  // gently curving centre line, with sprocket squares along it.
  const centre: Pt[] = Array.from({ length: 9 }, (_, i): Pt => {
    const t = i / 8;
    return [150 + t * 78, 168 + t * 40 + Math.sin(t * Math.PI) * 14];
  });
  const normal = (i: number): Pt => {
    const a = centre[Math.max(0, i - 1)], b = centre[Math.min(centre.length - 1, i + 1)];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
  };
  const W = 17;
  const band: Pt[] = [...centre.map((c, i): Pt => [c[0] + normal(i)[0] * W, c[1] + normal(i)[1] * W]), ...centre.map((c, i): Pt => [c[0] - normal(i)[0] * W, c[1] - normal(i)[1] * W]).reverse()];
  const sprockets = [3, 5, 7].map((i) => centre[i]);
  const holes = [180, 0].map((d) => at(d, 54));
  const eyes = [at(-122, 44), at(-58, 44)];
  return (
    <Sticker p={p} label="Rolo the Reel">
      <Doodle shape={sk.poly(band, { sharp: false })} fill={p.accent} />
      {sprockets.map(([x, y], i) => (
        <Doodle key={`s${i}`} shape={sk.rect(x - 5, y - 5, 10, 10, 2)} fill="#FFF8E1" outline={false} hatch={false} />
      ))}
      <Doodle shape={sk.circle(C[0], C[1], R)} />
      {/* the reel's flange rim */}
      <Line shape={sk.arc(C[0], C[1], R - 13, 200, 340)} weight={p.weight * 0.55} />
      <Line shape={sk.arc(C[0], C[1], R - 13, 20, 160)} weight={p.weight * 0.55} />
      {holes.map(([x, y], i) => (
        <Doodle key={i} shape={sk.circle(x, y, 14)} fill={tint(p.fill, 0.55)} weight={p.weight * 0.7} />
      ))}
      {/* eyes: two sprocket holes with pupils looking up-right */}
      {eyes.map(([x, y], i) => (
        <Doodle key={`e${i}`} shape={sk.circle(x, y, 17)} fill="#FFF8E1" weight={p.weight * 0.7} />
      ))}
      {eyes.map(([x, y], i) => (
        <Doodle key={`p${i}`} shape={sk.circle(x + 4, y - 2, 7)} fill={p.ink} outline={false} hatch={false} />
      ))}
      {/* smile and blush */}
      <Line shape={sk.arc(C[0], C[1] + 6, 24, 25, 155)} weight={p.weight * 0.85} />
      <Doodle shape={sk.ellipse(C[0] - 30, C[1] + 26, 10, 6)} fill="#FF3D7F" outline={false} hatch={false} />
      <Doodle shape={sk.ellipse(C[0] + 30, C[1] + 26, 10, 6)} fill="#FF3D7F" outline={false} hatch={false} />    </Sticker>
  );
}
