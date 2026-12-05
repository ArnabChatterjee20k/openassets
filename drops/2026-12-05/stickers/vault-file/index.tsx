import type { z } from 'zod';
import { color } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Vault File',
  description: 'The vault.bolt file as a doodle: a dog-eared page of secrets with a padlock clipped on. For "one file you own" callouts.',
  tags: ['file', 'vault', 'document', 'padlock', 'doodle'],
};

export const schema = stickerSchema({ fill: '#E2F5C4', accent: '#C6FF00', ink: '#2A3600' }).extend({
  lock: color('Padlock').default('#FF4FEA'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  night: { fill: '#3A3A3A', accent: '#00F0FF', ink: '#0B0B0B', lock: '#C6FF00' },
  riso: { fill: '#FFF6D6', accent: '#0078BF', ink: '#1F2A6B', lock: '#FF48B0' },
};

export default function VaultFile(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Vault file">
      <g transform="rotate(5 128 128)">
        {/* page with a folded corner */}
        <Doodle shape={sk.poly([[52, 32], [152, 32], [192, 72], [192, 214], [52, 214]])} />
        <Doodle shape={sk.poly([[152, 32], [152, 72], [192, 72]])} fill={p.accent} hatch={false} />
        {/* masked secrets: a highlighter bar + asterisk rows */}
        <Doodle shape={sk.rect(70, 58, 64, 16, 6)} fill={p.accent} outline={false} />
        <Line shape={sk.curve([[72, 96], [170, 96]])} weight={p.weight * 0.7} />
        {[0, 1, 2, 3, 4].map((i) => (
          <Doodle key={i} shape={sk.circle(78 + i * 18, 118, 5.5)} fill={p.ink} hatch={false} weight={p.weight * 0.4} />
        ))}
        <Line shape={sk.curve([[72, 140], [126, 140]])} weight={p.weight * 0.7} />
      </g>
      {/* padlock clipped on the corner */}
      <Line shape={sk.arc(182, 168, 20, 180, 360)} weight={p.weight * 1.6} />
      <Doodle shape={sk.rect(150, 164, 64, 54, 12)} fill={p.lock} />
      <Doodle shape={sk.circle(182, 186, 7)} fill={p.ink} hatch={false} />
      <Doodle shape={sk.poly([[179, 188], [185, 188], [187, 204], [177, 204]])} fill={p.ink} hatch={false} />
    </Sticker>
  );
}
