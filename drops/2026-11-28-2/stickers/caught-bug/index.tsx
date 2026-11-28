import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Caught Bug',
  description: 'A warm orange beetle trapped under an upturned glass: the bug Coldrun caught before production did.',
  tags: ['bug', 'caught', 'testing', 'jar', 'doodle'],
};

export const schema = stickerSchema({ fill: '#E4572E', accent: '#A7C4D4', ink: '#17242E' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  glacier: { fill: '#2F6F8F', accent: '#F4C9B8', ink: '#0F2A38' },
  moss: { fill: '#6A8D3A', accent: '#E9EEF1', ink: '#1E2A1A' },
};

export default function CaughtBug(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const legs = [-1, 1].flatMap((s) =>
    [0, 1, 2].map((i) => sk.curve([[128 + s * 26, 150 + i * 16], [128 + s * 46, 142 + i * 20], [128 + s * 54, 156 + i * 22]])),
  );
  return (
    <Sticker p={p} label="Caught bug">
      {/* the glass first (a pale tint behind the bug), then the bug, then the glass rim on top */}
      <Doodle shape={sk.rect(46, 52, 164, 168, 30)} fill={tint(p.accent, 0.45)} outline={false} hatch={false} />
      <Line shape={legs} weight={p.weight * 0.75} />
      <Doodle shape={sk.ellipse(128, 166, 32, 40)} />
      <Doodle shape={sk.circle(128, 116, 18)} fill={p.ink} hatch={false} />
      <Line shape={[sk.curve([[120, 102], [112, 86], [100, 82]]), sk.curve([[136, 102], [144, 86], [156, 82]])]} weight={p.weight * 0.7} />
      <Line shape={sk.curve([[128, 130], [128, 202]])} weight={p.weight * 0.7} />
      <Doodle shape={sk.circle(114, 156, 5)} fill={p.ink} outline={false} hatch={false} />
      <Doodle shape={sk.circle(142, 178, 5)} fill={p.ink} outline={false} hatch={false} />
      {/* upturned glass: open-bottom outline + a glint */}
      <Line shape={sk.curve([[50, 222], [46, 120], [52, 66], [80, 50], [176, 50], [204, 66], [210, 120], [206, 222]])} weight={p.weight * 1.05} />
      <Line shape={sk.curve([[34, 224], [222, 224]])} weight={p.weight * 1.1} />
      <Line shape={[sk.curve([[70, 82], [66, 130]]), sk.curve([[66, 146], [66, 160]])]} weight={p.weight * 0.9} ink="#FFFFFF" />
    </Sticker>
  );
}
