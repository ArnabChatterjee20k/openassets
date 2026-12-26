import type { z } from 'zod';
import { color } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Hand & Sprout',
  description: 'A cupped hand holding a handful of soil and a new sprout, for "your $4 at work" sections and planting-day posts.',
  tags: ['hand', 'sprout', 'plant', 'giving', 'seedling', 'doodle'],
};

export const schema = stickerSchema({ fill: '#F4B98A', accent: '#B5E550', ink: '#4A2A1C' }).extend({
  soil: color('Soil').default('#8A5A3C'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  umber: { fill: '#A8683F', accent: '#B5E550', ink: '#33190F', soil: '#5A3622' },
  riso: { fill: '#FFB3DA', accent: '#FFE800', ink: '#1F2A6B', soil: '#0078BF' },
};

export default function HandSprout(p: z.infer<typeof schema>) {
  return (
    <Sticker p={p} label="Hand holding a sprout">
      <Line shape={sk.curve([[152, 156], [150, 122], [153, 74]])} weight={p.weight * 1.6} />
      <Doodle shape={sk.curve([[151, 100], [126, 96], [98, 76], [86, 42], [118, 44], [144, 66]], true)} fill={p.accent} />
      <Doodle shape={sk.curve([[146, 98], [152, 64], [178, 40], [212, 36], [206, 68], [180, 90]], true)} fill={p.accent} />
      <Doodle shape={sk.curve([[104, 174], [116, 150], [138, 138], [166, 138], [188, 150], [198, 170], [152, 186]], true)} fill={p.soil} />
      {/* Palm up, seen from the side: long fingers to the right, thumb folded over, cuff on the left. */}
      <Doodle
        shape={sk.curve([[54, 166], [78, 160], [104, 170], [138, 176], [168, 172], [196, 158], [220, 150], [230, 158], [222, 172], [196, 192], [166, 210], [128, 220], [54, 218]], true)}
      />
      <Line shape={[sk.curve([[162, 192], [188, 182], [210, 168]]), sk.curve([[150, 204], [172, 198], [190, 190]])]} weight={p.weight * 0.75} />
      <Doodle shape={sk.curve([[72, 164], [92, 154], [118, 160], [134, 174], [128, 186], [108, 184], [84, 190]], true)} />
      <Doodle shape={sk.rect(28, 154, 34, 70, 8)} fill={p.accent} />
    </Sticker>
  );
}
