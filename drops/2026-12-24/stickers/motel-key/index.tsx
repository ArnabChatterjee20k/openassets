import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Motel Key',
  description: 'A room key on a diamond motel fob, for check-in reminders, stay confirmations and loyalty perks.',
  tags: ['motel', 'hotel', 'key', 'check-in', 'doodle'],
};

export const schema = stickerSchema({ fill: '#3F9A92', accent: '#F2BE55', ink: '#143F3B' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  brick: { fill: '#E8794A', accent: '#FFE2A0', ink: '#6E2A12' },
  rose: { fill: '#F09BA8', accent: '#E9B44C', ink: '#7A2338' },
};

export default function MotelKey(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Motel key">
      {/* Key: blade and teeth, then the bow. */}
      <Doodle shape={sk.poly([[166, 100], [186, 94], [220, 196], [206, 214], [196, 212], [192, 196], [178, 200], [174, 186], [186, 180], [183, 168], [170, 172], [166, 158], [178, 152]])} fill={p.accent} />
      <Doodle shape={sk.circle(164, 76, 34)} fill={p.accent} />
      <Doodle shape={sk.circle(160, 64, 10)} fill={p.ink} outline={false} hatch={false} />
      {/* Diamond fob with the room number. */}
      <Doodle shape={sk.poly([[88, 72], [142, 142], [92, 220], [34, 146]])} />
      <Line shape={sk.curve([[158, 64], [138, 48], [108, 58], [90, 92]])} weight={p.weight * 0.9} />
      <Line shape={[sk.curve([[68, 132], [82, 126], [90, 136], [80, 150], [68, 166], [92, 164]]), sk.poly([[102, 128], [112, 124], [112, 164]], { closed: false })]} ink={p.style === 'pencil' ? p.ink : '#FFF3D6'} weight={p.weight * 1.1} />
    </Sticker>
  );
}
