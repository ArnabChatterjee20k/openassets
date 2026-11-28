import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Node Buddy',
  description: 'Coldrun\'s original mascot: a little server node with a snowy cap, a happy face and one orange status light.',
  tags: ['mascot', 'server', 'node', 'character', 'doodle'],
};

export const schema = stickerSchema({ fill: '#A7C4D4', accent: '#E4572E', ink: '#1F4A60' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  glacier: { fill: '#2F6F8F', accent: '#FFC857', ink: '#0F2A38' },
  frost: { fill: '#E9EEF1', accent: '#2F6F8F', ink: '#17242E' },
};

export default function NodeBuddy(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Node Buddy mascot">
      {/* feet, then body */}
      <Doodle shape={sk.ellipse(98, 218, 20, 10)} fill={p.ink} hatch={false} />
      <Doodle shape={sk.ellipse(158, 218, 20, 10)} fill={p.ink} hatch={false} />
      <Doodle shape={sk.rect(54, 66, 148, 152, 28)} />
      {/* fluffy snow cap with drips running down the front */}
      <Doodle
        shape={sk.curve([[46, 84], [58, 46], [128, 30], [198, 46], [210, 84], [204, 104], [194, 108], [186, 94], [176, 92], [170, 112], [162, 118], [154, 108], [150, 94], [110, 94], [104, 108], [94, 116], [86, 106], [84, 94], [70, 96], [62, 110], [52, 104]], true)}
        fill={tint(p.fill, 0.85)}
        hatch={false}
      />
      {/* face */}
      <Doodle shape={sk.circle(102, 140, 9)} fill={p.ink} hatch={false} weight={p.weight * 0.7} />
      <Doodle shape={sk.circle(154, 140, 9)} fill={p.ink} hatch={false} weight={p.weight * 0.7} />
      <Doodle shape={sk.circle(105, 136, 3.5)} fill="#FFFFFF" outline={false} hatch={false} />
      <Doodle shape={sk.circle(157, 136, 3.5)} fill="#FFFFFF" outline={false} hatch={false} />
      <Line shape={sk.arc(128, 150, 15, 25, 155)} weight={p.weight * 0.8} />
      <Doodle shape={sk.ellipse(80, 158, 11, 7)} fill={tint(p.accent, 0.45)} outline={false} hatch={false} />
      <Doodle shape={sk.ellipse(176, 158, 11, 7)} fill={tint(p.accent, 0.45)} outline={false} hatch={false} />
      {/* drive bay panel + status light */}
      <Doodle shape={sk.rect(72, 182, 112, 24, 8)} fill={tint(p.fill, -0.25)} hatch={false} />
      <Doodle shape={sk.circle(166, 194, 7)} fill={p.accent} outline={false} hatch={false} />
      {/* snowflakes */}
      <Doodle shape={sk.sparkle(228, 128, 15, 0.35)} fill={tint(p.fill, 0.6)} hatch={false} />
      <Doodle shape={sk.sparkle(30, 156, 11, 0.35)} fill={tint(p.fill, 0.6)} hatch={false} />
    </Sticker>
  );
}
