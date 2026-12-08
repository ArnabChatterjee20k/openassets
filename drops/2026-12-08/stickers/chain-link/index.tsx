import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema, tint, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Chain Link',
  description: 'Two chunky interlocked crayon chain links: the short link itself, for hero corners, "copy link" moments and social posts.',
  tags: ['link', 'chain', 'url', 'doodle'],
};

export const schema = stickerSchema({ fill: '#9CC4FF', accent: '#FFDD00', ink: '#173C86' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  safety: { fill: '#FFDD00', accent: '#9CC4FF', ink: '#5A4500' },
  cherry: { fill: '#FF8A8A', accent: '#FFE1B0', ink: '#6E1220' },
};

/**
 * Points around a stadium (capsule) centred at (cx, cy), long axis rotated by
 * `rot` degrees, from t0 to t1 of the way round (0..1, clockwise from the right cap).
 */
function stadium(cx: number, cy: number, len: number, r: number, rot: number, t0 = 0, t1 = 1): Pt[] {
  const a = (rot * Math.PI) / 180;
  const half = len / 2;
  const straight = len * 2;
  const arc = Math.PI * r * 2;
  const total = straight + arc;
  const n = 48;
  const out: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    let s = (t0 + ((t1 - t0) * i) / n) * total;
    s = ((s % total) + total) % total;
    let x: number, y: number;
    const capLen = Math.PI * r;
    if (s < capLen) {
      const th = -Math.PI / 2 + s / r; // right cap, top to bottom
      [x, y] = [half + Math.cos(th) * r, Math.sin(th) * r];
    } else if (s < capLen + len) {
      [x, y] = [half - (s - capLen), r];
    } else if (s < capLen * 2 + len) {
      const th = Math.PI / 2 + (s - capLen - len) / r;
      [x, y] = [-half + Math.cos(th) * r, Math.sin(th) * r];
    } else {
      [x, y] = [-half + (s - capLen * 2 - len), -r];
    }
    out.push([cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a)]);
  }
  return out;
}

/** One link: a thick crayon band in the fill colour between two ink outlines. */
function Link({ cx, cy, rot, t0 = 0, t1 = 1, band, p }: { cx: number; cy: number; rot: number; t0?: number; t1?: number; band: string; p: z.infer<typeof schema> }) {
  const closed = t0 === 0 && t1 === 1;
  const L = 50, R = 30, W = 21;
  return (
    <>
      <Line shape={sk.curve(stadium(cx, cy, L, R, rot, t0, t1), closed)} ink={band} weight={W} />
      <Line shape={[sk.curve(stadium(cx, cy, L, R + W / 2, rot, t0, t1), closed), sk.curve(stadium(cx, cy, L, R - W / 2, rot, t0, t1), closed)]} weight={p.weight * 0.8} />
    </>
  );
}

export default function ChainLink(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const rot = -32;
  const A = { cx: 86, cy: 160 };
  const B = { cx: 170, cy: 108 };
  return (
    <Sticker p={p} label="Chain link">
      <Link {...A} rot={rot} band={p.fill} p={p} />
      <Link {...B} rot={rot} band={tint(p.fill, -0.12)} p={p} />
      {/* redraw a slice of the first link over the second so they interlock */}
      <Link {...A} rot={rot} t0={0.02} t1={0.2} band={p.fill} p={p} />
      {/* a little yellow glint on the near link */}
      <Line shape={sk.curve([[44, 166], [48, 148], [60, 136]])} ink={p.accent} weight={p.weight * 1.3} />
    </Sticker>
  );
}
