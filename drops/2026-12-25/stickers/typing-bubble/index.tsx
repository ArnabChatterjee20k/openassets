import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { color } from '@/lib/params';
import { Doodle, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Typing Bubble',
  description: 'A chat bubble whose three typing dots are a ball, a block and a cone, for "we are on it" moments.',
  tags: ['chat', 'bubble', 'typing', 'message', 'support', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF8FAA', accent: '#FFC93C', ink: '#2B1B3D' }).extend({
  second: color('Block').default('#00B3A4'),
  third: color('Ball').default('#FFF6E9'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  teal: { fill: '#3CCBBD', second: '#FF6F91' },
  cream: { fill: '#FFE9DB', third: '#FF6F91' },
};

const BUBBLE: Pt[] = [
  [58, 40], [100, 36], [156, 36], [200, 40], [221, 56], [226, 90], [226, 132], [220, 160], [200, 175],
  [156, 180], [116, 181], [92, 202], [58, 224], [66, 200], [66, 179], [44, 172], [32, 154], [28, 118], [29, 76], [38, 52],
];

export default function TypingBubble(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Typing bubble">
      <Doodle shape={sk.curve(BUBBLE, true)} />
      <Doodle shape={sk.circle(76, 114, 20)} fill={p.third} hatch={false} />
      <Doodle shape={sk.rect(109, 90, 38, 38)} fill={p.second} hatch={false} />
      <Doodle shape={sk.poly([[182, 88], [205, 132], [159, 132]])} fill={p.accent} hatch={false} />
    </Sticker>
  );
}
