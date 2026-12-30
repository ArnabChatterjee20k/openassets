import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Lantern',
  description: 'The lamp everybody gathers round, lit. For "bring a torch" notes and start times.',
  tags: ['lantern', 'lamp', 'light', 'camping', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FFE39A', accent: '#5FA36C', ink: '#24452B' }).extend({});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  rust: { fill: '#FFDFA0', accent: '#D4603A', ink: '#5A2114' },
  frost: { fill: '#EAF3F7', accent: '#7FB2CC', ink: '#234358' },
};

export default function Lantern(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Lantern">
      <Line shape={sk.curve([[92, 104], [76, 84], [78, 54], [100, 34], [128, 28], [156, 34], [178, 54], [180, 84], [164, 104]])} weight={p.weight * 1.05} />
      <Doodle shape={sk.curve([[92, 104], [80, 134], [80, 160], [94, 188], [162, 188], [176, 160], [176, 134], [164, 104]], true)} />
      {/* Flame, two tones */}
      <Doodle shape={sk.drop(128, 152, 38)} fill="#FF9F43" ink="#D9691A" weight={p.weight * 0.7} />
      <Doodle shape={sk.drop(128, 165, 17)} fill={tint(p.fill, 0.6)} outline={false} hatch={false} />
      <Doodle shape={sk.poly([[104, 76], [152, 76], [170, 106], [86, 106]])} fill={p.accent} />
      <Doodle shape={sk.rect(110, 58, 36, 20, 6)} fill={p.accent} />
      <Doodle shape={sk.rect(78, 186, 100, 34, 9)} fill={p.accent} />
      <Line shape={sk.curve([[94, 204], [128, 206], [162, 204]])} weight={p.weight * 0.7} />
      <Line shape={[sk.curve([[56, 126], [36, 116]]), sk.curve([[54, 152], [30, 154]]), sk.curve([[60, 178], [42, 190]])]} ink="#FF9F43" />
      <Line shape={[sk.curve([[200, 126], [220, 116]]), sk.curve([[202, 152], [226, 154]]), sk.curve([[196, 178], [214, 190]])]} ink="#FF9F43" />
    </Sticker>
  );
}
