// Series intro told with two light switches. A torch finds the title in the dark, the
// lamp clicks on, the cast flies in, and when the lamp goes off their eyes stay lit.
import { memo } from 'react';
import { AbsoluteFill, Img, useCurrentFrame } from 'remotion';
import { z } from 'zod';
import { color, font, image, select, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Dust, FilmOverlay, bezierPoint, clamp, displayFace, ease, hexA, keys, mix, prog, rand, shade, tempo } from '@/kit';
import { EyeShine, Moth, MothShadow, type MothPose, type SpeciesKey } from './moth';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'After Dark Intro',
  category: 'intro',
  description: 'Eight-second series opener: a torch searches a dark wood for your title, a lamp clicks on, moths settle round the letters, and their eyes glow when it goes out.',
  tags: ['intro', 'series', 'moth', 'night', 'torch', 'nature', 'fashion', 'episode'],
};

const T = tempo(60, 120);
export const video: VideoConfig = { width: 1920, height: 1080, fps: 60, durationInFrames: T.bars(4) };

export const schema = z.object({
  line1: text('Title, line 1').default('After'),
  line2: text('Title, italic line').default('Dark'),
  episode: text('Episode number').default('Episode 12'),
  name: text('Episode name').default('The Peach Blossom'),
  photo: image('Episode photo (optional)').default(''),
  star: select(['merveille', 'brass', 'peach', 'tiger', 'emperor'], 'Lead moth').default('peach'),
  font: font('Title font').default('bodoni'),
  night: color('Wood at night').default('#0C1712'),
  cloth: color('Cloth').default('#EDE7CB'),
  ink: color('Title').default('#16241B'),
  lamp: color('Lamp').default('#FF9F43'),
  eyes: color('Eyes in the dark').default('#B9E35A'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'tiger-dusk': { line1: 'Marsh', line2: 'Hours', episode: 'Episode 3', name: 'Garden Tigers', star: 'tiger', night: '#2B1B2E', cloth: '#FFDDBB', ink: '#40182B', lamp: '#FF6B5A', eyes: '#FFB07A' },
  'brass-and-ink': { line1: 'Late', line2: 'Edition', episode: 'Episode 7', name: 'Burnished Brass', star: 'brass', night: '#0F0E0C', cloth: '#DCCB9F', ink: '#1C1610', lamp: '#FFB84D', eyes: '#FFD98A' },
  'emperor-frost': { line1: 'Cold', line2: 'Light', episode: 'Season 2', name: 'Emperors in April', star: 'emperor', night: '#17242E', cloth: '#DDE6EA', ink: '#1B2C3A', lamp: '#FFC98A', eyes: '#A9D8F0' },
};
type P = z.infer<typeof schema>;

const { width: W, height: H } = video;
const ON = T.bars(1);
const CARD = T.bars(2);
const OFF = T.beats(13);
const LAMP = { x: 1196, y: 232 };
const HEM = 968;

/** The wood and the sheet pegged across it. Never changes, so it renders once. */
const Set = memo(function Set({ night, cloth }: { night: string; cloth: string }) {
  const x0 = 96;
  const x1 = W - 96;
  const folds = 17;
  const span = x1 - x0;
  const sag = (u: number) => 40 + Math.sin(u * Math.PI) * 20;
  const hem = Array.from({ length: folds }, (_, i) => {
    const a = x1 - (span * (i + 0.5)) / folds;
    const b = x1 - (span * (i + 1)) / folds;
    return `Q${a} ${HEM + (i % 2 ? -10 : 15)} ${b} ${HEM + rand(i * 3.7) * 6}`;
  }).join(' ');
  return (
    <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
      <defs>
        <linearGradient id="ad-fold">
          <stop offset="0" stopColor={shade(cloth, -0.4)} stopOpacity="0.7" />
          <stop offset="0.3" stopColor={shade(cloth, 0.35)} stopOpacity="0.6" />
          <stop offset="0.65" stopColor={cloth} stopOpacity="0" />
          <stop offset="1" stopColor={shade(cloth, -0.4)} stopOpacity="0.55" />
        </linearGradient>
        <radialGradient id="ad-fall" gradientUnits="userSpaceOnUse" cx={LAMP.x} cy={LAMP.y + 120} r={1250}>
          <stop offset="0" stopColor={night} stopOpacity="0" />
          <stop offset="0.42" stopColor={night} stopOpacity="0.06" />
          <stop offset="1" stopColor={night} stopOpacity="0.72" />
        </radialGradient>
        <clipPath id="ad-sheet"><path d={`M${x0} ${sag(0)}Q${W / 2} ${sag(0.5) + 20} ${x1} ${sag(1)}C${x1 - 14} 380 ${x1 + 16} 700 ${x1} ${HEM} ${hem}C${x0 - 14} 700 ${x0 + 16} 380 ${x0} ${sag(0)}Z`} /></clipPath>
        <filter id="ad-soft" x="-10%" width="120%"><feGaussianBlur stdDeviation="13" /></filter>
      </defs>
      <rect width={W} height={H} fill={night} />
      {[[-30, 190], [1790, 170]].map(([x, w]) => (
        <g key={x}>
          <path d={`M${x} -10C${x + 14} 400 ${x - 10} 800 ${x - 40} ${H + 10}H${x + w + 50}C${x + w + 4} 820 ${x + w - 16} 400 ${x + w} -10Z`} fill={shade(night, 0.13)} />
          {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${x + 20 + rand(i + w) * (w - 40)} ${60 + i * 110}q${-10 + rand(i) * 20} 60 0 ${90 + rand(i * 2) * 50}`} stroke={shade(night, -0.25)} strokeWidth={5} strokeLinecap="round" fill="none" />)}
        </g>
      ))}
      <path d={`M-60 ${H - 150}Q${W / 2} ${H - 190} ${W + 60} ${H - 140}V${H + 60}H-60Z`} fill={shade(night, 0.07)} />
      {Array.from({ length: 150 }, (_, i) => {
        const x = rand(i * 1.9) * W;
        const y = H - 60 + rand(i * 4.1) * 66;
        return <path key={i} d={`M${x} ${y}q${(rand(i) - 0.5) * 14} -20 ${(rand(i * 7) - 0.5) * 34} ${-26 - rand(i * 3) * 26}`} stroke={shade(night, 0.1 + rand(i * 5) * 0.14)} strokeWidth={3.5} strokeLinecap="round" fill="none" />;
      })}
      <g clipPath="url(#ad-sheet)">
        <rect width={W} height={H} fill={cloth} />
        <g filter="url(#ad-soft)">
          {Array.from({ length: folds }, (_, i) => {
            const x = x0 + (span * i) / folds + (rand(i * 2.1) - 0.5) * 30;
            const w = (span / folds) * (0.7 + rand(i * 5.3) * 0.8);
            const lean = (rand(i * 7.7) - 0.5) * 70;
            return <path key={i} d={`M${x} -20h${w}L${x + w + lean} ${H}H${x + lean * 0.4}Z`} fill="url(#ad-fold)" opacity={0.2 + rand(i * 3.9) * 0.3} />;
          })}
        </g>
        <rect width={W} height={H} fill="url(#ad-fall)" />
      </g>
      <path d={`M-10 30Q${W / 2} 78 ${W + 10} 30`} stroke={shade(night, 0.42)} strokeWidth={5} fill="none" />
      {[0.07, 0.24, 0.42, 0.6, 0.77, 0.93].map((u) => (
        <rect key={u} x={W * u - 8} y={30 + Math.sin(u * Math.PI) * 22} width={16} height={46} rx={4} fill="#B98A57" stroke={shade(night, -0.2)} strokeWidth={2.5} />
      ))}
    </svg>
  );
});

interface Guest {
  sp: SpeciesKey;
  to: [number, number];
  size: number;
  rot: number;
  from: [number, number];
}
/** Where each guest is at `f`: in the air with beating wings, or at rest and breathing. */
function pose(g: Guest, i: number, f: number): MothPose & { air: number } {
  const start = ON + 2 + i * 7;
  const t = prog(f, start, 74, ease.outSoft);
  const land = prog(f, start + 34, 30, ease.inOut);
  const side = i % 2 ? 1 : -1;
  const [x, y] = bezierPoint(t, g.from, [mix(g.from[0], LAMP.x, 0.75), LAMP.y - 160 + i * 30], [g.to[0] + side * 260, g.to[1] - 190], g.to);
  const beat = 0.2 + 0.8 * Math.abs(Math.sin(f * 0.42 + i));
  const rest = 0.9 + 0.08 * Math.sin(f / 26 + i * 1.8);
  return { x, y, size: g.size * mix(1.5, 1, t), rotate: g.rot + side * 70 * (1 - t) + Math.sin(f / 7 + i) * 9 * (1 - land), open: mix(beat, rest, land), air: 1 - land };
}

export default function AfterDarkIntro(p: P) {
  const f = useCurrentFrame();
  const longest = Math.max(p.line1.length, p.line2.length + 1.6);
  const size = Math.min(372, 1040 / (longest * 0.46));
  const face = displayFace(p.font, { italic: false, weight: 400 });
  const x = 210;

  // Light. `lit` is the lamp: it stutters once on the way in, then holds; off in two frames.
  const lit = f < OFF ? keys(f, [ON - 1, ON + 1, ON + 4, ON + 8, ON + 14], [0, 1, 0.25, 0.8, 1], ease.linear) : 1 - prog(f, OFF, 3, ease.linear);
  const breath = 1 + 0.02 * Math.sin(f / 5) * Math.sin(f / 13);
  const tx = keys(f, [0, 34, 62, 92, ON], [-260, 560, 640, 1010, LAMP.x], [ease.outSoft, ease.inOut, ease.inOut, ease.inOut]) + Math.sin(f / 6) * 8;
  const ty = keys(f, [0, 34, 62, 92, ON], [980, 330, 560, 640, LAMP.y], [ease.outSoft, ease.inOut, ease.inOut, ease.inOut]) + Math.cos(f / 7) * 8;
  const r = keys(f, [0, 34, 92, ON], [230, 330, 350, 210], ease.inOut);
  const torch = f < ON + 4 ? clamp(f / 6) : 0;

  const star: Guest = p.photo
    ? { sp: p.star, to: [1636, 318], size: 250, rot: 24, from: [W + 300, 900] }
    : { sp: p.star, to: [1518, 552], size: 590, rot: -12, from: [W + 420, 980] };
  const cast = (['merveille', 'brass', 'emperor', 'peach', 'tiger'] as SpeciesKey[]).filter((s) => s !== p.star);
  const guests: Guest[] = [
    star,
    { sp: cast[0], to: [958, 190], size: 186, rot: -20, from: [-200, 300] },
    { sp: cast[1], to: [330, 612], size: 218, rot: 26, from: [-240, 900] },
    { sp: cast[2], to: p.photo ? [1290, 884] : [1400, 868], size: 168, rot: 16, from: [900, H + 220] },
    { sp: cast[3], to: [214, 176], size: 150, rot: -34, from: [300, -200] },
  ];
  const poses = guests.map((g, i) => pose(g, i, f));

  const click = f >= ON && f < ON + 16 ? Math.sin((f - ON) * 1.5) * 7 * (1 - (f - ON) / 16) : 0;
  const push = f < ON ? mix(1.09, 1.05, prog(f, 0, ON, ease.linear)) : mix(1.03, 1.075, prog(f, ON, OFF - ON + 80, ease.linear));
  const swing = Math.sin((f - ON) / 21) * 5 * Math.exp(-Math.max(0, f - ON) / 170) * (f < ON ? 0 : 1);
  // One big wing crosses the lamp in bar 3 and its shadow goes over the whole sheet.
  const pass = prog(f, CARD + 34, 76, ease.inOutSoft);
  const card = (n: number) => prog(f, CARD + n, 34, ease.out);
  const shine = f < OFF ? 0 : keys(f, [OFF, OFF + 5, OFF + 48, OFF + 76], [0, 1, 0.92, 0], ease.inOut);
  const wink = (i: number) => (Math.abs(f - (OFF + 26 + i * 6)) < 3 ? 0.12 : 1);

  return (
    <AbsoluteFill style={{ background: p.night, overflow: 'hidden' }}>
      <AbsoluteFill style={{ scale: String(push), translate: `0 ${click}px`, transformOrigin: '56% 46%' }}>
        <Set night={p.night} cloth={p.cloth} />

        <div style={{ position: 'absolute', left: x, top: 150, color: p.ink, ...face, fontSize: size, lineHeight: 0.84, letterSpacing: '-0.035em', whiteSpace: 'nowrap', height: 640, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <div>{p.line1}</div>
          <div style={{ fontStyle: 'italic', marginLeft: size * 0.72 }}>{p.line2}</div>
        </div>

        <div style={{ position: 'absolute', left: x, top: 822, display: 'flex', alignItems: 'baseline', gap: 40, color: p.ink, whiteSpace: 'nowrap' }}>
          <span style={{ fontFamily: FONTS.familjen, fontWeight: 500, fontSize: 46, opacity: card(0), translate: `${(1 - card(0)) * -40}px 0` }}>{p.episode}</span>
          <span style={{ ...displayFace(p.font, { italic: true, weight: 400 }), fontSize: Math.min(86, 1500 / Math.max(1, p.name.length)), letterSpacing: '-0.015em', clipPath: `inset(-20% ${100 - card(8) * 104}% -30% -4%)`, translate: `${(1 - card(8)) * 30}px 0` }}>{p.name}</span>
        </div>

        {p.photo && (
          <div style={{ position: 'absolute', left: 1300, top: 330, width: 390, height: 480, padding: 16, paddingBottom: 60, boxSizing: 'border-box', background: shade(p.cloth, 0.6), boxShadow: `-18px 26px 40px ${hexA(p.night, 0.45)}`, rotate: `${mix(14, 3, card(0)) + Math.sin(f / 44) * 0.8}deg`, transformOrigin: '50% 0', opacity: clamp(card(0) * 3), translate: `0 ${(1 - card(0)) * -90}px` }}>
            <Img src={p.photo} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            <div style={{ position: 'absolute', left: '50%', top: -20, width: 18, height: 48, marginLeft: -9, borderRadius: 4, background: '#B98A57' }} />
          </div>
        )}

        <svg width={W} height={H} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
          <defs>
            <filter id="ad-blur" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="11" /></filter>
            <filter id="ad-far" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="34" /></filter>
          </defs>
          {f >= ON && (
            <g filter="url(#ad-blur)">
              {poses.map((m, i) => {
                // The shadow falls away from the lamp, further while the moth is in the air.
                const far = 0.05 + m.air * 0.2;
                return <MothShadow key={i} {...m} x={m.x + (m.x - LAMP.x) * far} y={m.y + (m.y - LAMP.y) * far + 10} size={m.size * (1.02 + m.air * 0.4)} color={shade('#2A2118', -0.2)} opacity={0.42 - m.air * 0.18} />;
              })}
            </g>
          )}
          {pass > 0 && pass < 1 && (
            <g filter="url(#ad-far)">
              <MothShadow x={mix(-900, W + 900, pass)} y={mix(900, 260, pass)} size={1500} rotate={62} open={0.5 + 0.45 * Math.abs(Math.sin(f / 9))} color={p.night} opacity={0.5} />
            </g>
          )}
          {f >= ON && poses.map((m, i) => <Moth key={i} {...m} species={guests[i].sp} detail={i ? 0.35 : 1} sway={Math.sin(f / 15 + i) * 14} />)}
        </svg>

        {/* The bulb, and three guests that never sit down. */}
        <div style={{ position: 'absolute', left: LAMP.x, top: -40, rotate: `${swing}deg`, transformOrigin: '0 0' }}>
          <div style={{ position: 'absolute', left: -700, top: LAMP.y + 40 - 700, width: 1400, height: 1400, borderRadius: '50%', opacity: lit * breath, background: `radial-gradient(circle, ${hexA('#FFF6D8', 0.95)} 0%, ${hexA(p.lamp, 0.4)} 7%, ${hexA(p.lamp, 0.14)} 22%, ${hexA(p.lamp, 0)} 58%)` }} />
          <svg width={120} height={360} viewBox="-60 0 120 360" style={{ position: 'absolute', left: -60, top: 0, overflow: 'visible' }}>
            <path d="M0 0V200" stroke="#20241D" strokeWidth={5} />
            <path d="M-15 236C-17 248 -38 256 -38 282A38 38 0 0 0 38 282C38 256 17 248 15 236Z" fill={lit > 0.3 ? '#FFF6D8' : shade(p.night, 0.3)} stroke={lit > 0.3 ? 'none' : shade(p.night, 0.5)} strokeWidth={2} />
            <path d="M-11 248L-16 284L-5 270L0 288L5 270L16 284L11 248" stroke={p.lamp} strokeWidth={5} fill="none" strokeLinejoin="round" />
            <rect x={-18} y={196} width={36} height={42} rx={6} fill="#2A2A22" />
            <path d="M-18 208H18M-18 218H18M-18 228H18" stroke="#6D6A58" strokeWidth={3} />
          </svg>
        </div>
        <svg width={W} height={H} style={{ position: 'absolute', inset: 0, opacity: clamp((f - ON) / 20) }}>
          {[0, 1, 2, 3].map((i) => {
            const a = f / (17 + i * 4) + i * 1.9;
            const rr = 84 + i * 25 + Math.sin(f / 11 + i) * 14;
            return <MothShadow key={i} x={LAMP.x + Math.cos(a) * rr * 1.2} y={LAMP.y + 24 + Math.sin(a) * rr * 0.72} size={42 + i * 7} rotate={(a * 180) / Math.PI + 90} open={0.25 + 0.75 * Math.abs(Math.sin(f * 0.5 + i))} color={shade(p.ink, 0.12)} opacity={0.9} />;
          })}
        </svg>
        <Dust frame={f} width={W} height={H} count={40} color="#FFF1C4" speed={1.6} opacity={0.55 * lit} maxSize={5} seed={4} />

        {/* Night: solid, except where the torch points. */}
        <div
          style={{
            position: 'absolute',
            left: -100,
            top: -100,
            width: W + 200,
            height: H + 200,
            opacity: 1 - lit,
            background: torch
              ? `radial-gradient(circle ${r * 1.7}px at ${tx + 100}px ${ty + 100}px, ${hexA('#FFF1C4', 0.1)} 0%, ${hexA(p.night, 0.05)} 42%, ${hexA(p.night, 0.62)} 58%, ${hexA(shade(p.night, -0.35), 0.965)} 100%)`
              : hexA(shade(p.night, -0.35), 0.975),
          }}
        />
        {shine > 0 && (
          <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
            {poses.map((m, i) => <g key={i} style={{ mixBlendMode: 'screen' }}><EyeShine {...m} open={(m.open ?? 1)} color={p.eyes} opacity={shine * wink(i)} /></g>)}
          </svg>
        )}
      </AbsoluteFill>
      <FilmOverlay frame={f} grain={0.07} vignette={0.45} />
    </AbsoluteFill>
  );
}
