import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Curly Arrow',
  description: 'An arrow that does a little loop on the way, for pointing at a demo clip, a sign-up button or the clever bit of a photo.',
  tags: ['arrow', 'annotation', 'pointer', 'doodle', 'loop'],
};

export const schema = stickerSchema({ fill: '#3FA7A0', accent: '#FF5A36', ink: '#1F6E69' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35, ink: '#16302F' },
  pencil: { style: 'pencil', ink: '#16302F' },
  'die-cut': { border: true },
  signal: { ink: '#E2431F' },
  plum: { ink: '#6B2D5C' },
};

export default function CurlyArrow(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Curly arrow">
      <Line
        shape={sk.arrow(
          [[30, 46], [80, 38], [132, 56], [158, 98], [142, 142], [98, 148], [78, 114], [106, 84], [154, 94], [186, 132], [202, 174], [208, 218]],
          46,
        )}
        weight={p.weight * 2.2}
      />
    </Sticker>
  );
}
