import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Clicking Cursor',
  description: 'A chunky hand-drawn Mac pointer mid-click with red click marks: "Mynah clicked it for you", for feature callouts.',
  tags: ['cursor', 'click', 'pointer', 'automation', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FBFBF6', accent: '#E3000F', ink: '#1E1E1C' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  red: { fill: '#E8323C', accent: '#1E1E1C', ink: '#6E0710' },
  blueprint: { fill: '#CFE0FF', accent: '#3D74D9', ink: '#0F2E6B' },
};

export default function ClickingCursor(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  // Classic arrow pointer, tip at (92, 74), leaning slightly.
  const arrow: [number, number][] = [
    [92, 74], [92, 206], [124, 176], [148, 228], [176, 214], [152, 164], [196, 160],
  ];
  return (
    <Sticker p={p} label="Clicking cursor">
      <Doodle shape={sk.poly(arrow)} />
      {/* click marks radiating from the tip */}
      <Line shape={sk.poly([[70, 52], [52, 34]], { closed: false })} ink={p.accent} weight={p.weight * 1.2} />
      <Line shape={sk.poly([[92, 44], [92, 20]], { closed: false })} ink={p.accent} weight={p.weight * 1.2} />
      <Line shape={sk.poly([[62, 74], [36, 74]], { closed: false })} ink={p.accent} weight={p.weight * 1.2} />
      <Line shape={sk.poly([[114, 52], [130, 36]], { closed: false })} ink={p.accent} weight={p.weight * 1.2} />
      <Line shape={sk.poly([[68, 98], [50, 114]], { closed: false })} ink={p.accent} weight={p.weight * 1.2} />
      {/* a tiny sparkle: done */}
      <Doodle shape={sk.sparkle(206, 84, 22)} fill={p.accent} />
    </Sticker>
  );
}
