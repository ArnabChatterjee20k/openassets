import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Calendar Page',
  description: 'Datey, the Overlap mascot: a cheerful tear-off calendar page with binder rings, a pink header and a big date, for empty states and onboarding.',
  tags: ['calendar', 'mascot', 'date', 'doodle', 'team'],
};

export const schema = stickerSchema({ fill: '#FBF6EC', accent: '#FF48B0', ink: '#1F2A6B' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  blue: { accent: '#0078BF', fill: '#FFF6C9' },
  memphis: { accent: '#00B3A4', fill: '#FFE3D3', ink: '#1A1A2E' },
};

export default function CalendarPage(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Calendar page mascot">
      {/* Page body, then the coloured header band on top */}
      <Doodle shape={sk.rect(48, 52, 160, 168, 18)} />
      <Doodle shape={sk.rect(48, 52, 160, 52, 18)} fill={p.accent} />
      {/* Binder rings */}
      <Doodle shape={sk.rect(80, 34, 16, 40, 8)} fill={tint(p.ink, 0.25)} />
      <Doodle shape={sk.rect(160, 34, 16, 40, 8)} fill={tint(p.ink, 0.25)} />
      {/* The date numeral, drawn as strokes: "2" + "4" */}
      <Line shape={sk.curve([[94, 128], [104, 117], [119, 117], [124, 130], [112, 146]])} weight={p.weight * 1.3} />
      <Line shape={sk.poly([[112, 146], [94, 164], [128, 164]], { closed: false })} weight={p.weight * 1.3} />
      <Line shape={sk.poly([[158, 116], [140, 150], [170, 150]], { closed: false })} weight={p.weight * 1.3} />
      <Line shape={sk.poly([[160, 130], [160, 166]], { closed: false })} weight={p.weight * 1.3} />
      {/* Face below the date */}
      <Doodle shape={sk.ellipse(82, 196, 11, 6)} fill="#FF9FD0" outline={false} hatch={false} />
      <Doodle shape={sk.ellipse(174, 196, 11, 6)} fill="#FF9FD0" outline={false} hatch={false} />
      <Doodle shape={sk.circle(106, 188, 4.5)} fill={p.ink} hatch={false} />
      <Doodle shape={sk.circle(150, 188, 4.5)} fill={p.ink} hatch={false} />
      <Line shape={sk.arc(128, 192, 11, 25, 155)} weight={p.weight * 0.75} />
    </Sticker>
  );
}
