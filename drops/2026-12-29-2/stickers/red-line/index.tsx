import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Red Line',
  description: 'The line under the row you are meant to read, scrubbed three times in crayon. Slide it under a headline or a price.',
  tags: ['underline', 'highlight', 'scribble', 'doodle'],
};

export const schema = stickerSchema({ fill: '#E3000F', accent: '#8C8C88', ink: '#E3000F' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker' },
  pencil: { style: 'pencil', ink: '#0A0A0A' },
  'die-cut': { border: true },
  ink: { ink: '#0A0A0A' },
  moss: { ink: '#5D7F33' },
};

export default function RedLine(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Underline">
      {/* One continuous stroke: across, back, and across again, running out of steam. */}
      <Line
        shape={sk.curve([[28, 112], [80, 101], [140, 95], [200, 92], [226, 94], [220, 104], [170, 114], [110, 124], [62, 135], [54, 143], [70, 146], [120, 140], [168, 136], [194, 137], [190, 146], [152, 155], [118, 164]])}
        weight={p.weight * 1.9}
      />
    </Sticker>
  );
}
