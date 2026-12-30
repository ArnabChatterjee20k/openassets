// A milestone counted like a runway show: four plates on four beats, a pause in the dark,
// then the thousandth opens its wings and a pleated fan opens with them.
import { AbsoluteFill, Img, useCurrentFrame } from 'remotion';
import { z } from 'zod';
import { color, font, image, select, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Dust, FilmOverlay, WordsIn, clamp, displayFace, ease, hexA, keys, mix, prog, rand, shade, tempo } from '@/kit';
import { Moth, MothShadow, SPECIES, type SpeciesKey } from './moth';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Thousandth Species',
  category: 'milestone',
  description: 'Vertical milestone film: count up the last four on the beat, hold in the dark, then a giant moth opens its wings on your number, with who made it happen and a thank-you.',
  tags: ['milestone', 'count', 'record', 'moth', 'nature', 'thank you', 'fashion', 'vertical'],
};

const T = tempo(60, 120);
export const video: VideoConfig = { width: 1080, height: 1920, fps: 60, durationInFrames: T.beats(22) };

const moths = ['merveille', 'brass', 'peach', 'tiger', 'emperor'] as const;
export const schema = z.object({
  n1: text('Count 1').default('996'),
  name1: text('Count 1, name').default('Emperor'),
  n2: text('Count 2').default('997'),
  name2: text('Count 2, name').default('Garden Tiger'),
  n3: text('Count 3').default('998'),
  name3: text('Count 3, name').default('Burnished Brass'),
  n4: text('Count 4').default('999'),
  name4: text('Count 4, name').default('Peach Blossom'),
  pause: text('Pause').default('And then'),
  number: text('Milestone').default('1,000'),
  title: text('What it was').default('Merveille du Jour'),
  who: text('Who').default('Found by Ines Okafor'),
  where: text('Where and when').default('Hollin Wood, 2 October 2027'),
  photo: image('Finder’s photo (optional)').default(''),
  thanks: textarea('Thank-you').default('Thank you\nto all 3,214\nof you.'),
  sign: text('Sign-off').default('Lappet'),
  star: select([...moths], 'Star moth').default('merveille'),
  font: font('Display font').default('bodoni'),
  background: color('Background').default('#0C1712'),
  pleat: color('Fan').default('#1F4A33'),
  paper: color('Plates').default('#EDE7CB'),
  textColor: color('Text').default('#EEF2DE'),
  accent: color('Accent plate').default('#B9E35A'),
  pop: color('Sparks').default('#FF9F43'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'tiger-dusk': {
    n1: '46', name1: 'Emperor', n2: '47', name2: 'Peach Blossom', n3: '48', name3: 'Merveille', n4: '49', name4: 'Burnished Brass', pause: 'Tonight', number: '50',
    title: 'Fiftieth moth night', who: 'Led by Tomas Varga', where: 'Saltmarsh Hide, 21 August 2027', thanks: 'Same marsh, same lamp, next year.',
    star: 'tiger', background: '#2B1B2E', pleat: '#7A2E3E', paper: '#FFDDBB', textColor: '#FFE9D6', accent: '#FFB07A', pop: '#FF6B5A',
  },
  'gold-members': {
    n1: '9,996', name1: 'Priya joined', n2: '9,997', name2: 'Jonas joined', n3: '9,998', name3: 'Mei joined', n4: '9,999', name4: 'Leila joined', pause: 'Then you', number: '10,000',
    title: 'Ten thousand members', who: 'Welcome, Aroha Reid', where: 'Joined on 12 August 2027', thanks: 'The next round is on the lamp.',
    star: 'brass', background: '#120F0B', pleat: '#4A3418', paper: '#E3D2A6', textColor: '#F3EDE2', accent: '#D8B25C', pop: '#FFB84D',
  },
  'emperor-frost': {
    n1: '96', name1: 'Garden Tiger', n2: '97', name2: 'Peach Blossom', n3: '98', name3: 'Merveille', n4: '99', name4: 'Burnished Brass', pause: 'At last', number: '100',
    title: 'Emperor', who: 'Found by Callum Baird', where: 'Cold Fell, 16 April 2027', thanks: 'A hundred\nspecies before\nbreakfast.',
    star: 'emperor', background: '#142029', pleat: '#36566B', paper: '#DDE6EA', textColor: '#E9EEF1', accent: '#F2B27A', pop: '#FFC98A',
  },
};
type P = z.infer<typeof schema>;

const { width: W, height: H } = video;
const PAUSE = T.bars(1);
const HIT = T.bars(2);
const NAME = T.beats(12);
const THANKS = T.beats(16) - 4;
const CLOSE = T.beats(20);
const X = 84;

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 140;
};

/** Break a line in two where the halves come out most even, so no word is left alone. */
const balance = (s: string) => {
  const w = s.split(' ');
  if (w.length < 2 || s.length < 9) return [s];
  const cuts = w.slice(1).map((_, i) => [w.slice(0, i + 1).join(' '), w.slice(i + 1).join(' ')]);
  return cuts.sort((a, b) => Math.max(a[0].length, a[1].length) - Math.max(b[0].length, b[1].length))[0];
};

/** A pleated fan centred on the moth. `open` runs 0..1 from a closed fan to a full circle. */
function Fan({ cx, cy, open, c, turn }: { cx: number; cy: number; open: number; c: string; turn: number }) {
  const n = 44;
  const R = 2100;
  const step = ((Math.PI * 2) / n) * open;
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const a = -Math.PI / 2 + (i - n / 2) * step + turn;
        const fold = (k: number) => `${(cx + Math.cos(a + step * k) * R).toFixed(1)} ${(cy + Math.sin(a + step * k) * R).toFixed(1)}`;
        return (
          <g key={i}>
            <path d={`M${cx} ${cy}L${fold(0)}L${fold(0.54)}Z`} fill={shade(c, 0.13)} />
            <path d={`M${cx} ${cy}L${fold(0.54)}L${fold(1.02)}Z`} fill={shade(c, -0.3)} />
            <path d={`M${cx} ${cy}L${fold(0.54)}`} stroke={shade(c, 0.42)} strokeWidth={3} opacity={0.7} />
          </g>
        );
      })}
    </g>
  );
}

function Plate({ p, f, i }: { p: P; f: number; i: number }) {
  const local = f - i * T.beat;
  const cast = moths.filter((m) => m !== p.star) as SpeciesKey[];
  const order: SpeciesKey[] = [cast[3], cast[2], cast[0], cast[1]];
  const bg = [p.paper, shade(p.background, 0.1), p.accent, p.pleat][i];
  const ink = isDark(bg) ? p.textColor : shade(p.background, -0.2);
  const n = [p.n1, p.n2, p.n3, p.n4][i];
  const name = [p.name1, p.name2, p.name3, p.name4][i];
  const t = prog(local, -2, 20, ease.out);
  const open = mix(0.12, 1, prog(local, 0, 18, ease.backOut)) - 0.05 * Math.sin(local / 5);
  const size = Math.min(560, 940 / (n.length * 0.5));
  const y = 940;
  return (
    <AbsoluteFill style={{ background: bg, overflow: 'hidden' }}>
      <AbsoluteFill style={{ background: `radial-gradient(circle 900px at 50% 48%, ${hexA(shade(bg, 0.35), 0.55)} 0%, ${hexA(bg, 0)} 60%, ${hexA(shade(bg, -0.6), 0.35)} 100%)` }} />
      <div style={{ position: 'absolute', left: X - 12, top: 130, ...displayFace(p.font, { italic: false, weight: 400 }), fontSize: size, lineHeight: 0.86, letterSpacing: '-0.045em', color: ink, whiteSpace: 'nowrap', translate: `0 ${(1 - t) * 60}px` }}>{n}</div>
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
        <defs><filter id={`ts-s${i}`} x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="22" /></filter></defs>
        <g filter={`url(#ts-s${i})`}><MothShadow x={W / 2 + 26} y={y + 66} size={960} open={open} rotate={[-7, 6, -5, 8][i]} color={shade(p.background, -0.5)} opacity={0.42} /></g>
        <Moth species={order[i]} x={W / 2} y={y} size={mix(840, 980, t) + local * 0.8} open={open} rotate={[-7, 6, -5, 8][i]} sway={Math.sin(local / 5) * 14} />
      </svg>
      <div style={{ position: 'absolute', left: X, right: X, bottom: 190, ...displayFace(p.font, { italic: true, weight: 400 }), fontSize: Math.min(150, 1900 / Math.max(1, name.length)), lineHeight: 1, letterSpacing: '-0.025em', color: ink, whiteSpace: 'nowrap', translate: `${(1 - t) * 90}px 0` }}>{name}</div>
    </AbsoluteFill>
  );
}

export default function ThousandthSpecies(p: P) {
  const f = useCurrentFrame();
  if (f < PAUSE)
    return (
      <AbsoluteFill>
        <Plate p={p} f={f} i={Math.min(3, Math.floor(f / T.beat))} />
        <FilmOverlay frame={f} grain={0.07} vignette={0.25} />
      </AbsoluteFill>
    );

  // The wings: shut, two twitches on the beat, then open with overshoot; shut again to end.
  const twitch = (at: number) => 0.07 * Math.max(0, Math.sin(clamp((f - at) / 14) * Math.PI));
  const spread = f < HIT ? 0.045 + twitch(T.beats(6)) + twitch(T.beats(7)) : mix(0.045, 1, prog(f, HIT, 34, ease.backOut));
  const shut = prog(f, CLOSE, 30, ease.in);
  const breathe = f > HIT + 34 ? -0.045 * (1 - Math.cos((f - HIT - 34) / 24)) : 0;
  const open = mix(spread + breathe, 0.04, shut);
  const fan = prog(f, HIT, 50, ease.out) * (1 - prog(f, CLOSE + 2, 32, ease.in));

  const up = prog(f, NAME - 14, 44, ease.inOutSoft);
  const thank = prog(f, THANKS - 10, 44, ease.inOutSoft);
  const size = mix(mix(mix(860, 1010, prog(f, PAUSE, 120, ease.inSoft)), 1240, prog(f, HIT, 36, ease.out)), 940, up);
  const my = mix(mix(mix(900, 700, prog(f, HIT, 36, ease.out)), 520, up), 610, thank) + Math.sin(f / 30) * 6;
  const shake = f >= HIT && f < HIT + 22 ? Math.sin((f - HIT) * 1.7) * 15 * (1 - (f - HIT) / 22) : 0;
  const flash = keys(f, [HIT - 1, HIT + 2, HIT + 24], [0, 0.75, 0], ease.outSoft);

  const base = Math.min(480, 930 / (p.number.length * (p.number.length > 5 ? 0.5 : 0.462)));
  const land = prog(f, HIT, 26, ease.out);
  const numScale = mix(1.35, 1, land) * mix(1, 0.44, up);
  const numY = mix(1190, 900, up);
  const nameOut = prog(f, THANKS - 14, 18, ease.in);
  const end = prog(f, CLOSE + 24, 32, ease.inOut);
  const title = balance(p.title);
  const titleSize = Math.min(190, 900 / (Math.max(...title.map((l) => l.length)) * 0.46));
  const row = (n: number) => prog(f, NAME + n, 28, ease.out);
  const lamp = f < HIT ? prog(f, PAUSE, 26, ease.out) : 1 - land;

  return (
    <AbsoluteFill style={{ background: p.background, overflow: 'hidden' }}>
      <AbsoluteFill style={{ translate: `${shake}px ${shake * 0.6}px`, scale: String(mix(1, 1.035, prog(f, HIT, 420, ease.linear))) }}>
        {/* Bar 2: one light from above, waiting. */}
        <AbsoluteFill style={{ opacity: lamp, background: `radial-gradient(ellipse 430px 720px at 50% 45%, ${hexA(shade(p.pleat, 0.35), 0.75)} 0%, ${hexA(p.pleat, 0.3)} 50%, ${hexA(p.background, 0)} 100%)` }} />
        <svg width={W} height={H} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
          <defs>
            <filter id="ts-blur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="26" /></filter>
            <radialGradient id="ts-lit" gradientUnits="userSpaceOnUse" cx={W / 2} cy={my} r={1450}>
              <stop offset="0" stopColor={shade(p.pleat, 0.65)} stopOpacity="0.5" />
              <stop offset="0.3" stopColor={shade(p.pleat, 0.4)} stopOpacity="0.12" />
              <stop offset="0.62" stopColor={p.background} stopOpacity="0.5" />
              <stop offset="1" stopColor={p.background} stopOpacity="0.86" />
            </radialGradient>
          </defs>
          {fan > 0.002 && f >= HIT && (
            <>
              <Fan cx={W / 2} cy={my + 60} open={fan} c={p.pleat} turn={(f - HIT) * 0.00035} />
              <rect width={W} height={H} x={0} y={0} fill="url(#ts-lit)" opacity={clamp(fan * 1.6)} />
            </>
          )}
          <g filter="url(#ts-blur)"><MothShadow x={W / 2 + 20} y={my + size * 0.06} size={size * 1.02} open={open} color={shade(p.background, -0.6)} opacity={0.6} /></g>
          {/* Wing scales thrown off by the opening: they burst, hang, then drift down. */}
          {f >= HIT && f < HIT + 170 &&
            Array.from({ length: 90 }, (_, i) => {
              const a = rand(i * 2.3) * Math.PI * 2;
              const t = f - HIT;
              const go = (1 - Math.exp(-t / 22)) * (260 + rand(i * 5.1) * 760);
              const c = [SPECIES[p.star].pale, p.accent, p.pop][i % 7 === 0 ? 2 : i % 2];
              const s = 5 + rand(i * 7.7) * 10;
              return <ellipse key={i} transform={`translate(${W / 2 + Math.cos(a) * go} ${my + Math.sin(a) * go * 0.9 + t * t * 0.012 + t * 0.5}) rotate(${i * 40 + t * (2 + rand(i) * 4)})`} rx={s} ry={s * 0.42} fill={c} opacity={clamp((170 - t) / 60) * 0.95} />;
            })}
          <Moth species={p.star} x={W / 2} y={my} size={size} open={open} sway={Math.sin(f / 11) * 14} rotate={Math.sin(f / 38) * 1.4} lit={f < HIT ? 0.3 : 1} opacity={1 - end} />
        </svg>

        <div style={{ position: 'absolute', left: X, right: X, top: 290, textAlign: 'center' }}>
          <div style={{ ...displayFace(p.font, { italic: true, weight: 400 }), fontSize: 168, lineHeight: 1, letterSpacing: '-0.025em', color: p.textColor, whiteSpace: 'nowrap', opacity: prog(f, PAUSE + 12, 30, ease.out) * (1 - prog(f, HIT - 16, 14, ease.in)), filter: `blur(${(1 - prog(f, PAUSE + 12, 30)) * 14}px)` }}>{p.pause}</div>
        </div>

        {f >= HIT && (
          <div style={{ position: 'absolute', left: X - 14, top: numY, transformOrigin: '0 0', scale: String(numScale), ...displayFace(p.font, { italic: false, weight: 400 }), fontSize: base, lineHeight: 0.86, letterSpacing: '-0.03em', color: p.textColor, whiteSpace: 'nowrap', opacity: clamp(land * 3) * (1 - nameOut), textShadow: `0 14px 50px ${hexA(shade(p.background, -0.5), 0.7)}` }}>{p.number}</div>
        )}

        {f >= NAME - 4 && f < THANKS + 8 && (
          <div style={{ position: 'absolute', left: X, right: X, top: 1120, color: p.textColor, opacity: 1 - nameOut, translate: `0 ${nameOut * -50}px` }}>
            {title.map((l, i) => (
              <WordsIn key={i} text={l} frame={f} start={NAME + i * 7} stagger={5} rise={60} dur={30} style={{ ...displayFace(p.font, { italic: true, weight: 400 }), flexWrap: 'nowrap', whiteSpace: 'nowrap', fontSize: titleSize, lineHeight: 0.98, letterSpacing: '-0.03em', columnGap: '0.2em' }} />
            ))}
            <div style={{ display: 'flex', alignItems: 'center', gap: 38, marginTop: 52 }}>
              {p.photo && (
                <div style={{ flexShrink: 0, width: 196, height: 236, borderRadius: '50%', overflow: 'hidden', border: `7px solid ${p.accent}`, scale: String(row(12)), rotate: `${(1 - row(12)) * -30 + Math.sin(f / 26) * 2}deg` }}>
                  <Img src={p.photo} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
              )}
              <div style={{ fontFamily: FONTS.familjen, lineHeight: 1.3 }}>
                <div style={{ fontSize: 58, fontWeight: 600, color: p.accent, opacity: row(14), translate: `0 ${(1 - row(14)) * 34}px` }}>{p.who}</div>
                <div style={{ fontSize: p.photo ? 46 : 52, opacity: row(20) * 0.92, translate: `0 ${(1 - row(20)) * 34}px` }}>{p.where}</div>
              </div>
            </div>
          </div>
        )}

        {f >= THANKS && (
          <div style={{ position: 'absolute', left: X, right: X, top: 1190, color: p.textColor, opacity: 1 - end, translate: `0 ${end * 40}px` }}>
            {p.thanks.split('\n').map((l, i) => <WordsIn key={i} text={l} frame={f} start={THANKS + 6 + i * 8} stagger={4} rise={60} dur={28} style={{ ...displayFace(p.font, { italic: false, weight: 400 }), fontSize: p.thanks.length > 44 ? 104 : p.thanks.length > 33 ? 120 : 158, lineHeight: 1, letterSpacing: '-0.03em', columnGap: '0.22em' }} />)}
            <div style={{ marginTop: 56, fontFamily: FONTS.italiana, fontSize: 70, letterSpacing: '0.04em', color: p.accent, opacity: prog(f, THANKS + 34, 30) }}>{p.sign}</div>
          </div>
        )}
        <Dust frame={f} width={W} height={H} count={44} color="#FFF1C4" speed={1.5} opacity={0.5} maxSize={5} seed={9} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 38%, #FFF6D8 0%, ${hexA(p.accent, 0.7)} 45%, ${hexA(p.accent, 0)} 100%)`, opacity: flash, mixBlendMode: 'screen' }} />
      <AbsoluteFill style={{ background: shade(p.background, -0.4), opacity: end * 0.9 }} />
      <FilmOverlay frame={f} grain={0.07} vignette={0.45} />
    </AbsoluteFill>
  );
}
