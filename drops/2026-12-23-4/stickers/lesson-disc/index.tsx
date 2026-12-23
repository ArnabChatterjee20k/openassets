import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Lesson Disc',
  description: 'A shiny crayon CD-ROM with rainbow wedges and a play triangle, for video lessons and downloads.',
  tags: ['cd', 'disc', 'video lesson', 'play', 'y2k', 'doodle'],
};

export const schema = stickerSchema({ fill: '#D3DCF2', accent: '#3D5AFE', ink: '#2B3A8C' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', fill: '#8FA2DB' },
  'die-cut': { border: true },
  lilac: { fill: '#D6CCEC', accent: '#5E4AE3', ink: '#231942' },
  citrus: { fill: '#FFE9A8', accent: '#FF7A00', ink: '#7A3A00' },
};

const C = 128;
/** A slice of the disc between two radii, in degrees. */
const wedge = (a0: number, a1: number, r0: number, r1: number): Pt[] => {
  const at = (deg: number, r: number): Pt => [C + Math.cos((deg * Math.PI) / 180) * r, C + Math.sin((deg * Math.PI) / 180) * r];
  const n = 5;
  const out = Array.from({ length: n + 1 }, (_, i) => at(a0 + ((a1 - a0) * i) / n, r1));
  const back = Array.from({ length: n + 1 }, (_, i) => at(a1 + ((a0 - a1) * i) / n, r0));
  return [...out, ...back];
};

export default function LessonDisc(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Lesson disc">
      <Doodle shape={sk.circle(C, C, 97)} />
      {/* light split into wedges, opposite each other like on a real disc */}
      <Doodle shape={sk.poly(wedge(-74, -50, 48, 88))} fill="#FF8FD2" outline={false} hatch={p.style === 'pencil'} />
      <Doodle shape={sk.poly(wedge(-48, -26, 48, 88))} fill="#FFE27A" outline={false} hatch={p.style === 'pencil'} />
      <Doodle shape={sk.poly(wedge(-24, 0, 48, 88))} fill="#8FE3D0" outline={false} hatch={p.style === 'pencil'} />
      <Doodle shape={sk.poly(wedge(106, 130, 48, 88))} fill="#FF8FD2" outline={false} hatch={p.style === 'pencil'} />
      <Doodle shape={sk.poly(wedge(132, 154, 48, 88))} fill="#FFE27A" outline={false} hatch={p.style === 'pencil'} />
      <Doodle shape={sk.poly(wedge(156, 180, 48, 88))} fill="#8FE3D0" outline={false} hatch={p.style === 'pencil'} />
      <Doodle shape={sk.circle(C, C, 44)} fill={p.accent} />
      <Doodle shape={sk.poly([[113, 101], [156, 128], [113, 155]])} fill={tint(p.fill, 0.75)} weight={p.weight * 0.5} hatch={false} />
      <Line shape={sk.arc(C, C, 80, 200, 246)} ink={tint(p.fill, 0.85)} weight={p.weight * 1.2} />
    </Sticker>
  );
}
