import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Stub the Candle',
  description: 'Stub, the hero of Tallow: a squat candle sat on a brass saucer, one arm up. For the press kit, chat stickers and the pre-order page.',
  tags: ['mascot', 'candle', 'character', 'game', 'flame', 'doodle'],
};

export const schema = stickerSchema({ fill: '#F6EBD2', accent: '#F0B24A', ink: '#4A3216' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', fill: '#D9C08A' },
  'die-cut': { border: true },
  ember: { fill: '#FFD9C2', accent: '#FF5A1F', ink: '#5C1D10' },
  'ghost-light': { fill: '#D8F5EE', accent: '#2EC9A6', ink: '#0F4A48' },
};

export default function StubSticker(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Stub the candle">
      {/* Brass saucer with a finger loop. */}
      <Doodle shape={sk.circle(212, 198, 15)} fill={p.accent} />
      <Doodle shape={sk.ellipse(122, 206, 90, 20)} fill={p.accent} />
      {/* Arms: one waves, one rests on the hip. */}
      <Line shape={sk.curve([[166, 150], [190, 140], [204, 114]])} weight={p.weight * 1.5} />
      <Line shape={sk.curve([[76, 142], [50, 148], [42, 166], [62, 178]])} weight={p.weight * 1.5} />
      {/* Body with a slumped top; a long drip runs down the left side. */}
      <Doodle
        shape={sk.curve(
          [[72, 122], [78, 108], [96, 102], [122, 104], [148, 98], [166, 104], [174, 118], [173, 150], [172, 184], [164, 200], [122, 207], [80, 200], [73, 184], [72, 150]],
          true,
        )}
      />
      <Line shape={sk.curve([[73, 124], [82, 134], [88, 152], [96, 152], [100, 134], [110, 126], [124, 126], [130, 134], [138, 134], [144, 124], [158, 122], [173, 128]])} weight={p.weight * 0.75} />
      {/* Wick and flame. */}
      <Line shape={sk.curve([[122, 102], [123, 88]])} />
      <Doodle shape={sk.curve([[121, 24], [126, 26], [140, 50], [150, 70], [144, 88], [124, 95], [104, 88], [98, 71], [106, 56], [114, 46]], true)} fill={p.accent} />
      <Doodle shape={sk.curve([[123, 58], [132, 72], [130, 84], [122, 87], [114, 83], [113, 73]], true)} outline={false} hatch={false} />
      {/* Face. */}
      <Line shape={sk.curve([[107, 154], [107, 162]])} weight={p.weight * 2.1} />
      <Line shape={sk.curve([[145, 154], [145, 162]])} weight={p.weight * 2.1} />
      <Doodle shape={sk.ellipse(94, 175, 9, 5.5)} fill={p.accent} outline={false} hatch={false} />
      <Doodle shape={sk.ellipse(158, 175, 9, 5.5)} fill={p.accent} outline={false} hatch={false} />
      <Line shape={sk.arc(126, 168, 11, 20, 160)} weight={p.weight * 0.8} />
    </Sticker>
  );
}
