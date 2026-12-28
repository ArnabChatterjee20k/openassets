import type { z } from 'zod';
import { color } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Haricot the Bean',
  description: 'Haricot, an original newsletter mascot: a bean with a sprout for a hat and a bag of post, mid-wave.',
  tags: ['mascot', 'bean', 'character', 'postbag', 'newsletter', 'doodle'],
};

export const schema = stickerSchema({ fill: '#9DC05C', accent: '#EE7355', ink: '#2C421F' }).extend({
  letter: color('Letter').default('#FBF3DA'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  scarlet: { fill: '#F2907A', accent: '#E2BC45', ink: '#6B1E12' },
  lilac: { fill: '#C9BBF2', accent: '#F49CBB', ink: '#33245C' },
};

export default function HaricotTheBean(p: z.infer<typeof schema>) {
  return (
    <Sticker p={p} label="Bean mascot with a postbag">
      {/* Legs, waving arm and sprout sit behind the body. */}
      <Line shape={[sk.curve([[104, 196], [100, 222], [84, 226]]), sk.curve([[138, 198], [142, 224], [160, 227]])]} weight={p.weight * 1.5} />
      <Line shape={sk.curve([[72, 122], [44, 112], [32, 82]])} weight={p.weight * 1.5} />
      <Line shape={sk.curve([[132, 62], [136, 46], [132, 36]])} weight={p.weight * 1.3} />
      <Doodle shape={sk.curve([[134, 44], [154, 48], [184, 38], [196, 20], [170, 14], [146, 24]], true)} fill={tint(p.fill, -0.22)} />
      <Doodle shape={sk.curve([[130, 42], [112, 44], [90, 34], [82, 18], [104, 14], [122, 24]], true)} fill={tint(p.fill, -0.22)} />
      <Doodle shape={sk.curve([[116, 54], [152, 58], [180, 86], [188, 128], [180, 168], [156, 202], [116, 212], [80, 200], [66, 176], [76, 154], [84, 138], [74, 120], [62, 98], [76, 68]], true)} />
      {/* Strap, letters poking out, then the bag. */}
      <Line shape={sk.curve([[88, 146], [120, 154], [154, 166]])} ink={tint(p.accent, -0.35)} weight={p.weight * 1.5} />
      <Doodle shape={sk.poly([[156, 134], [196, 124], [206, 160], [166, 170]])} fill={p.letter} hatch={false} />
      <Doodle shape={sk.rect(146, 152, 72, 52, 12)} fill={p.accent} />
      <Line shape={sk.curve([[148, 164], [182, 182], [216, 164]])} />
      {/* Outlined so the wax grain can't eat the eyes. */}
      <Doodle shape={sk.circle(106, 96, 6)} fill={p.ink} hatch={false} />
      <Doodle shape={sk.circle(150, 96, 6)} fill={p.ink} hatch={false} />
      <Doodle shape={sk.ellipse(94, 113, 9, 6)} fill={p.accent} outline={false} hatch={false} />
      <Doodle shape={sk.ellipse(160, 110, 8, 6)} fill={p.accent} outline={false} hatch={false} />
      <Line shape={sk.arc(128, 105, 12, 20, 160)} weight={p.weight * 0.9} />
    </Sticker>
  );
}
