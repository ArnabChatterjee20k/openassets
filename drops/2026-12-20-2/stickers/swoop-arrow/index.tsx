import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Swoop Arrow',
  description: 'A big hand-drawn swoop that dives down and to the right: point it at the Download for Mac button or the menu-bar avatar.',
  tags: ['arrow', 'annotation', 'pointer', 'cta', 'doodle'],
};

export const schema = stickerSchema({ fill: '#1E1E1C', ink: '#1E1E1C', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil' },
  red: { ink: '#E3000F' },
  blue: { ink: '#3D74D9' },
  'die-cut': { border: true, style: 'crayon', ink: '#E3000F' },
};

export default function SwoopArrow(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Swoop arrow">
      <Line
        shape={sk.arrow(
          [[34, 74], [70, 44], [118, 40], [150, 66], [156, 104], [146, 140], [150, 178], [174, 206], [212, 214]],
          30,
        )}
        weight={p.weight * 1.4}
      />
    </Sticker>
  );
}
