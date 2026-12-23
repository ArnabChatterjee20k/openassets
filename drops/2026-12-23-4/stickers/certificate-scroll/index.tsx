import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Certificate Scroll',
  description: 'A curled certificate with a signature and a ribboned seal, for the "you get a certificate" line and course completion posts.',
  tags: ['certificate', 'diploma', 'seal', 'graduation', 'doodle'],
};

export const schema = stickerSchema({ fill: '#F6F3E6', accent: '#FF3DB4', ink: '#2B3A8C' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', fill: '#B9C3E6' },
  'die-cut': { border: true },
  aqua: { fill: '#E3E9FF', accent: '#3D5AFE', ink: '#1B2A7A' },
  honey: { fill: '#FFF1CC', accent: '#FF7A00', ink: '#6B3A12' },
};

export default function CertificateScroll(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const seal = tint(p.accent, -0.5);
  return (
    <Sticker p={p} label="Certificate">
      {/* sheet, then the two rolled ends */}
      <Doodle shape={sk.poly([[44, 66], [212, 58], [214, 176], [46, 184]])} hatch={false} />
      <Doodle shape={sk.rect(30, 44, 196, 28, 14)} fill={tint(p.fill, -0.08)} />
      <Doodle shape={sk.rect(32, 170, 196, 28, 14)} fill={tint(p.fill, -0.08)} />
      <Line shape={sk.curve([[76, 92], [130, 89], [182, 87]])} weight={p.weight * 1.6} />
      <Line shape={sk.curve([[66, 114], [110, 112], [152, 111]])} weight={p.weight * 0.7} />
      {/* signature */}
      <Line shape={{ ...sk.curve([[60, 158], [76, 126], [82, 154], [94, 134], [101, 154], [112, 138], [118, 152], [138, 142]]), sharp: true }} weight={p.weight * 0.8} />
      {/* ribbons and seal */}
      <Doodle shape={sk.poly([[164, 156], [186, 160], [178, 222], [166, 208], [150, 216]])} fill={tint(p.accent, 0.35)} ink={seal} />
      <Doodle shape={sk.poly([[184, 160], [206, 154], [222, 212], [204, 206], [194, 220]])} fill={tint(p.accent, 0.35)} ink={seal} />
      <Doodle shape={sk.star(186, 142, 38, 30, 10)} fill={p.accent} ink={seal} />
      <Doodle shape={sk.star(186, 142, 17, 8, 5)} fill={tint(p.fill, 0.5)} outline={false} hatch={false} />
    </Sticker>
  );
}
