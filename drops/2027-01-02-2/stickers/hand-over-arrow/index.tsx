import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Hand-Over Arrow',
  description: 'A fat clay arrow that starts as a loop, like a handle let go of. Points from your app to the person getting it.',
  tags: ['arrow', 'share', 'pointer', 'doodle'],
};

export const schema = stickerSchema({ fill: '#C8553D', accent: '#F2A541', ink: '#5A2114' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  glaze: { fill: '#4F6D58', accent: '#E9C46A', ink: '#1F3326' },
  sky: { fill: '#2F6F8F', accent: '#E4572E', ink: '#17242E' },
};

export default function HandOverArrow(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  // One continuous pen path: a loop, then a throw up and over to the right.
  const path = sk.curve([[102, 170], [94, 208], [62, 222], [32, 202], [30, 166], [56, 144], [88, 152], [103, 178]]);
  const swing = sk.curve([[102, 182], [108, 136], [126, 88], [158, 72], [184, 92], [192, 130]]);
  return (
    <Sticker p={p} label="Arrow starting from a loop">
      {/* Outline pass, then clay pass: reads as a rolled coil of clay. */}
      <Line shape={[path, swing]} weight={p.weight * 4.4} />
      <Line shape={[path, swing]} ink={p.fill} weight={p.weight * 2.7} />
      <Doodle shape={sk.poly([[150, 124], [230, 124], [192, 192]])} />
      <Line shape={sk.curve([[112, 128], [132, 96], [156, 86]])} ink={tint(p.fill, 0.4)} weight={p.weight * 0.6} />
      <Line shape={[sk.poly([[62, 92], [48, 72]], { closed: false }), sk.poly([[90, 78], [86, 52]], { closed: false }), sk.poly([[42, 118], [22, 110]], { closed: false })]} ink={p.accent} weight={p.weight * 1.3} />
    </Sticker>
  );
}
