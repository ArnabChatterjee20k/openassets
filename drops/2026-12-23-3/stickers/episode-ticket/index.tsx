import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Cloakroom Ticket',
  description: 'A tilted ticket stub with a string through its hole and a waveform for a barcode: the Coat Check mark in crayon.',
  tags: ['ticket', 'stub', 'episode', 'waveform', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FFD93B', accent: '#FF2E88', ink: '#4A2A00' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  violet: { fill: '#D9A0FF', accent: '#FF2E88', ink: '#3A0A5C' },
  mint: { fill: '#8FF0D0', accent: '#6A35FF', ink: '#0F3B36' },
};

const TILT = (-14 * Math.PI) / 180;
/** Ticket-local point (origin at the centre) to sticker space. */
const at = (x: number, y: number): Pt => [128 + x * Math.cos(TILT) - y * Math.sin(TILT), 142 + x * Math.sin(TILT) + y * Math.cos(TILT)];

// A tall stub: clipped top corners, and a round bite out of each side at the tear line.
const bite = (side: 1 | -1): Pt[] =>
  [-1, -0.5, 0, 0.5, 1].map((k) => {
    const y = 22 + k * 13 * side;
    return at(side * (62 - Math.sqrt(1 - k * k) * 14), y);
  });
const TICKET: Pt[] = [at(-36, -86), at(36, -86), at(62, -58), ...bite(1), at(62, 88), at(-62, 88), ...bite(-1), at(-62, -58)];
const WAVE = [9, 20, 12, 23, 15, 8];

export default function CloakroomTicket(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Cloakroom ticket">
      <Doodle shape={sk.poly(TICKET)} />
      <Doodle shape={sk.circle(...at(0, -60), 9)} fill={p.accent} hatch={false} />
      <Line shape={sk.curve([at(0, -62), at(-4, -88), at(16, -106), at(48, -108)])} ink={p.accent} />
      {/* number one, big */}
      <Line shape={sk.poly([at(-16, -26), at(3, -40), at(3, 6)], { closed: false })} weight={p.weight * 2.2} />
      {/* tear line, then the waveform barcode */}
      <Line shape={[-32, -8, 16].map((x) => sk.poly([at(x, 22), at(x + 14, 22)], { closed: false }))} weight={p.weight * 0.7} />
      <Line shape={WAVE.map((h, i) => sk.poly([at(-40 + i * 16, 57 - h), at(-40 + i * 16, 57 + h)], { closed: false }))} ink={p.accent} weight={p.weight * 1.25} />
    </Sticker>
  );
}
