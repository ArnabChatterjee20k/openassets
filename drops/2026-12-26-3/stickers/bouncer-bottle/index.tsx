import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Bouncer Bottle',
  description: 'Original mascot: a cola bottle working the door, arms folded, cap on, one eyebrow up. For access-denied pages and team invites.',
  tags: ['mascot', 'bouncer', 'bottle', 'access denied', 'doodle'],
};

export const schema = stickerSchema({ fill: '#B8404C', accent: '#E3173E', ink: '#3F1019' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.3 },
  pencil: { style: 'pencil', fill: '#C27A80' },
  'die-cut': { border: true },
  'lime-soda': { fill: '#8FBF5A', accent: '#F7B32B', ink: '#26401C' },
  'orange-soda': { fill: '#F2913D', accent: '#2C7873', ink: '#6B2E0C' },
};

export default function BouncerBottle(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const label = '#FFE8E0';
  const arm = tint(p.fill, 0.42);
  return (
    <Sticker p={p} label="A cola bottle with folded arms">
      {/* Bottle: a clear neck, then square shoulders. */}
      <Doodle
        shape={sk.curve([[110, 46], [146, 46], [147, 68], [150, 82], [178, 94], [192, 114], [192, 150], [188, 190], [190, 218], [178, 229], [128, 231], [78, 229], [66, 218], [68, 190], [64, 150], [64, 114], [78, 94], [106, 82], [109, 68]], true)}
      />
      {/* Cap, worn like a hat. */}
      <Doodle shape={sk.poly([[104, 24], [152, 24], [166, 54], [152, 50], [140, 58], [128, 50], [116, 58], [104, 50], [90, 54]])} fill={p.accent} />
      {/* The label is the face. */}
      <Doodle shape={sk.rect(78, 98, 100, 62, 22)} fill={label} hatch={false} />
      <Doodle shape={sk.circle(107, 129, 6)} fill={p.ink} hatch={false} />
      <Doodle shape={sk.circle(151, 129, 6)} fill={p.ink} hatch={false} />
      <Line shape={sk.poly([[92, 113], [120, 119]], { closed: false })} weight={p.weight * 1.25} />
      <Line shape={sk.poly([[138, 112], [165, 106]], { closed: false })} weight={p.weight * 1.25} />
      <Line shape={sk.curve([[116, 148], [130, 144], [144, 147]])} weight={p.weight * 0.9} />
      {/* Folded arms, one tucked under the other. */}
      <Doodle shape={sk.curve([[208, 156], [190, 162], [140, 182], [92, 190], [84, 203], [100, 213], [156, 208], [206, 188], [218, 168]], true)} fill={arm} />
      <Doodle shape={sk.curve([[48, 156], [66, 162], [116, 178], [164, 180], [176, 192], [162, 204], [106, 204], [50, 188], [38, 168]], true)} fill={arm} />
      <Line shape={sk.arc(163, 192, 7, 110, 250)} weight={p.weight * 0.7} />
    </Sticker>
  );
}
