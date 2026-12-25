import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, type Pt, type Shape } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Ticket Stub',
  description: 'A tilted support ticket with a tear line and a star, for ticket counters, queue updates and rewards.',
  tags: ['ticket', 'stub', 'queue', 'support', 'doodle'],
};

export const schema = stickerSchema({ fill: '#3CCBBD', accent: '#FFC93C', ink: '#2B1B3D' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  pink: { fill: '#FF8FAA', accent: '#FFF6E9' },
  yellow: { fill: '#FFC93C', accent: '#FF6F91' },
};

const TILT = (-16 * Math.PI) / 180;
/** Ticket space (centred, level) → sticker space. */
const at = (x: number, y: number): Pt => [128 + x * Math.cos(TILT) - y * Math.sin(TILT), 128 + x * Math.sin(TILT) + y * Math.cos(TILT)];
const tilt = (s: Shape): Shape => ({ ...s, pts: s.pts.map(([x, y]) => at(x, y)) });

/** Level outline with a round bite out of each short side. */
function outline(): Pt[] {
  const W = 98, H = 56, R = 17;
  const pts: Pt[] = [];
  for (let x = -W; x <= W; x += 14) pts.push([x, -H]);
  pts.push([W, -H + 18]);
  for (let i = 0; i <= 8; i++) {
    const a = -Math.PI / 2 - (i / 8) * Math.PI;
    pts.push([W + Math.cos(a) * R, Math.sin(a) * R]);
  }
  pts.push([W, H - 18]);
  for (let x = W; x >= -W; x -= 14) pts.push([x, H]);
  pts.push([-W, H - 18]);
  for (let i = 0; i <= 8; i++) {
    const a = Math.PI / 2 - (i / 8) * Math.PI;
    pts.push([-W + Math.cos(a) * R, Math.sin(a) * R]);
  }
  pts.push([-W, -H + 18]);
  return pts;
}

export default function TicketStub(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Ticket stub">
      <Doodle shape={{ ...tilt({ pts: outline(), closed: true }), sharp: true }} />
      <Line shape={[-44, -20, 4, 28].map((y) => tilt(sk.poly([[42, y], [42, y + 14]], { closed: false })))} weight={p.weight * 0.8} />
      <Doodle shape={tilt(sk.star(-26, 2, 40, 19))} fill={p.accent} />
      <Line shape={[-16, 0, 16].map((y) => tilt(sk.poly([[58, y], [78, y]], { closed: false })))} weight={p.weight * 0.8} />
    </Sticker>
  );
}
