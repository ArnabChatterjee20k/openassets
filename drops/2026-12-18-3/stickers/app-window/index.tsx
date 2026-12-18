import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'App Window',
  description: 'A doodled Mac app window with traffic-light buttons and its own little forked route on screen, for "every app" callouts.',
  tags: ['app', 'window', 'mac', 'route', 'doodle'],
};

export const schema = stickerSchema({ fill: '#EAF2DC', accent: '#B5E550', ink: '#2A4220' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker' },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  night: { fill: '#3C5A44', accent: '#C6EE6A', ink: '#14231A' },
  dusk: { fill: '#FFE3C9', accent: '#FF8E5E', ink: '#6A2F33' },
};

export default function AppWindow(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="App window">
      {/* window body, then its title bar */}
      <Doodle shape={sk.rect(30, 48, 196, 160, 22)} />
      <Doodle shape={sk.rect(30, 48, 196, 40, 18)} fill={tint(p.fill, -0.12)} />
      {/* traffic lights */}
      <Doodle shape={sk.circle(56, 68, 8)} fill="#FF6B5E" />
      <Doodle shape={sk.circle(80, 68, 8)} fill="#FFC34A" />
      <Doodle shape={sk.circle(104, 68, 8)} fill="#6FCB4F" />
      {/* the app's own route: a trunk that forks, ending in two dots */}
      <Line shape={sk.curve([[58, 166], [86, 158], [112, 142], [138, 120], [172, 110]])} weight={p.weight * 1.1} />
      <Line shape={sk.curve([[104, 148], [128, 150], [152, 160], [176, 166]])} weight={p.weight * 1.1} />
      <Doodle shape={sk.circle(186, 110, 14)} fill={p.accent} />
      <Doodle shape={sk.circle(190, 166, 14)} fill="#FF9F43" />
    </Sticker>
  );
}
