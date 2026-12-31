import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Bobble Hat',
  description: 'A ribbed club hat with a big pom-pom, for kit lists, membership posts and cold-morning reminders.',
  tags: ['hat', 'beanie', 'winter', 'club', 'doodle'],
};

export const schema = stickerSchema({ fill: '#E4572E', accent: '#E9EEF1', ink: '#4A1E14' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  frost: { fill: '#6FA9C6', accent: '#F6FAFC', ink: '#17364A' },
  spruce: { fill: '#3F8F6E', accent: '#F6E6B4', ink: '#15362A' },
};

const crown: Pt[] = [[50, 172], [48, 140], [58, 106], [84, 78], [128, 66], [172, 78], [198, 106], [208, 140], [206, 172], [128, 180]];

export default function BobbleHat(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Bobble hat">
      <Doodle shape={sk.curve(crown, true)} />
      {/* Knitted band: a zigzag like a row of spruces */}
      <Line shape={sk.zigzag(58, 128, 140, 30, 5)} ink={p.accent} weight={p.weight * 1.7} />
      {/* Ribbed brim */}
      <Doodle shape={sk.rect(38, 164, 180, 52, 22)} fill={p.accent} />
      <Line shape={[66, 90, 114, 138, 162, 188].map((x) => sk.curve([[x, 176], [x + 1, 190], [x, 206]]))} weight={p.weight * 0.8} />
      <Doodle shape={sk.cloud(128, 54, 72, 66, 8)} fill={tint(p.accent, 0.25)} />
    </Sticker>
  );
}
