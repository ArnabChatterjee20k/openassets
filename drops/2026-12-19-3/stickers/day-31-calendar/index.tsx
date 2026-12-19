import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Day 31 Calendar',
  description: 'A crayon desk-calendar page stuck on day 31, the day your sessions would normally vanish. For "still here" posts and retention callouts.',
  tags: ['calendar', 'day 31', 'retention', 'kiln', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FFE6D2', accent: '#FF4D00', ink: '#5C1A06' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  amber: { fill: '#FFF1C9', accent: '#FFB000', ink: '#6B4300' },
  pink: { fill: '#FFE3EA', accent: '#FF2E63', ink: '#6E1230' },
};

export default function Day31Calendar(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Day 31">
      {/* page with a little curl of depth behind */}
      <Doodle shape={sk.rect(54, 66, 164, 162, 20)} fill={p.accent} hatch={false} />
      <Doodle shape={sk.rect(40, 56, 164, 162, 20)} />
      {/* header band */}
      <Doodle shape={sk.rect(40, 56, 164, 46, 20)} fill={p.accent} />
      {/* binding rings */}
      <Doodle shape={sk.rect(78, 36, 14, 38, 7)} fill={p.ink} hatch={false} />
      <Doodle shape={sk.rect(152, 36, 14, 38, 7)} fill={p.ink} hatch={false} />
      {/* big "31" */}
      <Line
        shape={[
          sk.curve([[72, 132], [86, 118], [106, 118], [116, 132], [108, 148], [94, 152]]),
          sk.curve([[96, 152], [114, 158], [120, 176], [110, 194], [88, 198], [72, 186]]),
          sk.poly([[136, 136], [158, 118], [158, 196]], { closed: false }),
          sk.curve([[140, 198], [176, 198]]),
        ]}
        weight={p.weight * 1.6}
      />
    </Sticker>
  );
}
