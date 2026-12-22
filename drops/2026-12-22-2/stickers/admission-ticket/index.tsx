import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Admission Ticket',
  description: 'A tilted crayon admission ticket with notched sides, a perforated stub and a little arch emblem, for "Save my seat" and confirmation pages.',
  tags: ['ticket', 'registration', 'event', 'admission', 'doodle'],
};

export const schema = stickerSchema({ fill: '#F49CBB', accent: '#5E4AE3', ink: '#5A1F45' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  lilac: { fill: '#CFC4F2', accent: '#F49CBB', ink: '#2E2163' },
  gold: { fill: '#F2D98A', accent: '#231942', ink: '#5A4310' },
};

const ROT = (-14 * Math.PI) / 180;
const rot = ([x, y]: Pt): Pt => {
  const dx = x - 128;
  const dy = y - 128;
  return [128 + dx * Math.cos(ROT) - dy * Math.sin(ROT), 128 + dx * Math.sin(ROT) + dy * Math.cos(ROT)];
};

// Ticket outline: rounded rectangle with a half-round notch on each short side.
function ticket(): Pt[] {
  const L = 30, R = 226, T = 78, B = 178, r = 12, n = 20;
  const pts: Pt[] = [];
  const arc = (cx: number, cy: number, rad: number, a0: number, a1: number, k = 5) => {
    for (let i = 0; i <= k; i++) {
      const a = a0 + ((a1 - a0) * i) / k;
      pts.push([cx + Math.cos(a) * rad, cy + Math.sin(a) * rad]);
    }
  };
  arc(L + r, T + r, r, Math.PI, Math.PI * 1.5, 3);
  pts.push([128, T]);
  arc(R - r, T + r, r, -Math.PI / 2, 0, 3);
  arc(R, 128, n, -Math.PI / 2, -Math.PI * 1.5, 8); // notch bites inward
  arc(R - r, B - r, r, 0, Math.PI / 2, 3);
  pts.push([128, B]);
  arc(L + r, B - r, r, Math.PI / 2, Math.PI, 3);
  arc(L, 128, n, Math.PI / 2, -Math.PI / 2, 8);
  return pts.map(rot);
}

export default function AdmissionTicket(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const perf = Array.from({ length: 5 }, (_, i) => {
    const y = 88 + i * 20;
    return sk.poly([rot([168, y]), rot([168, y + 9])], { closed: false });
  });
  // Arch emblem: flat base, straight jambs, round head.
  const arch: Pt[] = [[64, 162], [64, 116], ...Array.from({ length: 9 }, (_, i): Pt => {
    const a = Math.PI + (i / 8) * Math.PI;
    return [88 + Math.cos(a) * 24, 116 + Math.sin(a) * 24];
  }), [112, 116], [112, 162]];
  return (
    <Sticker p={p} label="Admission ticket">
      <Doodle shape={sk.curve(ticket(), true)} />
      {/* Arch emblem on the main body */}
      <Doodle shape={sk.poly(arch.map(rot))} fill={p.accent} />
      {/* Two lines of "print" beside it */}
      <Line shape={[sk.poly([rot([122, 112]), rot([152, 112])], { closed: false }), sk.poly([rot([122, 132]), rot([146, 132])], { closed: false }), sk.poly([rot([122, 152]), rot([138, 152])], { closed: false })]} ink={tint(p.ink, 0.15)} weight={p.weight * 0.8} />
      {/* Perforation */}
      <Line shape={perf} weight={p.weight * 0.7} />
      {/* Star on the stub */}
      <Doodle shape={sk.star(...rot([196, 128]), 18, 8)} fill={tint(p.fill, 0.55)} />
    </Sticker>
  );
}
