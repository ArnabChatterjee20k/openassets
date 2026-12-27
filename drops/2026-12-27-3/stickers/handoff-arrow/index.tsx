import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Handoff Arrow',
  description: 'A fat swooping arrow that starts from a dot, for pointing at a prompt box, a price or a button.',
  tags: ['arrow', 'pointer', 'annotation', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FFB627', accent: '#FF4F6D', ink: '#FF4F6D' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker' },
  pencil: { style: 'pencil', ink: '#3D0E2A' },
  'die-cut': { border: true },
  grape: { ink: '#7B2CBF', fill: '#FF8FA0' },
  plum: { ink: '#3D0E2A', fill: '#FF4F6D' },
};

export default function HandoffArrow(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const shaft = sk.curve([[62, 62], [50, 104], [60, 150], [94, 184], [138, 192], [180, 174], [212, 138]]);
  // Opened wider than sk.arrow's head, so the wings stay clear of the thick shaft.
  const head = sk.poly([[158, 134], [214, 136], [212, 194]], { closed: false });
  return (
    <Sticker p={p} label="Arrow">
      <Line shape={shaft} weight={p.weight * 2.1} />
      <Line shape={head} weight={p.weight * 2.1} />
      <Doodle shape={sk.circle(70, 54, 22)} ink={p.ink} />
    </Sticker>
  );
}
