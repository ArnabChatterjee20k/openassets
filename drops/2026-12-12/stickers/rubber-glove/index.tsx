import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Waving Glove',
  description: 'A yellow rubber cleaning glove waving hello: Housecall’s "hi, I’m on" greeting for invites and posts.',
  tags: ['glove', 'wave', 'hello', 'cleaning', 'doodle'],
};

export const schema = stickerSchema({ fill: '#E9B44C', accent: '#D96C3D', ink: '#5E3E0C' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  pink: { fill: '#F2A7A0', accent: '#2C7873', ink: '#6A2B26' },
  teal: { fill: '#7FC1B8', accent: '#E9B44C', ink: '#173E3B' },
};

export default function RubberGlove(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Waving glove">
      {/* Wave lines first, beside the fingertips */}
      <Line shape={[sk.arc(140, 120, 104, 196, 226), sk.arc(140, 120, 82, 200, 224)]} weight={p.weight * 0.85} />
      <g transform="rotate(-14 140 150)">
        {/* Fingers behind the palm */}
        <Doodle shape={sk.ellipse(110, 78, 15, 36, -8)} />
        <Doodle shape={sk.ellipse(138, 66, 15, 40)} />
        <Doodle shape={sk.ellipse(166, 74, 15, 36, 8)} />
        <Doodle shape={sk.ellipse(190, 98, 13, 28, 22)} />
        <Doodle shape={sk.ellipse(90, 146, 15, 34, -48)} />
        {/* Palm over the finger roots */}
        <Doodle shape={sk.curve([[100, 104], [180, 104], [196, 128], [188, 172], [170, 196], [112, 196], [98, 172], [92, 130]], true)} />
        {/* Cuff with a rolled rim */}
        <Doodle shape={sk.rect(108, 192, 70, 40, 8)} fill={p.accent} />
        <Doodle shape={sk.rect(100, 186, 86, 16, 8)} fill={tint(p.accent, 0.25)} hatch={false} />
      </g>
      <Doodle shape={sk.sparkle(52, 52, 16)} fill={p.accent} hatch={false} />
    </Sticker>
  );
}
