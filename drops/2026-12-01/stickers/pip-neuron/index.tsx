import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Pip the Neuron',
  description: 'Pip, Tessel’s original mascot: a round little neuron with three dendrite arms, a happy face and a yellow spark on one fingertip.',
  tags: ['mascot', 'neuron', 'character', 'cute', 'doodle'],
};

export const schema = stickerSchema({ fill: '#E8664A', accent: '#F2B90F', ink: '#6E2414' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  cobalt: { fill: '#5E86C8', accent: '#F2B90F', ink: '#163C78' },
  sunny: { fill: '#F2B90F', accent: '#D9381E', ink: '#6E4A00' },
};

export default function PipNeuron(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const arm = p.weight * 2.2;
  return (
    <Sticker p={p} label="Pip the neuron">
      {/* dendrite arms behind the body, each ending in a knob */}
      <Line shape={sk.curve([[96, 112], [70, 82], [56, 52]])} weight={arm} />
      <Line shape={sk.curve([[160, 108], [186, 84], [204, 68]])} weight={arm} />
      <Line shape={sk.curve([[124, 190], [120, 212], [132, 228]])} weight={arm} />
      <Doodle shape={sk.circle(52, 46, 16)} />
      <Doodle shape={sk.circle(136, 230, 14)} />
      {/* body */}
      <Doodle shape={sk.circle(128, 144, 66)} />
      {/* spark on the raised fingertip */}
      <Doodle shape={sk.sparkle(210, 58, 32, 0.3)} fill={p.accent} />
      {/* face */}
      <Doodle shape={sk.ellipse(94, 160, 12, 7)} fill="#FFB3A1" outline={false} hatch={false} />
      <Doodle shape={sk.ellipse(162, 160, 12, 7)} fill="#FFB3A1" outline={false} hatch={false} />
      <Doodle shape={sk.circle(108, 138, 7)} fill={p.ink} hatch={false} />
      <Doodle shape={sk.circle(148, 138, 7)} fill={p.ink} hatch={false} />
      <Line shape={sk.arc(128, 152, 15, 25, 155)} weight={p.weight * 0.85} />
    </Sticker>
  );
}
