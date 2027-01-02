import { z } from 'zod';
import { color } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Pip',
  description: 'Pip, the kit mascot: a small clay computer on short legs, handle on top, waving from its own screen.',
  tags: ['mascot', 'computer', 'hello', 'character', 'doodle'],
};

export const schema = stickerSchema({ fill: '#D0654B', accent: '#F2A541', ink: '#3B1F14' }).extend({
  screen: color('Screen').default('#3B1F14'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', fill: '#E39A84', accent: '#3B1F14' },
  'die-cut': { border: true },
  glaze: { fill: '#7F9E87', accent: '#FBE7B2', ink: '#1F3326', screen: '#1F3326' },
  custard: { fill: '#F2C36B', accent: '#FFF6E9', ink: '#5A2F12', screen: '#8C3B28' },
};

export default function Pip(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const handle = sk.curve([[92, 80], [90, 44], [128, 28], [166, 44], [164, 80]]);
  return (
    <Sticker p={p} label="Pip the small computer">
      {/* Legs and arms sit behind the body */}
      <Line shape={[sk.curve([[102, 192], [100, 216], [84, 222]]), sk.curve([[154, 192], [156, 216], [172, 222]])]} weight={p.weight * 1.7} />
      <Line shape={sk.curve([[196, 140], [216, 124], [220, 92]])} weight={p.weight * 1.7} />
      <Line shape={sk.curve([[60, 146], [38, 158], [34, 182]])} weight={p.weight * 1.7} />
      <Line shape={handle} weight={p.weight * 3.7} />
      <Line shape={handle} ink={p.fill} weight={p.weight * 2.1} />
      <Doodle shape={sk.rect(54, 70, 148, 128, 34)} weight={p.weight * 1.25} />
      <Doodle shape={sk.rect(74, 88, 108, 78, 20)} fill={p.screen} hatch={false} />
      {/* Stamped band */}
      <Line shape={[78, 98, 118, 138, 158, 178].map((x) => sk.circle(x, 182, 3))} ink={tint(p.fill, -0.35)} weight={p.weight * 0.7} />
      {/* Face, drawn in screen light */}
      <Line shape={[sk.poly([[106, 111], [106, 125]], { closed: false }), sk.poly([[150, 111], [150, 125]], { closed: false })]} ink={p.accent} weight={p.weight * 2.1} />
      <Line shape={sk.arc(128, 128, 17, 20, 160)} ink={p.accent} weight={p.weight} />
      <Line shape={[sk.poly([[232, 76], [242, 62]], { closed: false }), sk.poly([[214, 72], [212, 54]], { closed: false })]} weight={p.weight * 0.9} />
    </Sticker>
  );
}
