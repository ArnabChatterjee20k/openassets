import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Megaphone',
  description: 'A chunky crayon megaphone with sound waves, for "new campaign" and "go live" moments.',
  tags: ['megaphone', 'campaign', 'announce', 'marketing', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FFD3C2', accent: '#FF4F6D', ink: '#5C1230' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  grape: { fill: '#E3D2FA', accent: '#7B2CBF', ink: '#2E0D52' },
  marigold: { fill: '#FFE1A1', accent: '#FF4F6D', ink: '#6B3A00' },
};

export default function Megaphone(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Megaphone">
      {/* handle under the body */}
      <Doodle shape={sk.rect(62, 140, 26, 60, 10)} fill={p.accent} />
      {/* cone: narrow mouthpiece on the left flaring to the bell */}
      <Doodle shape={sk.poly([[28, 106], [56, 102], [156, 58], [158, 194], [56, 152], [28, 148]])} />
      {/* bell rim */}
      <Doodle shape={sk.ellipse(158, 126, 20, 70)} fill={p.accent} />
      {/* stripe round the body */}
      <Doodle shape={sk.poly([[86, 90], [106, 82], [106, 172], [86, 164]])} fill={p.accent} outline={false} />
      {/* sound waves */}
      <Line shape={[sk.arc(170, 126, 30, -42, 42), sk.arc(170, 126, 52, -36, 36)]} weight={p.weight * 0.9} />
    </Sticker>
  );
}
