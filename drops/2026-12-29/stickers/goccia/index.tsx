import { z } from 'zod';
import { color } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Goccia',
  description: 'Goccia, the Stecco mascot: an ice pop that has landed on its head, melted halfway and gone to sleep. For empty states and "all done for today".',
  tags: ['mascot', 'character', 'sleep', 'ice pop', 'empty state', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF8FA0', accent: '#FF5C78', ink: '#6E1238' }).extend({
  stick: color('Stick').default('#F0C692'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', stick: '#B98A55', ink: '#4A2036' },
  'die-cut': { border: true },
  mango: { fill: '#FFCB5E', accent: '#FF9F2E', ink: '#7A3D06' },
  blackcurrant: { fill: '#C49AEC', accent: '#9A5FD6', ink: '#3B1466' },
};

export default function Goccia(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Goccia, a melted ice pop asleep">
      {/* The stick points up: he fell asleep on his head. */}
      <Doodle shape={sk.poly([[139, 92], [164, 96], [176, 36], [170, 27], [158, 25], [151, 31]], { sharp: false })} fill={p.stick} />
      {/* One silhouette: the body slumps straight into its own lopsided puddle. */}
      <Doodle
        shape={sk.curve(
          [
            [70, 150], [70, 122], [72, 102], [84, 86], [112, 80], [150, 83], [178, 92], [188, 110], [189, 136], [190, 160], [196, 180], [212, 188], [232, 194], [236, 208],
            [218, 217], [192, 214], [176, 220], [158, 229], [130, 229], [112, 221], [92, 218], [70, 224], [44, 222], [26, 211], [30, 197], [50, 190], [64, 178],
          ],
          true,
        )}
      />
      {/* Darker melt pooling at the foot, with two runs down the front. */}
      <Doodle shape={sk.curve([[48, 206], [72, 200], [88, 193], [96, 182], [103, 194], [126, 198], [146, 196], [153, 186], [160, 196], [186, 200], [214, 204], [186, 206], [160, 215], [128, 217], [100, 208], [70, 211]], true)} fill={p.accent} outline={false} />
      <Line shape={sk.curve([[90, 108], [88, 124], [87, 140]])} ink={tint(p.fill, 0.65)} weight={p.weight * 1.4} />
      <Doodle shape={sk.ellipse(100, 151, 12, 7)} fill={p.accent} outline={false} hatch={false} />
      <Doodle shape={sk.ellipse(169, 153, 12, 7)} fill={p.accent} outline={false} hatch={false} />
      <Line shape={[sk.arc(112, 126, 13, 20, 160), sk.arc(157, 128, 13, 20, 160)]} weight={p.weight * 1.15} />
      <Doodle shape={sk.ellipse(134, 156, 7, 8)} fill={p.ink} hatch={false} weight={p.weight * 0.5} />
      {/* Two z's drifting off. */}
      <Line shape={[sk.poly([[198, 82], [216, 80], [200, 100], [219, 98]], { closed: false }), sk.poly([[208, 48], [232, 45], [212, 70], [236, 67]], { closed: false })]} weight={p.weight} />
    </Sticker>
  );
}
