import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Tap Cursor',
  description: 'A chunky crayon pointer arrow with tap rings: "tap the glass, click the desktop" for feature callouts.',
  tags: ['cursor', 'pointer', 'tap', 'click', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FFE8E0', accent: '#E3173E', ink: '#5A1420' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', fill: '#F5C6AA', ink: '#4A1A1A' },
  'die-cut': { border: true },
  amber: { fill: '#F7B32B', accent: '#E3173E', ink: '#6A2A08' },
  acid: { fill: '#F0FFE0', accent: '#C6FF00', ink: '#1A1A1A' },
};

export default function TapCursor(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  // The pointer tip sits at (98, 92); rings radiate from it.
  return (
    <Sticker p={p} label="Tap cursor">
      <Line shape={sk.arc(98, 92, 38, 165, 285)} ink={p.accent} weight={p.weight * 1.1} />
      <Line shape={sk.arc(98, 92, 60, 172, 278)} ink={p.accent} weight={p.weight * 0.9} />
      <Doodle
        shape={sk.poly([
          [98, 92],
          [98, 214],
          [128, 186],
          [152, 230],
          [178, 218],
          [154, 174],
          [196, 170],
        ])}
      />
      {/* red tap dot under the tip */}
      <Doodle shape={sk.circle(98, 92, 13)} fill={p.accent} outline={false} hatch={false} />
    </Sticker>
  );
}
