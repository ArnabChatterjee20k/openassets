import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { FONTS } from '@/lib/fonts';
import { color, font, image, text } from '@/lib/params';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Grain, clamp, displayFace, ease, keys, mix, prog, rand, shade, tempo } from '@/kit';
import { Flower, Leaf, Vine, sampleCurve, type Growth, type Pt, type Tones } from './botany';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'First Issue Launch',
  category: 'launch',
  description: 'Vertical newsletter launch: a bean drops into an envelope, races up a cane past your sign-up milestones, bursts into flower and becomes the cover of issue one, with the date and call to action.',
  tags: ['newsletter', 'launch', 'first issue', 'story', 'reel', 'magazine cover', 'subscribe', 'botanical'],
};

// 60 fps on a 120 BPM grid: 1 beat = 30 frames, 1 bar = 120. 10 s = 5 bars.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1080, height: 1920, fps: FPS, durationInFrames: T.bars(5) };

export const schema = z.object({
  teaser1: text('Teaser, line 1').default('Something'),
  teaser2: text('Teaser, line 2').default('is growing.'),
  mark1: text('First milestone').default('Week 1: 40 readers'),
  mark2: text('Second milestone').default('Week 6: 310 readers'),
  mark3: text('Third milestone').default('Week 12: 1,000 waiting'),
  name1: text('Masthead, word 1').default('Runner'),
  name2: text('Masthead, word 2').default('Bean'),
  issue: text('Issue line').default('No. 1, January 2027'),
  line1: text('Cover line 1').default('The clock shop that said no to a second shop'),
  line2: text('Cover line 2').default('What 40 readers taught me'),
  dateLine: text('Date line').default('First letter lands'),
  date: text('Date').default('Sunday 3 January'),
  cta: text('Button').default('Subscribe free'),
  cover: image('Cover photo (optional)').default(''),
  font: font('Headline font').default('dmserif'),
  paper: color('Paper').default('#EEF1E6'),
  field: color('Deep field').default('#2C4522'),
  ink: color('Text').default('#1E2A1A'),
  leaf: color('Leaf').default('#7FA548'),
  deep: color('Leaf, shaded half').default('#3B5B2B'),
  flower: color('Flower & button').default('#E85D3F'),
  gold: color('Cane & lining').default('#C9A227'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  terracotta: {
    paper: '#F1E4D3', field: '#7A2E1D', ink: '#3B1F14', leaf: '#8AA583', deep: '#4F6D58', flower: '#E0623F', gold: '#E09A35', font: 'gloock',
    name1: 'Second', name2: 'Rise', line1: 'Forty loaves before one worked', line2: 'Flour, ranked by a miller', date: 'Friday 8 January', teaser1: 'Something', teaser2: 'is proving.',
  },
  lilac: {
    paper: '#E9E3F5', field: '#33246B', ink: '#231942', leaf: '#9C8DF0', deep: '#4B3BB5', flower: '#E0578A', gold: '#2EA79B', font: 'bodoni',
    name1: 'Soft', name2: 'Launch', line1: 'How to announce it without shouting', line2: 'Nine quiet launches that sold out', date: 'Tuesday 12 January',
  },
  riso: { paper: '#F4EFE6', field: '#1F2A6B', ink: '#1F2A6B', leaf: '#2E8BC9', deep: '#0B5A96', flower: '#FF48B0', gold: '#F2C81E', font: 'youngserif' },
};

type P = z.infer<typeof schema>;

const luma = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114;
};

const SPROUT = T.beats(3);
const HIT = T.bars(2);
const COVER = T.bars(3);
const CTA = T.bars(4);

// The climb: world y runs up from the envelope to the flower.
const ENV_Y = 1330;
const TOP = -1180;
const CLIMB: Pt[] = [[540, ENV_Y + 270], ...Array.from({ length: 12 }, (_, i): Pt => [540 + Math.sin(i * 1.35 + 0.4) * 104, ENV_Y - 90 - ((ENV_Y - 90 - TOP - 150) * i) / 11]), [540, TOP]];
const PATH = sampleCurve(CLIMB);
const GROWTHS: Growth[] = Array.from({ length: 19 }, (_, i): Growth => {
  const side = i % 2 ? 1 : -1;
  const kind = (['leaf', 'trio', 'leaf', 'pod', 'trio', 'curl'] as const)[i % 6];
  return { t: 0.115 + i * 0.0455, kind, side, size: kind === 'pod' ? 150 : kind === 'curl' ? 130 : 142 + rand(i) * 40, turn: kind === 'pod' ? side * -14 : (rand(i + 9) - 0.5) * 30 };
});

/** Width allowance: the two condensed-ish serifs set tight, every other face needs more room. */
const spread = (f: P['font']) => (f === 'dmserif' || f === 'gloock' ? 1 : 1.27);

function Bean({ x, y, s = 1, rot = 0, p }: { x: number; y: number; s?: number; rot?: number; p: P }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path d="M-34-62C6-82 50-50 48 4C46 52 14 82-22 74C-50 68-52 40-34 22C-22 8-26-8-40-20C-54-34-54-52-34-62Z" fill={p.flower} />
      <path d="M20-64C44-48 50-24 48 4C46 52 14 82-22 74C20 60 38 10 20-64Z" fill={shade(p.flower, -0.24)} />
      <path d="M-18-48C0-54 14-46 20-34" stroke={shade(p.flower, 0.55)} strokeWidth="8" strokeLinecap="round" fill="none" />
    </g>
  );
}

function Cover({ p, tones, frame, w, h }: { p: P; tones: Tones; frame: number; w: number; h: number }) {
  const mast = Math.min(w * 0.235, (w * 0.9) / ((p.name1.length + p.name2.length + 1) * 0.48 * spread(p.font)));
  const face = displayFace(p.font, { italic: false });
  const pts: Pt[] = [[-40, h * 0.98], [w * 0.16, h * 0.84], [w * 0.4, h * 0.77], [w * 0.62, h * 0.66], [w * 0.7, h * 0.5], [w * 0.66, h * 0.4]];
  const growths: Growth[] = [
    { t: 0.12, kind: 'leaf', side: -1, size: 160 },
    { t: 0.3, kind: 'trio', side: -1, size: 150, turn: 14 },
    { t: 0.42, kind: 'leaf', side: 1, size: 200, turn: 14 },
    { t: 0.56, kind: 'pod', side: 1, size: 210, turn: -8 },
    { t: 0.66, kind: 'trio', side: 1, size: 190, turn: 16 },
    { t: 0.76, kind: 'leaf', side: -1, size: 200 },
    { t: 0.9, kind: 'curl', side: -1, size: 150 },
  ];
  return (
    <div style={{ position: 'relative', width: w, height: h, background: p.paper, color: p.ink, overflow: 'hidden' }}>
      {p.cover ? (
        <Img src={p.cover} style={{ position: 'absolute', left: 0, top: h * 0.235, width: w, height: h * 0.765, objectFit: 'cover' }} />
      ) : (
        <svg width={w} height={h} style={{ position: 'absolute', inset: 0 }}>
          <circle cx={w * 0.64} cy={h * 0.5} r={w * 0.4} fill={shade(p.gold, 0.5)} />
          <Vine pts={pts} tones={tones} growths={growths} width={22} frame={frame} />
          <g transform={`translate(${w * 0.66} ${h * 0.41}) rotate(${8 + Math.sin(frame / 40) * 3}) scale(2.5)`}>
            <Flower tones={tones} />
          </g>
        </svg>
      )}
      <div style={{ position: 'absolute', left: 0, right: 0, top: h * 0.028, textAlign: 'center', ...face, fontSize: mast, lineHeight: 1, letterSpacing: '-0.035em', whiteSpace: 'nowrap' }}>
        {p.name1} {p.name2}
      </div>
      <div style={{ position: 'absolute', left: w * 0.055, right: w * 0.055, top: h * 0.04 + mast * 1.06, fontFamily: FONTS.mono, fontWeight: 700, fontSize: w * 0.034 }}>{p.issue}</div>
      <div style={{ position: 'absolute', left: w * 0.055, width: w * (p.cover ? 0.7 : 0.4), ...(p.cover ? { bottom: h * 0.05, padding: w * 0.03, background: p.paper } : { top: h * 0.245 }) }}>
        <div style={{ ...face, fontSize: w * 0.068, lineHeight: 1.02, letterSpacing: '-0.015em' }}>{p.line1}</div>
        <div style={{ fontFamily: FONTS.bricolage, fontWeight: 600, fontSize: w * 0.044, lineHeight: 1.15, marginTop: w * 0.03 }}>{p.line2}</div>
      </div>
    </div>
  );
}

export default function FirstIssueLaunch(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const face = displayFace(p.font, { italic: false });
  const turn = displayFace(p.font);
  const tones: Tones = { leaf: p.leaf, deep: p.deep, flower: p.flower, eye: shade(p.gold, 0.45), shadow: p.ink };
  const light = luma(p.paper) > 120 ? p.paper : '#F4F1E2';

  // ---- Bars 1 and 2: seed, envelope, climb ----
  const DROP = T.beats(1.5); // the bean lands in the envelope
  const fall = clamp((frame - T.beats(0.5)) / (DROP - T.beats(0.5)));
  const beanY = mix(-160, ENV_Y + 40, fall * fall);
  const thud = frame >= DROP ? Math.exp(-(frame - DROP) / 9) * Math.sin((frame - DROP) / 3.4) : 0;
  const kick = frame >= SPROUT ? Math.exp(-(frame - SPROUT) / 10) * Math.sin((frame - SPROUT) / 3.4) : 0;
  const grow = keys(frame, [SPROUT, T.beats(4), HIT + 4], [0, 0.2, 1], [ease.out, ease.inOutSoft]);
  // The cane waits below the teaser, then shoots up ahead of the plant.
  const cane = mix(800, TOP - 140, prog(frame, T.beats(3.5), 56, ease.inOut));
  const tip = PATH[Math.round(clamp(grow) * 180)];
  const camY = Math.max(0, 760 - tip.y);
  const marks: [string, number, number][] = [[p.mark1, 0.27, -1], [p.mark2, 0.52, 1], [p.mark3, 0.77, -1]];
  const teaserOut = prog(frame, T.beats(3.5), 24, ease.in);

  // ---- The hit: a circle of deep green opens from the flower ----
  const hitAt = { x: 540, y: TOP + camY };
  const flood = prog(frame, HIT, 34, ease.out);
  const shake = frame >= HIT ? Math.exp(-(frame - HIT) / 8) * 16 : 0;
  const sx = (rand(frame * 1.7) - 0.5) * shake;
  const sy = (rand(frame * 2.3) - 0.5) * shake;

  const mastOut = prog(frame, COVER - 14, 26, ease.inOut);
  const rise = prog(frame, COVER - 10, 44, ease.out);
  const tuck = prog(frame, CTA - 8, 40, ease.inOut);
  const mast = Math.min(430, 880 / (Math.max(p.name1.length, p.name2.length) * 0.475 * spread(p.font)));
  const cw = 830;
  const ch = 1120;

  const sides = prog(frame, HIT + 6, 90, ease.out);
  const sideTones: Tones = { leaf: shade(p.field, 0.2), deep: shade(p.field, -0.18), flower: p.flower, eye: tones.eye, shadow: '#000000' };
  const leftVine: Pt[] = [[-60, 1960], [70, 1700], [20, 1420], [96, 1120], [30, 820], [90, 520], [40, 260]];
  const rightVine: Pt[] = leftVine.map(([x, y], i): Pt => [W - x + (i % 2 ? 20 : -10), y + 70]);
  const sideGrowth: Growth[] = Array.from({ length: 11 }, (_, i): Growth => ({ t: 0.08 + i * 0.085, kind: i % 3 === 1 ? 'trio' : 'leaf', side: i % 2 ? 1 : -1, size: 190 + rand(i * 3) * 50, turn: (rand(i) - 0.5) * 24 }));

  return (
    <AbsoluteFill style={{ backgroundColor: p.paper, color: p.ink, overflow: 'hidden' }}>
      {frame < HIT + 40 && (
        <AbsoluteFill>
          <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(ellipse 80% 50% at 50% 40%, ${shade(p.paper, 0.5)} 0%, transparent 75%)` }} />
          <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
            {/* Chart rules drift past at half speed, so the climb has depth. */}
            <g stroke={p.ink} strokeOpacity={0.16} strokeWidth={3} strokeDasharray="3 16" strokeLinecap="round">
              {Array.from({ length: 12 }, (_, i) => {
                const y = ((i * 190 + camY * 0.5) % 2280) - 180;
                return <line key={i} x1={70} x2={W - 70} y1={y} y2={y} />;
              })}
            </g>
            <g transform={`translate(0 ${camY})`}>
              {/* Cane */}
              <g>
                <rect x={556} y={cane + 20} width={26} height={ENV_Y + 40 - cane} fill={p.ink} opacity={0.1} />
                <rect x={527} y={cane} width={26} height={ENV_Y + 60 - cane} rx={8} fill={p.gold} />
                <rect x={541} y={cane} width={12} height={ENV_Y + 60 - cane} rx={5} fill={shade(p.gold, -0.2)} />
                {Array.from({ length: 13 }, (_, i) =>
                  TOP + 40 + i * 200 < cane + 30 ? null : <rect key={i} x={523} y={TOP + 40 + i * 200} width={34} height={11} rx={5} fill={shade(p.gold, -0.34)} />,
                )}
              </g>
              <g transform={`translate(540 ${ENV_Y + 330}) scale(${1 + thud * 0.05 + kick * 0.04} ${1 - thud * 0.09 - kick * 0.06}) translate(-540 ${-(ENV_Y + 330)})`}>
                <polygon points={`180,${ENV_Y} 540,${ENV_Y - 230} 900,${ENV_Y} 540,${ENV_Y + 240}`} fill={shade(p.gold, 0.14)} />
                <polygon points={`180,${ENV_Y} 540,${ENV_Y - 230} 540,${ENV_Y + 240}`} fill={p.gold} />
              </g>
              {frame < DROP + 3 && <Bean x={540} y={beanY} s={1.35} rot={-30 + fall * 150} p={p} />}
              <Vine pts={CLIMB} tones={tones} growths={GROWTHS} grow={grow} width={30} frame={frame} />
              {frame >= HIT - 16 && (
                <g transform={`translate(540 ${TOP + 20}) scale(${3.1 * prog(frame, HIT - 16, 22, ease.backOut)})`}>
                  <Flower tones={tones} open={prog(frame, HIT - 10, 16)} />
                </g>
              )}
              <g transform={`translate(540 ${ENV_Y + 330}) scale(${1 + thud * 0.05 + kick * 0.04} ${1 - thud * 0.09 - kick * 0.06}) translate(-540 ${-(ENV_Y + 330)})`}>
                <polygon points={`180,${ENV_Y} 540,${ENV_Y + 210} 900,${ENV_Y} 900,${ENV_Y + 330} 180,${ENV_Y + 330}`} fill={p.ink} opacity={0.14} transform="translate(16 22)" />
                <polygon points={`180,${ENV_Y} 540,${ENV_Y + 210} 900,${ENV_Y} 900,${ENV_Y + 330} 180,${ENV_Y + 330}`} fill="#FBF8EC" />
                <polygon points={`900,${ENV_Y} 900,${ENV_Y + 330} 640,${ENV_Y + 152}`} fill="#EDE8D6" />
                <polygon points={`180,${ENV_Y} 180,${ENV_Y + 330} 440,${ENV_Y + 152}`} fill="#F5F1E1" />
              </g>
              {/* Milestones pop out as the tip passes them. */}
              {marks.map(([label, t, side], i) => {
                if (!label || grow < t) return null;
                const at = PATH[Math.round(t * 180)];
                const since = grow - t;
                const k = ease.backOut(clamp(since / 0.05));
                const [a, b] = label.includes(':') ? label.split(/:\s*/) : ['', label];
                const w = 430;
                return (
                  <g key={i} transform={`translate(${540 + side * 268} ${at.y - 40}) rotate(${side * 3}) scale(${k})`}>
                    <rect x={-w / 2 + 10} y={-74 + 14} width={w} height={160} rx={10} fill={p.ink} opacity={0.14} />
                    <rect x={-w / 2} y={-74} width={w} height={160} rx={10} fill={i === 2 ? p.ink : '#FBF8EC'} />
                    <text textAnchor="middle" y={-18} fontFamily={FONTS.mono} fontWeight={700} fontSize={36} fill={i === 2 ? '#FBF8EC' : '#1E2A1A'}>
                      {a}
                    </text>
                    <text textAnchor="middle" y={50} style={face} fontSize={Math.min(66, 780 / Math.max(8, b.length)) / spread(p.font) ** 0.7} letterSpacing="-0.02em" fill={i === 2 ? '#FBF8EC' : '#1E2A1A'}>
                      {b}
                    </text>
                  </g>
                );
              })}
            </g>
          </svg>
          {/* Teaser */}
          <div style={{ position: 'absolute', left: 80, right: 60, top: 220, fontSize: Math.min(205, 930 / (Math.max(p.teaser1.length, p.teaser2.length) * 0.46 * spread(p.font))), lineHeight: 0.96, letterSpacing: '-0.035em', translate: `0 ${-teaserOut * 160}px`, opacity: 1 - teaserOut, whiteSpace: 'nowrap' }}>
            {[p.teaser1, p.teaser2].map((s, i) => {
              const k = prog(frame, i * T.beats(1) + 2, 34, ease.out);
              return (
                <div key={i} style={{ overflow: 'hidden', paddingBottom: '0.12em', marginBottom: '-0.12em' }}>
                  <div style={{ ...(i ? turn : face), color: i ? p.flower : p.ink, translate: `0 ${(1 - k) * 105}%`, rotate: `${(1 - k) * 4}deg`, transformOrigin: '0 100%' }}>{s}</div>
                </div>
              );
            })}
          </div>
        </AbsoluteFill>
      )}

      {/* ---- Bars 3 to 5: deep green ---- */}
      {frame >= HIT && (
        <AbsoluteFill style={{ clipPath: `circle(${flood * 2300}px at ${hitAt.x}px ${hitAt.y - 120}px)`, background: p.field }}>
          <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(ellipse 75% 50% at 50% 42%, ${shade(p.field, 0.16)} 0%, transparent 80%)` }} />
          <AbsoluteFill style={{ translate: `${sx}px ${sy}px`, scale: String(mix(1, 1.035, prog(frame, HIT, T.bars(3), ease.linear))) }}>
            <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
              <Vine pts={leftVine} tones={sideTones} growths={sideGrowth} grow={sides} width={26} frame={frame} />
              <Vine pts={rightVine} tones={sideTones} growths={sideGrowth} grow={sides} width={26} frame={frame + 50} />
            </svg>

            {/* Masthead with the flower between its words */}
            {mastOut < 1 && (
              <div style={{ position: 'absolute', inset: 0, translate: `0 ${-mastOut * 1100}px` }}>
                <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
                  <g transform={`translate(${mix(540, 770, prog(frame, HIT + 4, 40))} ${mix(620, 760, prog(frame, HIT + 4, 40))}) rotate(${mix(-30, 16, prog(frame, HIT, 60)) + Math.sin(frame / 36) * 3}) scale(${mix(3.1, 5.2, prog(frame, HIT, 40, ease.backOut))})`}>
                    <Flower tones={tones} />
                  </g>
                </svg>
                {[p.name1, p.name2].map((w, i) => {
                  const k = prog(frame, HIT + i * 8, 34, ease.out);
                  return (
                    <div key={i} style={{ position: 'absolute', left: i ? 84 : 76, top: 800 + i * mast * 0.86, ...(i ? turn : face), fontSize: mast, lineHeight: 1, letterSpacing: '-0.045em', color: light, translate: `0 ${(1 - k) * 220}px`, opacity: clamp(k * 1.6), filter: k < 0.98 ? `blur(${(1 - k) * 16}px)` : undefined, whiteSpace: 'nowrap' }}>
                      {w}
                    </div>
                  );
                })}
                <div style={{ position: 'absolute', left: 92, top: 830 + mast * 1.98, fontFamily: FONTS.mono, fontWeight: 700, fontSize: 46, color: light, opacity: prog(frame, HIT + 30, 24), translate: `0 ${mix(26, 0, prog(frame, HIT + 30, 30))}px` }}>{p.issue}</div>
              </div>
            )}

            {/* Petals thrown by the hit, then drifting down behind the type for the rest of the film */}
            <svg width={W} height={H} style={{ position: 'absolute', inset: 0, zIndex: -1 }}>
              {Array.from({ length: 26 }, (_, i) => {
                const f = frame - HIT;
                const a = rand(i * 2.7) * Math.PI * 2;
                const out = (1 - Math.exp(-f / 16)) * (300 + rand(i * 5.1) * 620);
                const x = 540 + Math.cos(a) * out + Math.sin(f / 26 + i) * 26;
                const y = 640 + Math.sin(a) * out + f * (1.1 + rand(i * 1.9) * 1.5);
                const s = 0.7 + rand(i * 7.3) * 0.9;
                return <path key={i} d="M0 0C-22-2-26-22-16-34C-8-42 0-36 0-28C0-36 8-42 16-34C26-22 22-2 0 0Z" fill={i % 4 === 0 ? tones.eye : i % 3 ? p.flower : shade(p.flower, 0.25)} transform={`translate(${x} ${((y + 100) % 2120) - 100}) rotate(${f * (rand(i) - 0.5) * 5 + i * 40}) scale(${s} ${s * (0.45 + 0.55 * Math.abs(Math.cos(f / 22 + i)))})`} opacity={rise > 0.4 && i % 2 ? 0 : 1} />;
              })}
            </svg>

            {/* The cover */}
            {frame >= COVER - 10 && (
              <div style={{ position: 'absolute', left: (W - cw) / 2, top: mix(330, 150, tuck), width: cw, height: ch, transformOrigin: '50% 0', translate: `0 ${(1 - rise) * 1500 + Math.sin(frame / 44) * 6}px`, rotate: `${mix(mix(14, -3, rise), -2, tuck)}deg`, scale: String(mix(1, 0.93, tuck)), boxShadow: '0 50px 110px rgba(0,0,0,0.42), 0 8px 20px rgba(0,0,0,0.25)' }}>
                <Cover p={p} tones={tones} frame={frame} w={cw} h={ch} />
                {/* A sheen crosses the paper on the next downbeat but one */}
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(105deg, transparent 42%, rgba(255,255,255,0.4) 50%, transparent 58%)', backgroundSize: '300% 100%', backgroundPosition: `${mix(110, -20, prog(frame, COVER + T.beats(2), 50, ease.inOut))}% 0` }} />
              </div>
            )}

            {/* Date and button */}
            {frame >= CTA - 8 && (
              <div style={{ position: 'absolute', left: 60, right: 60, top: 1270, textAlign: 'center', color: light }}>
                <div style={{ fontFamily: FONTS.bricolage, fontWeight: 600, fontSize: 56, opacity: prog(frame, CTA, 20), translate: `0 ${mix(40, 0, prog(frame, CTA, 34))}px` }}>{p.dateLine}</div>
                <div style={{ ...turn, fontSize: Math.min(138, 880 / (p.date.length * 0.45 * spread(p.font))), lineHeight: 1.1, letterSpacing: '-0.025em', whiteSpace: 'nowrap', opacity: prog(frame, CTA + 6, 20), translate: `0 ${mix(60, 0, prog(frame, CTA + 6, 36))}px` }}>{p.date}</div>
                <div style={{ display: 'inline-block', marginTop: 40, padding: '30px 62px 32px', borderRadius: 18, fontFamily: FONTS.bricolage, fontWeight: 800, fontSize: 60, lineHeight: 1, background: p.flower, color: '#FFF8EC', scale: String(prog(frame, CTA + T.beats(1), 26, ease.backOut) * (1 + 0.035 * Math.max(0, Math.sin(((frame - CTA - T.beats(2)) / T.beats(2)) * Math.PI * 2)) * (frame > CTA + T.beats(2) ? 1 : 0))) }}>{p.cta}</div>
              </div>
            )}
          </AbsoluteFill>
        </AbsoluteFill>
      )}

      {/* A leaf falls across the opening so the first second is never still */}
      {frame < HIT && (
        <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
          <g transform={`translate(${150 + Math.sin(frame / 22) * 80} ${760 + frame * 4.4}) rotate(${frame * 1.7}) scale(0.9)`} opacity={1 - prog(frame, 100, 20)}>
            <Leaf tones={tones} />
          </g>
        </svg>
      )}
      <Grain opacity={0.17} frame={frame} />
    </AbsoluteFill>
  );
}
