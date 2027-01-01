import type { CSSProperties, ReactNode } from 'react';
import { AbsoluteFill, Img, useCurrentFrame } from 'remotion';
import { z } from 'zod';
import { color, font, image, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { FilmOverlay, WordsIn, clamp, displayFace, ease, hexA, keys, mix, prog, shade, tempo } from '@/kit';
import { HOLD_Y, Hand, type Ink } from './art';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'You Showed It How',
  category: 'thank-you',
  description: 'Thank-you card for people who taught, helped or volunteered: a robot hand folds a towel, then shakes it open to reveal your message printed across the cloth.',
  tags: ['thank you', 'contributors', 'volunteers', 'customers', 'square', 'robotics'],
};

const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1080, height: 1080, fps: FPS, durationInFrames: T.bars(5) };

export const schema = z.object({
  thanks: text('Thanks line').default('Thank you,'),
  name: text('Their name').default('Priya'),
  message: textarea('Message').default('You folded 36 towels on camera. Now it folds them by itself.'),
  from: text('Signed').default('Everyone at Dab Hand'),
  labelTop: text('Folded label, line 1').default('No. 087, Fold a towel'),
  labelBottom: text('Folded label, line 2').default('Learned from Priya'),
  photo: image('Photo patch (optional)').default(''),
  font: font('Display font').default('gloock'),
  background: color('Room').default('#0D1B1E'),
  surface: color('Table').default('#1D403E'),
  textColor: color('Label text').default('#F1F3E4'),
  hand: color('Hand').default('#F1F3E4'),
  towel: color('Towel').default('#D4FF3A'),
  stripe: color('Towel stripes').default('#3FA7A0'),
  print: color('Towel print').default('#0D1B1E'),
  pop: color('Stitching').default('#FF5A36'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {  'the-night-team': {
    name: 'night team', message: 'Eleven thousand sheets, and not one pillowcase went missing.', from: 'Your colleagues on days', labelTop: 'Linen room, week 52', labelBottom: 'Folded by the night team', font: 'youngserif',
    background: '#3B1F14', surface: '#7A4630', textColor: '#F6E8D6', hand: '#FBEFDD', towel: '#F4E3CC', stripe: '#C8553D', print: '#3B1F14', pop: '#4F6D58',
  },
  customers: {
    thanks: 'Thank you', name: 'Hotel Ilse', message: 'One year, one robot arm, every towel in the building.', from: 'The Dab Hand team', labelTop: 'Customer since January 2026', labelBottom: 'Hotel Ilse, Antwerp', font: 'dmserif',
    background: '#231942', surface: '#4A3A86', textColor: '#F3EEFF', hand: '#EDE6FF', towel: '#F7B5CC', stripe: '#5E4AE3', print: '#231942', pop: '#2EC4B6',
  },
  volunteers: {
    name: 'Tomasz', message: 'You came in on a Sunday and taught a robot to pair socks.', from: 'The Tuesday repair crew', labelTop: 'No. 058, Pair the socks', labelBottom: 'Learned from Tomasz', font: 'shrikhand',
    background: '#2A0A10', surface: '#6A1B2A', textColor: '#FFE8E0', hand: '#FFE8E0', towel: '#F7B32B', stripe: '#E3173E', print: '#2A0A10', pop: '#E3173E',
  },
};

type P = z.infer<typeof schema>;

const C = 540;
const SIZE = 800; // the towel, flat
const HALF = SIZE / 2;
const FOLD1 = T.beats(1);
const FOLD2 = T.beats(3);
const OPEN = T.bars(2);
const AWAY = T.bars(4) + T.beats(1.5);
const S = 1.55;
/** Average letter width in em for the wide faces, so any font fits the towel. */
const WIDE: Record<string, number> = { unbounded: 0.82, syne: 0.74, sora: 0.65, archivo: 0.66, dela: 0.76, rubikmono: 0.9, bungee: 0.76, monoton: 0.85, climate: 1.1, nabla: 0.76, shrikhand: 0.7, pressstart: 1, silkscreen: 0.76, majormono: 0.68, mono: 0.62, spacemono: 0.63 };

const face3d: CSSProperties = { position: 'absolute', backfaceVisibility: 'hidden', overflow: 'hidden' };

/** Terry cloth: base, woven stripes at each end, hem stitching and soft folds of light that drift. */
function Cloth({ p, w, h, frame, dark = 0, children, stripes = true }: { p: P; w: number; h: number; frame: number; dark?: number; children?: ReactNode; stripes?: boolean }) {
  const base = shade(p.towel, -dark);
  const shift = Math.sin(frame / 46) * 26;
  return (
    <div style={{ position: 'absolute', width: w, height: h, background: base }}>
      <div style={{ position: 'absolute', inset: 0, backgroundImage: `radial-gradient(${hexA(shade(p.towel, -0.5), 0.2)} 1.2px, transparent 1.7px)`, backgroundSize: '9px 9px' }} />
      {stripes && [0, 1].map((e) => (
        <div key={e} style={{ position: 'absolute', left: 0, right: 0, [e ? 'bottom' : 'top']: 44, height: 44, borderTop: `12px solid ${shade(p.stripe, -dark)}`, borderBottom: `12px solid ${shade(p.stripe, -dark)}` }} />
      ))}
      <div style={{ position: 'absolute', inset: 12, border: `3px dashed ${hexA(p.pop, 0.9)}` }} />
      <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(94deg, transparent ${12 + shift / 9}%, ${hexA('#ffffff', 0.2)} ${20 + shift / 9}%, transparent ${31 + shift / 9}%, rgba(0,0,0,.09) ${47 - shift / 12}%, transparent ${58 - shift / 12}%, ${hexA('#ffffff', 0.16)} ${73 + shift / 10}%, transparent ${84 + shift / 10}%)` }} />
      {children}
    </div>
  );
}

/** The flat towel folding in half (top over bottom), t 0..1. */
function FoldTop({ p, t, frame, art }: { p: P; t: number; frame: number; art: ReactNode }) {
  const half = (top: boolean) => (
    <div style={{ position: 'absolute', top: top ? 0 : -HALF, width: SIZE, height: SIZE }}>
      <Cloth p={p} w={SIZE} h={SIZE} frame={frame}>{art}</Cloth>
    </div>
  );
  return (
    <div style={{ position: 'absolute', width: SIZE, height: SIZE, perspective: 2200 }}>
      <div style={{ position: 'absolute', top: HALF, width: SIZE, height: HALF, overflow: 'hidden' }}>
        {half(false)}
        <div style={{ position: 'absolute', inset: 0, background: '#000', opacity: 0.28 * Math.sin(t * Math.PI * 0.5) }} />
      </div>
      <div style={{ position: 'absolute', top: 0, width: SIZE, height: HALF, transformStyle: 'preserve-3d', transformOrigin: '50% 100%', transform: `rotateX(${-t * 180}deg)` }}>
        <div style={{ ...face3d, width: SIZE, height: HALF }}>{half(true)}</div>
        <div style={{ ...face3d, width: SIZE, height: HALF, transform: 'rotateX(180deg)' }}>
          <Cloth p={p} w={SIZE} h={HALF} frame={frame} dark={0.13 - t * 0.06} />
        </div>
      </div>
    </div>
  );
}

/** The half towel folding again (right over left), t 0..1. */
function FoldSide({ p, t, frame }: { p: P; t: number; frame: number }) {
  return (
    <div style={{ position: 'absolute', top: HALF, width: SIZE, height: HALF, perspective: 2200 }}>
      <div style={{ position: 'absolute', width: HALF, height: HALF, overflow: 'hidden' }}>
        <Cloth p={p} w={SIZE} h={HALF} frame={frame} dark={0.07} />
        <div style={{ position: 'absolute', inset: 0, background: '#000', opacity: 0.25 * t }} />
      </div>
      <div style={{ position: 'absolute', left: HALF, width: HALF, height: HALF, transformStyle: 'preserve-3d', transformOrigin: '0 50%', transform: `rotateY(${-t * 180}deg)` }}>
        <div style={{ ...face3d, width: HALF, height: HALF }}>
          <div style={{ position: 'absolute', left: -HALF }}><Cloth p={p} w={SIZE} h={HALF} frame={frame} dark={0.07} /></div>
        </div>
        <div style={{ ...face3d, width: HALF, height: HALF, transform: 'rotateY(180deg)' }}>
          <Cloth p={p} w={HALF} h={HALF} frame={frame} dark={0.02} />
        </div>
      </div>
    </div>
  );
}

export default function YouShowedItHow(p: P) {
  const frame = useCurrentFrame();
  const c: Ink = { hand: p.hand, joint: p.stripe, dark: p.background, accent: p.towel, accent2: p.stripe, pop: p.pop };

  // Fold progress: fold, fold, hold, shake open, hold, fold, fold, leave.
  const f1 = frame < OPEN + 40 ? prog(frame, FOLD1, 26, ease.inOut) * (1 - prog(frame, OPEN + 4, 18, ease.outSoft)) : prog(frame, AWAY, 20, ease.inOut);
  const f2 = frame < OPEN + 40 ? prog(frame, FOLD2, 24, ease.inOut) * (1 - prog(frame, OPEN - 8, 13, ease.in)) : prog(frame, AWAY + 22, 18, ease.inOut);
  const second = f1 >= 0.999;
  const printed = frame >= OPEN - 10;

  // Once folded, the bundle slides to the middle and settles.
  const bundle = frame < OPEN + 40 ? prog(frame, FOLD2 + 20, 24, ease.inOut) * (1 - prog(frame, OPEN - 8, 20, ease.inOut)) : prog(frame, AWAY + 30, 16, ease.inOut);
  const lift = prog(frame, AWAY + 46, 22, ease.in) * 1300;
  const shake = frame > OPEN && frame < OPEN + 60 ? Math.exp(-(frame - OPEN) / 16) * Math.sin((frame - OPEN) / 3.2) : 0;
  const open = prog(frame, OPEN, 30, ease.backOut) * (1 - prog(frame, AWAY - 6, 18, ease.inOut));
  const scale = mix(1, 1.12, open) + bundle * 0.12;
  const tx = bundle * (HALF / 2);
  const ty = -bundle * (HALF / 2 + 70) - lift - open * 6 + shake * 22;
  const cx = C + tx * scale, cy = C + 50 + ty;
  const at = (x: number, y: number): [number, number] => [cx + (x - HALF) * scale, cy + (y - HALF) * scale];

  // The hand holds whichever edge is moving.
  const a1 = f1 * Math.PI, a2 = f2 * Math.PI;
  const top = at(HALF, HALF - Math.cos(a1) * (HALF - 6));
  const side = at(HALF + Math.cos(a2) * (HALF - 10), HALF + HALF * 0.42);
  // Which edge: changes only while the hand is out of frame, or glides across at the end.
  const sideK = frame < OPEN - 10 ? (frame >= FOLD1 + 36 ? 1 : 0) : frame < AWAY ? 1 - prog(frame, OPEN - 8, 12, ease.inOut) : prog(frame, AWAY + 15, 11, ease.inOut);
  let hx = mix(top[0], side[0], sideK), hy = mix(top[1], side[1], sideK);
  const near = Math.max(Math.sin(a1), Math.sin(a2));
  // Between moves it lifts off, travels and comes back.
  const away = frame < OPEN
    ? Math.max(1 - prog(frame, 2, 22), keys(frame, [FOLD1 + 25, FOLD1 + 36, FOLD2 - 14, FOLD2 - 1], [0, 1, 1, 0], [ease.in, ease.linear, ease.out]), keys(frame, [FOLD2 + 24, FOLD2 + 42, OPEN - 26, OPEN - 10], [0, 1, 1, 0], [ease.in, ease.linear, ease.out]))
    : 0;
  if (bundle > 0) { const g = at(HALF / 2, HALF + 14); const k = clamp(bundle * 1.4); hx = mix(hx, g[0], k); hy = mix(hy, g[1], k); }
  hy -= away * 760;
  const hs = S * (1 + near * 0.16);

  const dark = p.print;
  const fit = (s: string, max: number) => Math.min(max, 660 / (Math.max(1, s.length) * (WIDE[p.font] ?? 0.57)));
  const thanksSize = fit(p.thanks, 132);
  const nameSize = fit(p.name, p.photo ? 176 : 206);
  const fc = displayFace(p.font);
  const art = printed ? (
    <div style={{ position: 'absolute', inset: 0, color: dark, padding: '122px 52px 0' }}>
      <div style={{ ...fc, fontSize: thanksSize, lineHeight: 1, letterSpacing: '-0.03em', whiteSpace: 'nowrap' }}>{p.thanks}</div>
      <div style={{ ...fc, fontSize: nameSize, lineHeight: 0.96, letterSpacing: '-0.035em', whiteSpace: 'nowrap' }}>{p.name}</div>
      <WordsIn text={p.message} frame={frame} start={OPEN + T.beats(2)} stagger={4} style={{ marginTop: p.photo ? 28 : 48, width: p.photo ? 400 : 680, fontFamily: FONTS.syne, fontWeight: 700, fontSize: p.photo ? 36 : 43, lineHeight: 1.2 }} />
      <div style={{ position: 'absolute', left: 52, bottom: 116, fontFamily: FONTS.spacemono, fontWeight: 700, fontSize: 31, opacity: prog(frame, OPEN + T.beats(5), 20), translate: `${(1 - prog(frame, OPEN + T.beats(5), 24)) * -30}px 0` }}>{p.from}</div>
      {p.photo && (
        <div style={{ position: 'absolute', right: 52, bottom: 128, width: 260, height: 290, padding: 12, background: p.hand, rotate: '3deg', outline: `4px dashed ${p.pop}`, outlineOffset: -9, scale: String(prog(frame, OPEN + T.beats(3), 20, ease.backOut)) }}>
          <Img src={p.photo} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </div>
      )}
      {/* woven tag on the hem */}
      <div style={{ position: 'absolute', right: -2, top: 150, width: 34, height: 92, background: p.pop, scale: `${prog(frame, OPEN + 24, 16, ease.backOut)} 1`, transformOrigin: '100% 50%' }} />
    </div>
  ) : null;

  const label = clamp(prog(frame, FOLD2 + T.beats(1) + 8, 20) - prog(frame, OPEN - 20, 12, ease.in));
  const flash = keys(frame, [OPEN + 2, OPEN + 8, OPEN + 30], [0, 0.4, 0]);

  return (
    <AbsoluteFill style={{ background: p.background, overflow: 'hidden', fontFamily: FONTS.syne }}>
      {/* table under one hard spotlight */}
      <AbsoluteFill style={{ background: `radial-gradient(circle 700px at ${C + Math.sin(frame / 60) * 14}px 560px, ${shade(p.surface, 0.14)} 0%, ${p.surface} 52%, ${p.background} 100%)` }} />
      <svg width={1080} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {Array.from({ length: 7 }, (_, i) => (
          <line key={i} x1={-20} x2={1100} y1={110 + i * 160} y2={110 + i * 160} stroke={p.background} strokeOpacity={0.28} strokeWidth={3} />
        ))}
      </svg>

      {/* soft shadow under the cloth */}
      <div style={{ position: 'absolute', left: cx - (second ? HALF : HALF) * scale + 16, top: cy + (f1 > 0.5 ? 0 : -HALF) * scale + 34 + lift * 1.02, width: mix(SIZE, HALF, second ? f2 : 0) * scale, height: (f1 > 0.5 ? HALF : SIZE) * scale, background: 'rgba(0,0,0,.5)', filter: 'blur(26px)', opacity: 1 - clamp(lift / 400) }} />

      <div style={{ position: 'absolute', left: cx - HALF, top: cy - HALF, width: SIZE, height: SIZE, scale: String(scale), rotate: `${shake * 1.6 + open * Math.sin(frame / 50) * 0.7}deg`, transformOrigin: '50% 50%' }}>
        {second ? <FoldSide p={p} t={f2} frame={frame} /> : <FoldTop p={p} t={f1} frame={frame} art={art} />}
      </div>

      {/* gallery label beside the finished fold */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 812, textAlign: 'center', color: p.textColor, opacity: label, translate: `0 ${(1 - label) * 26}px` }}>
        <div style={{ ...fc, fontSize: p.labelTop.length > 23 ? 64 : 76, lineHeight: 1.1, letterSpacing: '-0.02em' }}>{p.labelTop}</div>
        <div style={{ fontFamily: FONTS.spacemono, fontSize: 40, marginTop: 16 }}>{p.labelBottom}</div>
      </div>

      <svg width={1080} height={1080} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
        <g transform={`translate(${hx + 18} ${hy - HOLD_Y * hs + 30}) scale(${hs})`} opacity={0.3 * (1 - away)} style={{ filter: 'blur(9px)' }}>
          <Hand gap={16} c={{ ...c, hand: '#000000', joint: '#000000', dark: '#000000', pop: '#000000' }} arm={900} />
        </g>
        <g transform={`translate(${hx} ${hy - HOLD_Y * hs}) scale(${hs})`}>
          <Hand gap={mix(16, 110, clamp(away * 5))} c={c} arm={900} />
        </g>
      </svg>

      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 50%, ${hexA('#ffffff', flash)}, transparent 70%)`, mixBlendMode: 'screen' }} />
      <FilmOverlay grain={0.05} vignette={0.32} frame={frame} />
    </AbsoluteFill>
  );
}
