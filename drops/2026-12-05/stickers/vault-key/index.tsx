import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Vault Key',
  description: 'A chunky crayon key with a glowing gem in its bow, for "store your API keys" sections, feature lists and posts.',
  tags: ['key', 'api key', 'security', 'doodle'],
};

export const schema = stickerSchema({ fill: '#D4FF4A', accent: '#FF4FEA', ink: '#2A3600' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  brass: { fill: '#FFD27A', accent: '#00C2FF', ink: '#5A3A00' },
  magenta: { fill: '#FF8CF2', accent: '#C6FF00', ink: '#4A0042' },
};

export default function VaultKey(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Key">
      {/* the whole key leans up and to the right */}
      <g transform="rotate(-32 128 128)">
        {/* blade with two teeth, behind the bow */}
        <Doodle shape={sk.poly([[110, 114], [236, 114], [236, 142], [222, 142], [222, 162], [202, 162], [202, 142], [190, 142], [190, 156], [172, 156], [172, 142], [110, 142]])} />
        {/* bow */}
        <Doodle shape={sk.circle(78, 128, 48)} />
        {/* gem in the bow */}
        <Doodle shape={sk.circle(78, 128, 20)} fill={p.accent} hatch={false} />
        <Doodle shape={sk.circle(71, 121, 5)} fill="#FFFFFF" outline={false} hatch={false} />
        {/* groove along the blade */}
        <Line shape={sk.curve([[134, 128], [214, 128]])} weight={p.weight * 0.6} />
      </g>
      {/* glint */}
      <Doodle shape={sk.sparkle(190, 192, 20)} fill={p.accent} />
    </Sticker>
  );
}
