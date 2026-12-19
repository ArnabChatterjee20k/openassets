import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Pip the Punt',
  description: "Punt's mascot: a cheerful flat-bottomed boat ferrying one glowing binary block, no containers aboard.",
  tags: ['mascot', 'boat', 'binary', 'deploy', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF8CC8', accent: '#FFE800', ink: '#6E1450' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  blue: { fill: '#7DBDEB', accent: '#FFE800', ink: '#1F2A6B' },
  sunny: { fill: '#FFE14D', accent: '#FF48B0', ink: '#6B4A00' },
};

export default function PipThePunt(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Pip the Punt">
      {/* the pole, leaning behind the boat */}
      <Line shape={sk.poly([[218, 26], [180, 214]], { closed: false })} weight={p.weight * 1.3} />
      {/* hull: a flat punt with straight raked ends and a darker gunwale band */}
      <Doodle shape={sk.poly([[22, 138], [234, 138], [208, 192], [48, 192]])} />
      <Doodle shape={sk.poly([[22, 138], [234, 138], [228, 150], [28, 150]])} fill={tint(p.fill, -0.22)} hatch={false} weight={p.weight * 0.7} />
      {/* the binary block riding on deck */}
      <Doodle shape={sk.rect(90, 70, 76, 68, 8)} fill={p.accent} />
      <Line shape={[sk.poly([[110, 88], [110, 120]], { closed: false }), sk.ellipse(144, 104, 9, 16)]} weight={p.weight * 0.8} />
      {/* face on the hull */}
      <Doodle shape={sk.circle(104, 162, 5.5)} fill={p.ink} outline={false} hatch={false} />
      <Doodle shape={sk.circle(152, 162, 5.5)} fill={p.ink} outline={false} hatch={false} />
      <Line shape={sk.arc(128, 166, 12, 20, 160)} weight={p.weight * 0.75} />
      <Doodle shape={sk.ellipse(84, 174, 10, 6)} fill={tint(p.fill, -0.2)} outline={false} hatch={false} />
      <Doodle shape={sk.ellipse(172, 174, 10, 6)} fill={tint(p.fill, -0.2)} outline={false} hatch={false} />
      {/* water */}
      <Line shape={sk.wave(36, 214, 184, 6, 3)} weight={p.weight * 0.8} />
    </Sticker>
  );
}
