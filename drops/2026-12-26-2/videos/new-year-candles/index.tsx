import { AbsoluteFill, Img, useCurrentFrame } from 'remotion';
import { z } from 'zod';
import { color, font, image, num, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { FilmOverlay, WordsIn, clamp, displayFace, ease, hexA, keys, mix, prog, rand, tempo } from '@/kit';
import { Flame, Stub, blend } from './stub';
import { WaxDigit, WaxText } from './wax-text';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'New Year Candles',
  category: 'greeting',
  description: 'Story-format greeting: a little candle hops along four cold numerals and lights one on every beat, the vault fills with light and your message lands. Change the digits for a birthday or an anniversary.',
  tags: ['greeting', 'new year', 'birthday', 'anniversary', 'story', 'vertical', 'candles', 'game'],
};

const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1080, height: 1920, fps: FPS, durationInFrames: T.bars(5) };

export const schema = z.object({
  digits: text('Candles (1 to 4 characters)').default('2027'),
  greeting: textarea('Greeting (one line per row)').default('HAPPY\nNEW YEAR'),
  message: textarea().default('You played 41,208 beta runs. We read every bug report. See you in the vault on 21 January.'),
  from: text('Signed').default('Ines and Tomas, Two Moths'),
  photo: image('Photo (optional)').default(''),
  font: font('Greeting font').default('climate'),
  melt: num(0, 1, 0.05, 'How much the wax runs').default(0.85),
  background: color('Dark').default('#0D0D0F'),
  stone: color('Lit stone').default('#A8702F'),
  accent: color('Brass').default('#D9AE5F'),
  wax: color('Wax and text').default('#F3EDE2'),
  flame: color('Flame').default('#F0A33C'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  birthday: { digits: '30', greeting: 'HAPPY\nBIRTHDAY', message: 'Thirty years and still not burnt out. Cake is at four, in the kitchen.', from: 'Everyone at Two Moths', background: '#2A0A10', stone: '#C2314A', accent: '#F5C6AA', wax: '#FFE8E0', flame: '#F7B32B' },
  anniversary: { digits: '5', greeting: 'FIVE YEARS\nOF US', message: 'Five years, three games, one very old coffee machine. Thank you for playing.', from: 'Two Moths, since 2022', background: '#0E1A14', stone: '#5E8F4A', accent: '#E8C15A', wax: '#EAF2DC', flame: '#FFC34D', font: 'dela' },
  'deep-sea': { background: '#021B26', stone: '#1B7FA6', accent: '#F2C879', wax: '#E6FFFA', flame: '#2EF2C4' },
};

type P = z.infer<typeof schema>;

const W = 1080;
const H = 1920;
const SHELF = 828;
const OUT = T.bars(5) - 84; // flames start going out

/** Height of a capital in em, and how far its baseline sits below the middle of the line. */
const FACE: Record<string, { cap: number; adv: number; base?: number }> = { climate: { cap: 0.72, adv: 0.85 }, dela: { cap: 0.735, adv: 0.84, base: 0.925 }, archivo: { cap: 0.7, adv: 0.74 }, unbounded: { cap: 0.72, adv: 0.86 }, bungee: { cap: 0.72, adv: 0.76 }, anton: { cap: 0.86, adv: 0.48 }, bebas: { cap: 0.7, adv: 0.44 } };

/** Rough width of a line in em. Climate Crisis varies a lot per letter, so it is counted by shape. */
const widthOf = (s: string, key: string, adv: number) =>
  key === 'climate' ? [...s].reduce((w, ch) => w + (/[MW]/i.test(ch) ? 1.36 : /[I.,:!'’ ]/i.test(ch) ? 0.44 : 1.03), 0) : s.length * adv;

function Vault({ p, light }: { p: P; light: number }) {
  // `light` 0..1.4: how many arches the candles can reach, and how bright the wall gets.
  const tone = (i: number) => blend(p.stone, p.background, light < 0.01 ? 0.95 : Math.min(0.96, Math.max(1 - light * 1.35, ((i + 0.3) / (6.4 * light)) ** 0.62)));
  const r = (i: number) => 330 + i * 104 + i * i * 12;
  const spring = -330;
  return (
    <svg width={W} height={H} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
      <g transform={`translate(${W / 2} ${SHELF})`}>
        {Array.from({ length: 9 }, (_, k) => {
          const i = 8 - k;
          const R = r(i);
          const inner = i ? r(i - 1) : 0;
          const base = tone(i);
          const joint = blend(base, p.background, 0.42);
          const n = 13 + i * 2;
          return (
            <g key={i}>
              <path d={`M${-R},60 V${spring} A${R},${R} 0 0 1 ${R},${spring} V60 Z`} fill={base} />
              {i > 0 && (
                <g stroke={joint} strokeWidth={5} strokeLinecap="round">
                  {Array.from({ length: n + 1 }, (_, j) => {
                    const a = Math.PI + (j / n) * Math.PI;
                    return <line key={j} x1={Math.cos(a) * (inner + 9)} y1={spring + Math.sin(a) * (inner + 9)} x2={Math.cos(a) * (R - 7)} y2={spring + Math.sin(a) * (R - 7)} />;
                  })}
                  {[1, -1].map((s) => [0.3, 0.66].map((v, j) => <line key={`${s}${j}`} x1={s * (inner + 9)} y1={mix(spring, 60, v - rand(i * 3 + j) * 0.12)} x2={s * (R - 7)} y2={mix(spring, 60, v - rand(i * 3 + j) * 0.12)} />))}
                </g>
              )}
              {i > 0 && <path d={`M${-inner - 4},60 V${spring} A${inner + 4},${inner + 4} 0 0 1 ${inner + 4},${spring} V60`} fill="none" stroke={blend(base, p.flame, clamp(0.45 * light * (1 - i / 6)))} strokeWidth={5} />}
            </g>
          );
        })}
      </g>
    </svg>
  );
}

export default function NewYearCandles(p: P) {
  const frame = useCurrentFrame();
  const end = video.durationInFrames;
  const chars = [...p.digits.trim()].slice(0, 4);
  const n = Math.max(1, chars.length);
  // Candles light on successive beats and always finish on the downbeat of bar 2.
  const litAt = (i: number) => T.beats(4 - (n - 1 - i));
  const outAt = (i: number) => OUT + i * 7;
  const FULL = T.bars(1);

  const face = FACE[p.font] ?? { cap: 0.7, adv: 0.64 };
  const cell = Math.min(246, 984 / n) * (n < 3 ? 1.5 : 1);
  const size = Math.min(cell / (p.font === 'climate' ? 1.12 : face.adv * 1.04), 400);
  const base = face.base ?? 0.86; // baseline from the top of the line, in em
  const cap = size * face.cap;
  const digitX = (i: number) => W / 2 + (i - (n - 1) / 2) * cell;
  const topY = SHELF - cap;

  const on = (i: number) => clamp(prog(frame, litAt(i), 12, ease.backOut)) * (1 - prog(frame, outAt(i), 8, ease.in));
  const lit = chars.reduce((s, _, i) => s + on(i), 0) / n;
  const stubOut = prog(frame, outAt(n) + 4, 8, ease.in);
  const flare = keys(frame, [FULL - 1, FULL + 4, FULL + 40], [0, 1, 0], [ease.out, ease.outSoft]);
  const breathe = 1 + Math.sin(frame / 7) * 0.012 + Math.sin(frame / 17) * 0.02;
  const light = (0.13 * (1 - stubOut) + lit * 0.9) * breathe + flare * 0.35;

  // Stub's route: in from the left, one candle per beat, then down to the front.
  const hopTop = (i: number): [number, number, number] => [digitX(i), topY - 6, 0.36];
  // With fewer than four digits he uses the spare beats to hop along the shelf.
  const spare = 4 - n;
  const nearX = digitX(0) - cell / 2 - 70;
  const walk = Array.from({ length: spare }, (_, i) => ({ at: T.beats(i + 1), p: [mix(-110, nearX, (i + 1) / spare), SHELF - 4, 0.36] as [number, number, number] }));
  const stops: { at: number; p: [number, number, number] }[] = [{ at: 0, p: [-110, spare ? SHELF - 4 : topY - 60, 0.36] }, ...walk,...chars.map((_, i) => ({ at: litAt(i), p: hopTop(i) })), { at: FULL + 34, p: [858, 1786, 0.84] }];
  let k = 0;
  while (k < stops.length - 2 && frame >= stops[k + 1].at) k++;
  const a = stops[k];
  const b = stops[k + 1];
  const last = k === stops.length - 2;
  // He waits a moment where he lands, then jumps to arrive exactly on the next beat.
  const wait = last ? 7 : k ? 6 : 0;
  const u = clamp((frame - a.at - wait) / (b.at - a.at - wait));
  const landed = frame >= stops[stops.length - 1].at;
  const sx = mix(a.p[0], b.p[0], u);
  const sy = mix(a.p[1], b.p[1], last ? u * u : u) - Math.sin(Math.PI * u) * (last ? 210 : 128);
  const ss = mix(a.p[2], b.p[2], u);
  const since = landed ? frame - stops[stops.length - 1].at : u < 0.02 ? frame - a.at : 99;
  const squash = Math.exp(-since / 6) * Math.cos(since / 3) * 0.2;
  const bob = landed ? Math.abs(Math.sin(((frame - FULL - 34) / T.beat) * Math.PI)) * 9 * (1 - stubOut) : 0;

  const lines = p.greeting.split('\n').filter(Boolean).slice(0, 2);
  const longest = Math.max(1, ...lines.map((l) => widthOf(l, p.font, face.adv)));
  const gs = Math.min(930 / longest, 170);
  // The numerals hold the middle of the frame until the words need the room below.
  const camera = 330 * (1 - prog(frame, FULL + 2, 40, ease.inOut));
  const greetY = SHELF + 112;
  const msgY = greetY + gs * 1.02 * lines.length + 66;
  const run = p.melt * clamp(prog(frame, FULL + 30, T.bars(3), ease.outSoft)) * 1.05;
  const dim = prog(frame, OUT + 6, 34, ease.inOut);
  const textTone = blend(p.wax, p.background, dim * 0.98);

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, color: p.wax, overflow: 'hidden' }}>
      <AbsoluteFill style={{ translate: `0 ${camera}px`, scale: String(mix(1.03, 1, prog(frame, 0, FULL, ease.inOutSoft)) + flare * 0.01) }}>
        <Vault p={p} light={light} />
        {/* Everything below the shelf stays in the dark, for the words */}
        <div style={{ position: 'absolute', left: 0, right: 0, top: SHELF + 20, bottom: 0, background: `linear-gradient(180deg, ${blend(p.background, p.stone, 0.26 * lit)} 0%, ${p.background} 26%)` }} />
        <div style={{ position: 'absolute', left: W / 2 - 800, top: topY - 640, width: 1600, height: 1200, background: `radial-gradient(ellipse, ${hexA(p.flame, 0.5)} 0%, ${hexA(p.flame, 0.14)} 38%, transparent 68%)`, opacity: clamp(lit * 0.75 + flare * 0.6), mixBlendMode: 'screen' }} />

        {/* Photo in a brass ring, above the flames */}
        {p.photo && (
          <div style={{ position: 'absolute', left: W / 2 - 150, top: 96, width: 300, height: 300, borderRadius: '50%', padding: 12, background: `linear-gradient(200deg, ${blend(p.accent, p.background, 0.5)}, ${p.accent} 60%, ${p.wax})`, boxShadow: `0 24px 50px ${hexA(p.background, 0.7)}`, opacity: clamp(lit * 1.2), scale: String(mix(0.86, 1, prog(frame, FULL, 26, ease.backOut))) }}>
            <Img src={p.photo} style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover', display: 'block' }} />
          </div>
        )}

        {/* Brass shelf */}
        <div style={{ position: 'absolute', left: 0, right: 0, top: SHELF, height: 26, background: `linear-gradient(90deg, ${blend(p.accent, p.background, 0.88 - lit * 0.1)}, ${blend(p.background, p.accent, 0.12 + lit * 0.88)} 50%, ${blend(p.accent, p.background, 0.88 - lit * 0.1)})` }} />

        {/* Numerals */}
        {chars.map((ch, i) => {
          const v = on(i);
          const cold = blend(p.background, blend(p.wax, p.background, 0.4), 0.22 + light * 0.3);
          const tone = blend(cold, blend(p.wax, p.flame, 0.1), v);
          return (
            <div key={i} style={{ position: 'absolute', left: digitX(i) - cell, width: cell * 2, top: SHELF - size * base, display: 'flex', justifyContent: 'center', ...displayFace(p.font), fontSize: size, lineHeight: 1 }}>
              <div style={{ position: 'relative' }}>
                <WaxDigit text={ch} size={size} color={tone} amount={run * 0.9} seed={i + 3} baseline={base} />
                {/* Light sinks into the wax from the top */}
                <span aria-hidden style={{ position: 'absolute', left: 0, top: 0, color: 'transparent', backgroundImage: `linear-gradient(180deg, ${hexA(p.flame, 0.75)} ${(base - face.cap) * 100}%, transparent ${(base - face.cap * 0.45) * 100}%)`, WebkitBackgroundClip: 'text', backgroundClip: 'text', opacity: v }}>
                  {ch}
                </span>
              </div>
            </div>
          );
        })}

        <svg width={W} height={H} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
          {chars.map((_, i) => {
            const v = on(i);
            const age = frame - litAt(i);
            const gone = frame - outAt(i);
            const fs = Math.min(0.86, size / 330);
            return (
              <g key={i} transform={`translate(${digitX(i)} ${topY})`}>
                <path d="M0,6 C2,-8 -2,-16 1,-26" stroke={blend(p.background, p.stone, 0.25)} strokeWidth={8} strokeLinecap="round" fill="none" />
                <g transform={`translate(0 -14) scale(${fs * v * (1 + flare * 0.35)})`}>
                  <Flame c={p} frame={frame} seed={i} />
                </g>
                {/* Sparks as it takes */}
                {age > 0 && age < 34 &&
                  Array.from({ length: 12 }, (_, j) => {
                    const t = ease.out(age / 34);
                    const an = -Math.PI * (0.05 + rand(i * 13 + j) * 0.9);
                    const d = 60 + rand(i * 7 + j * 3) * 130;
                    return <circle key={j} cx={Math.cos(an) * d * t} cy={-60 + Math.sin(an) * d * t + t * t * 60} r={(1 - t) * 6 + 0.5} fill={j % 2 ? p.flame : p.wax} />;
                  })}
                {/* Smoke when it goes */}
                {gone > 3 &&
                  Array.from({ length: 8 }, (_, j) => {
                    const t = prog(frame, outAt(i) + 3 + j * 4, 52, ease.outSoft);
                    return <circle key={j} cx={Math.sin(t * 5 + j * 0.7 + i) * 20} cy={-26 - t * (130 + j * 16)} r={4 + t * 17} fill={p.wax} opacity={t > 0 ? (1 - t) * 0.2 : 0} />;
                  })}
              </g>
            );
          })}
          {/* Embers rising while the candles burn */}
          {Array.from({ length: 34 }, (_, i) => {
            const t = (frame / (150 + rand(i) * 130) + rand(i * 3.7)) % 1;
            return <circle key={i} cx={140 + rand(i * 5.3) * 800 + Math.sin(t * 7 + i) * 26} cy={topY - 60 - t * 640} r={1.6 + rand(i * 2.9) * 3.6} fill={i % 3 ? p.flame : p.wax} opacity={Math.sin(t * Math.PI) * 0.9 * lit} />;
          })}
        </svg>

        {/* Greeting */}
        <div style={{ position: 'absolute', left: 80, top: greetY, ...displayFace(p.font), fontSize: gs, lineHeight: 1.02, letterSpacing: '-0.015em' }}>
          {lines.map((l, i) => {
            const t = prog(frame, FULL + 4 + i * 8, 26, ease.out);
            return (
              <div key={i} style={{ clipPath: t < 1 ? 'inset(0 -40px 0 -40px)' : undefined }}>
                <div style={{ translate: `0 ${(1 - t) * gs * 1.05}px` }}>
                  <WaxText text={l} size={gs} lineHeight={1.02} color={textTone} amount={i === lines.length - 1 ? run : 0} seed={9} />
                </div>
              </div>
            );
          })}
        </div>
        <WordsIn text={p.message} frame={frame} start={FULL + T.beats(2)} stagger={3} style={{ position: 'absolute', left: 84, width: 880, top: msgY, fontFamily: FONTS.familjen, fontWeight: 500, fontSize: 56, lineHeight: 1.3, color: textTone }} />
        <div style={{ position: 'absolute', left: 84, width: 640, top: 1716, fontFamily: FONTS.spacemono, fontSize: 40, lineHeight: 1.35, color: blend(p.accent, p.background, dim * 0.98), opacity: prog(frame, FULL + T.beats(6), 26), translate: `0 ${mix(18, 0, prog(frame, FULL + T.beats(6), 30))}px` }}>{p.from}</div>

        {/* Stub */}
        <svg width={W} height={H} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
          <defs>
            <radialGradient id="ny-pool">
              <stop offset="0" stopColor={p.flame} stopOpacity={0.5} />
              <stop offset="0.45" stopColor={p.flame} stopOpacity={0.13} />
              <stop offset="1" stopColor={p.flame} stopOpacity={0} />
            </radialGradient>
          </defs>
          <circle cx={sx} cy={sy - 250 * ss} r={430 * ss + 60} fill="url(#ny-pool)" opacity={(1 - stubOut) * breathe} style={{ mixBlendMode: 'screen' }} />
          <g transform={`translate(${sx} ${sy - bob}) rotate(${last || k === 0 ? 0 : Math.sin(u * Math.PI * 2) * 9}) scale(${ss * (1 + squash)} ${ss * (1 - squash)})`}>
            <Stub c={p} frame={frame} lit={1 - stubOut} blink={(frame % 150 > 142 && landed) || stubOut > 0.5} cheer={Math.sin(Math.PI * u) * (landed ? 0 : 1) + (landed ? 0.35 + 0.35 * Math.sin(frame / 9.55) : 0)} />
          </g>
        </svg>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% ${topY - 40 + camera}px, ${hexA('#FFF4DC', flare * 0.55)} 0%, ${hexA(p.flame, flare * 0.3)} 26%, transparent 58%)`, mixBlendMode: 'screen' }} />
      <FilmOverlay grain={0.05} vignette={0.35} frame={frame} />
      <AbsoluteFill style={{ backgroundColor: p.background, opacity: prog(frame, end - 16, 16, ease.linear) }} />
    </AbsoluteFill>
  );
}
