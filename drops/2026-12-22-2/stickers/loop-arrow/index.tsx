import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Save-Your-Seat Arrow',
  description: 'A looping marker arrow that swoops down to point at a "Save my seat" button or a speaker photo on the event page.',
  tags: ['arrow', 'annotation', 'pointer', 'cta', 'doodle'],
};

export const schema = stickerSchema({ fill: '#5E4AE3', ink: '#5E4AE3', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  rose: { ink: '#E46C98' },
  pencil: { style: 'pencil', ink: '#231942' },
  teal: { ink: '#1FA597', weight: 8 },
  'die-cut': { border: true, style: 'crayon' },
};

export default function LoopArrow(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Arrow">
      <Line
        shape={sk.arrow(
          [[30, 60], [72, 48], [118, 56], [150, 84], [148, 116], [122, 128], [104, 110], [118, 88], [152, 86], [186, 108], [204, 146], [210, 196]],
          26,
        )}
        weight={p.weight * 1.3}
      />
    </Sticker>
  );
}
