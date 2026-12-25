import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { color } from '@/lib/params';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Pocket Wallet',
  description: 'A plump wallet with two coins peeking out, for onboarding screens and wallet launch posts.',
  tags: ['wallet', 'coins', 'crypto', 'web3', 'doodle'],
};

export const schema = stickerSchema({ fill: '#E4553D', accent: '#F2B90F', ink: '#3A1710' }).extend({
  coin: color('Second coin').default('#4B7CCB'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  blue: { fill: '#4B7CCB', coin: '#E4553D', ink: '#12274D' },
  matcha: { fill: '#8FB35A', accent: '#F2B90F', coin: '#E85D3F', ink: '#22331A' },
};

export default function PocketWallet(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Wallet with coins">
      <Doodle shape={sk.circle(94, 78, 37)} fill={p.accent} />
      <Line shape={sk.arc(94, 78, 21, 185, 290)} weight={p.weight * 0.8} />
      <Doodle shape={sk.circle(154, 84, 32)} fill={p.coin} />
      <Doodle shape={sk.rect(30, 92, 194, 126, 24)} />
      {/* Stitching along the top flap. */}
      <Line shape={[0, 1, 2, 3, 4, 5].map((i) => sk.poly([[52 + i * 28, 118], [66 + i * 28, 118]], { closed: false }))} ink={tint(p.fill, 0.75)} weight={p.weight * 1.1} />
      <Doodle shape={sk.rect(152, 136, 80, 44, 21)} fill={tint(p.fill, 0.28)} />
      <Doodle shape={sk.circle(176, 158, 9)} fill={p.accent} hatch={false} weight={p.weight * 0.8} />
    </Sticker>
  );
}
