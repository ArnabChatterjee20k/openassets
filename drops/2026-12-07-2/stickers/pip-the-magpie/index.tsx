import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Pip the Magpie',
  description: "Pip, Magpie's original mascot: a round cobalt magpie carrying a shiny photo in its beak, because it finds the thing you described. For onboarding, empty states and launch posts.",
  tags: ['mascot', 'character', 'bird', 'magpie', 'doodle'],
};

export const schema = stickerSchema({ fill: '#2F63B8', accent: '#D9381E', ink: '#0E2650' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  vermilion: { fill: '#D9381E', accent: '#1D4E9E', ink: '#5E1409' },
  ink: { fill: '#3A3A3A', accent: '#F2B90F', ink: '#111111' },
};

const BEAK = '#F2B90F';
const BELLY = '#F2EBDD';

export default function Pip(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Pip the magpie">
      {/* long tapered magpie tail behind the body, with a notched tip */}
      <Doodle shape={sk.poly([[92, 156], [30, 196], [16, 222], [40, 214], [44, 232], [116, 182]])} fill={tint(p.fill, -0.3)} />
      {/* legs */}
      <Line shape={[sk.curve([[110, 194], [106, 222], [94, 230]]), sk.curve([[136, 198], [138, 226], [150, 230]])]} weight={p.weight * 0.9} ink={tint(BEAK, -0.45)} />
      {/* the photo hangs from the beak, drawn before the head so the beak overlaps it */}
      <Doodle shape={sk.poly([[196, 112], [236, 118], [230, 166], [190, 160]])} fill={BELLY} />
      <Doodle shape={sk.circle(212, 136, 10)} fill={p.accent} outline={false} hatch={false} />
      <Doodle shape={sk.poly([[204, 146], [228, 150], [226, 160], [202, 156]])} fill="#1D4E9E" outline={false} hatch={false} />
      {/* round body + head as one blob */}
      <Doodle shape={sk.curve([[60, 150], [76, 108], [116, 90], [134, 58], [168, 40], [204, 56], [210, 94], [194, 130], [178, 176], [134, 204], [84, 196]], true)} />
      {/* cream belly patch and a white shoulder flash, like a real magpie */}
      <Doodle shape={sk.ellipse(140, 160, 38, 30, -20)} fill={BELLY} outline={false} hatch={false} />
      {/* wing */}
      <Doodle shape={sk.curve([[72, 140], [100, 116], [140, 122], [126, 152], [90, 164]], true)} fill={tint(p.fill, -0.28)} />
      <Doodle shape={sk.ellipse(108, 128, 16, 7, -14)} fill={BELLY} outline={false} hatch={false} />
      {/* big yellow beak pinching the photo's corner */}
      <Doodle shape={sk.poly([[198, 76], [244, 96], [196, 112]])} fill={BEAK} />
      {/* eye: cream ring + fat ink pupil reads on any body colour */}
      <Doodle shape={sk.circle(172, 80, 13)} fill={BELLY} hatch={false} />
      <Line shape={sk.curve([[174, 76], [174, 86]])} weight={p.weight * 2.2} />
      <Doodle shape={sk.ellipse(176, 108, 10, 6)} fill={tint(p.accent, 0.45)} outline={false} hatch={false} />
    </Sticker>
  );
}
