import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Berta the Groomer',
  description: 'The kit mascot: a stout little snow groomer with sleepy eyes, up all night so the trails are ready by seven.',
  tags: ['mascot', 'groomer', 'snowcat', 'character', 'doodle'],
};

export const schema = stickerSchema({ fill: '#E4572E', accent: '#CFE4EE', ink: '#2B2A33' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  frost: { fill: '#6FA9C6', accent: '#F3F8FA', ink: '#17364A' },
  mustard: { fill: '#EDB73B', accent: '#D8ECE4', ink: '#3B2A12' },
};

const cab: Pt[] = [[62, 172], [68, 66], [80, 54], [176, 54], [188, 66], [194, 172]];
/** The blade: a wide scoop with squared-off, slightly flared ends. */
const blade: Pt[] = [[22, 166], [60, 172], [128, 174], [196, 172], [234, 166], [230, 190], [234, 218], [196, 222], [128, 224], [60, 222], [22, 218], [26, 190]];

export default function Berta(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Berta, a snow groomer with a face">
      {/* Beacon */}
      <Doodle shape={sk.rect(114, 32, 28, 24, 9)} fill="#F6C445" hatch={false} />
      {/* Tracks, seen from the front */}
      <Doodle shape={sk.rect(26, 128, 48, 78, 16)} fill={tint(p.ink, 0.28)} />
      <Doodle shape={sk.rect(182, 128, 48, 78, 16)} fill={tint(p.ink, 0.28)} />
      {/* Cab */}
      <Doodle shape={sk.poly(cab)} />
      {/* Windscreen with eyes */}
      <Doodle shape={sk.rect(82, 68, 92, 54, 12)} fill={p.accent} hatch={false} />
      <Doodle shape={sk.circle(108, 98, 9)} fill={p.ink} outline={false} hatch={false} />
      <Doodle shape={sk.circle(148, 98, 9)} fill={p.ink} outline={false} hatch={false} />
      <Line shape={[sk.curve([[95, 87], [108, 83], [121, 88]]), sk.curve([[135, 88], [148, 83], [161, 87]])]} weight={p.weight * 0.9} />
      {/* Smile */}
      <Line shape={sk.arc(128, 132, 19, 15, 165)} />
      {/* Headlamps, either side of the smile */}
      <Doodle shape={sk.circle(86, 144, 9)} fill="#F6C445" hatch={false} weight={p.weight * 0.7} />
      <Doodle shape={sk.circle(170, 144, 9)} fill="#F6C445" hatch={false} weight={p.weight * 0.7} />
      {/* Blade, scooping snow */}
      <Doodle shape={sk.poly(blade)} fill={p.accent} />
      <Line shape={[62, 95, 128, 161, 194].map((x) => sk.curve([[x, 187], [x + 1, 198], [x, 209]]))} weight={p.weight * 0.8} />
    </Sticker>
  );
}
