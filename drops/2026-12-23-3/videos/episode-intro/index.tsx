import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, font, image, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, Dust, FilmOverlay, Glint, Streaks, SweepReveal, WordsIn, clamp, displayFace, ease, hexA, keys, mix, prog, rand, shade, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Episode Intro',
  category: 'intro',
  description: 'Podcast episode opener: a live waveform folds up into the barcode of a cloakroom ticket, then the lights hit, the title slams in and the same bars fly out to become the audiogram.',
  tags: ['podcast', 'intro', 'audiogram', 'waveform', 'episode', 'youtube'],
};

// 60 fps, 120 BPM: one beat = 30 frames, four bars = 8 s.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1920, height: 1080, fps: FPS, durationInFrames: T.bars(4) };

export const schema = z.object({
  show: text('Show name').default('Coat Check'),
  episode: text('Episode label').default('Episode 001'),
  title: text('Episode title').default('What the bouncer heard'),
  guest: text('Guest line').default('with Ines Okafor, eleven years on the door'),
  number: text('Ticket number').default('001'),
  length: text('Length').default('48 min'),
  photo: image('Guest photo (optional)').default(''),
  font: font('Title font').default('dela'),
  background: color('Room').default('#12001F'),
  surface: color('Coats').default('#5A1A94'),
  accent: color('Light 1').default('#B026FF'),
  accent2: color('Light 2').default('#FF2E88'),
  ticket: color('Ticket').default('#FFD600'),
  textColor: color('Text').default('#FBEFFF'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  acid: { background: '#0B0B0B', surface: '#3D3D3D', accent: '#5BE024', accent2: '#FF00E5', ticket: '#C6FF00', textColor: '#F0FFE0', title: 'The night bus never judges', guest: 'with Marlon Reyes, driver on the N29', episode: 'Episode 004', number: '004', length: '36 min' },
  'cherry-cola': { background: '#2A0A10', surface: '#7D1C32', accent: '#E3173E', accent2: '#FF7A5C', ticket: '#F7B32B', textColor: '#FFE8E0', font: 'shrikhand', show: 'Second Shift', title: 'Dinner after midnight', guest: 'with chef Teodora Vlahos', episode: 'Episode 012', number: '012', length: '41 min' },
  'deep-sea': { background: '#021B26', surface: '#0D5670', accent: '#1B9FC6', accent2: '#2EF2C4', ticket: '#FF7A59', textColor: '#E6FFFA', font: 'unbounded', show: 'Tidelines', title: 'Lights on the trench floor', guest: 'with Dr. Hana Mori, deep-sea biologist', episode: 'Season 2, Ep 03', number: '203', length: '55 min' },
};

type P = z.infer<typeof schema>;

const HIT = T.beats(4); // bar 2 downbeat: lights, title
const FOLD = T.beats(2); // the wave starts folding into the barcode
const N = 56;
const TK = { w: 440, h: 730, tear: 470 }; // ticket size and tear-line height

const lerpHex = (a: string, b: string, t: number) => {
  const ch = (h: string, s: number) => parseInt(h.slice(s, s + 2), 16);
  return `rgb(${[1, 3, 5].map((s) => Math.round(mix(ch(a, s), ch(b, s), clamp(t)))).join(',')})`;
};

/** Loudness of bar i at a frame: speech-like syllables, never still. */
const voice = (i: number, frame: number) => {
  const syll = 0.5 + 0.5 * Math.sin(frame / 9 + i * 0.55) * Math.cos(frame / 23 - i * 0.31);
  return clamp(0.12 + syll * (0.45 + 0.55 * rand(i * 3.7 + 1)), 0.08, 1);
};

const ticketPath = `M130,0 H310 L440,92 V${TK.tear - 26} A26,26 0 0 0 440,${TK.tear + 26} V730 H0 V${TK.tear + 26} A26,26 0 0 0 0,${TK.tear - 26} V92 Z`;

function Coat({ x, i, p }: { x: number; i: number; p: P }) {
  const h = 560 + rand(i * 3.1) * 150;
  const w = 118 + rand(i * 5.7) * 26;
  const hw = w / 2;
  const fill = shade(p.surface, (rand(i * 7.3) - 0.6) * 0.4);
  const line = hexA(p.background, 0.6);
  const rim = i % 2 ? p.accent2 : p.accent;
  return (
    <g transform={`translate(${x} 0)`}>
      <path d="M0,70 V34 Q22,28 18,8 Q12,-12 -6,-8" fill="none" stroke={hexA(p.textColor, 0.45)} strokeWidth={6} strokeLinecap="round" />
      <path d={`M${-hw * 0.35},74 Q0,54 ${hw * 0.35},74 Q${hw},94 ${hw},150 L${hw + 10},${h} Q0,${h + 20} ${-hw - 10},${h} L${-hw},150 Q${-hw},94 ${-hw * 0.35},74 Z`} fill={fill} stroke={line} strokeWidth={3} />
      <path d={`M${hw * 0.35},75 Q${hw},94 ${hw},150 L${hw + 9},${h - 6}`} fill="none" stroke={rim} strokeWidth={5} opacity={0.5} strokeLinecap="round" />
      <path d={`M${-hw * 0.5},128 Q0,104 ${hw * 0.5},128 L${hw * 0.46},${h * 0.7} Q0,${h * 0.7 + 16} ${-hw * 0.46},${h * 0.7} Z`} fill={shade(fill, 0.05)} stroke={line} strokeWidth={3} />
      {i % 3 === 0 && [0.34, 0.45, 0.56].map((k) => <path key={k} d={`M${-hw * 0.5},${h * k} Q0,${h * k + 18} ${hw * 0.5},${h * k}`} fill="none" stroke={line} strokeWidth={4} />)}
    </g>
  );
}

export default function EpisodeIntro(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const END = video.durationInFrames;

  const fold = prog(frame, FOLD, T.beats(1.4), ease.inOut);
  const fly = prog(frame, HIT, 44, ease.out);
  const lit = keys(frame, [HIT - 1, HIT + 3, HIT + 9, HIT + 14, HIT + 40], [0, 1, 0.45, 1, 0.82], [ease.out, ease.out, ease.out, ease.inOut]);
  const flash = keys(frame, [HIT - 2, HIT + 2, HIT + 30], [0, 1, 0], [ease.out, ease.outSoft]);
  const out = prog(frame, END - T.beats(1), T.beats(0.8), ease.in);
  const shake = frame >= HIT ? Math.sin(frame * 2.3) * Math.max(0, 1 - (frame - HIT) / 18) * 10 : 0;
  const push = mix(1, 1.045, prog(frame, HIT, END - HIT, ease.linear));

  // Ticket: pops in round the folded wave, then swings over to hang on the left.
  const pop = prog(frame, FOLD + 26, 26, ease.backOut);
  const move = prog(frame, HIT, 40, ease.out);
  const tx = mix(W / 2, 430, move);
  const top = mix(H / 2 - 330, 196, move);
  const since = Math.max(0, frame - HIT);
  const swing = -5 * move + Math.exp(-since / 60) * Math.sin(since / 11) * 9 * (since > 0 ? 1 : 0) + Math.sin(frame / 38) * 1.2 * move;

  // Barcode slot (ticket space) and audiogram strip (screen space).
  const code = { x: 62, w: TK.w - 124, y: 594 };
  const gram = { x: 800, w: 1000, y: 896 };
  const played = prog(frame, HIT + 30, END - HIT - 60, ease.linear);

  const len = p.title.length;
  const longest = Math.max(...p.title.split(' ').map((w) => w.length));
  const wide = p.font === 'dela' || p.font === 'unbounded' ? 0.74 : 0.6;
  const TITLE = Math.min(len > 40 ? 84 : len > 23 ? 108 : 154, 1000 / (longest * wide));
  const titleStyle = { ...displayFace(p.font), fontSize: TITLE, lineHeight: 1, letterSpacing: '-0.02em', textWrap: 'balance' as const };
  const print = p.background;
  const drift = frame * 0.5 + (1 - prog(frame, HIT, 80, ease.out)) * 500;

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, color: p.textColor, overflow: 'hidden' }}>
      <Backdrop
        base={p.background}
        frame={frame}
        grid={false}
        lift={hexA(p.accent, 0.1 + lit * 0.06)}
        glows={[
          { x: 430, y: 520, size: 1500, color: hexA(p.accent, 0.8), opacity: lit * (0.6 + 0.08 * Math.sin(frame / 30)) },
          { x: 1650, y: 1080, size: 1500, color: hexA(p.accent2, 0.6), opacity: lit * 0.5 },
          { x: W / 2, y: H / 2, size: 1300, color: hexA(p.accent, 0.5), opacity: (1 - lit) * 0.5 * prog(frame, 0, 40) },
        ]}
        grain={0}
        vignette={0.3}
      />

      <AbsoluteFill style={{ scale: String(push), translate: `${shake}px ${shake * 0.6}px`, opacity: 1 - prog(frame, END - 14, 13, ease.in) }}>
        {/* cloakroom rail: coats glide past behind everything once the lights are on */}
        <svg width={W} height={H} style={{ position: 'absolute', inset: 0, opacity: lit * (1 - out) * 0.95 }}>
          <defs>
            <filter id="ei-soft" x="-40%" y="-20%" width="180%" height="140%">
              <feGaussianBlur stdDeviation="26" />
            </filter>
            <linearGradient id="ei-shade" x1="0" x2="1">
              <stop offset="0" stopColor={p.background} stopOpacity="0" />
              <stop offset="0.34" stopColor={p.background} stopOpacity="0.35" />
              <stop offset="0.5" stopColor={p.background} stopOpacity="0.74" />
              <stop offset="0.86" stopColor={p.background} stopOpacity="0.62" />
              <stop offset="1" stopColor={p.background} stopOpacity="0.25" />
            </linearGradient>
          </defs>
          <g transform="translate(0 118)">
            {Array.from({ length: 23 }, (_, i) => {
              const span = 23 * 104;
              const x = ((((i * 104 - drift) % span) + span) % span) - 160;
              return <Coat key={i} x={x} i={i} p={p} />;
            })}
          </g>
          <rect width={W} height={H} fill="url(#ei-shade)" />
          <rect x={-20} y={106} width={W + 40} height={20} fill={hexA(p.textColor, 0.75)} />
          <rect x={-20} y={117} width={W + 40} height={9} fill={hexA(p.background, 0.55)} />
          {/* club beams, sweeping slowly */}
          <g filter="url(#ei-soft)" style={{ mixBlendMode: 'screen' }}>
            {[
              [300, 10, p.accent, 0.42],
              [760, -16, p.accent2, 0.36],
              [1300, 14, p.accent, 0.34],
              [1760, -12, p.accent2, 0.36],
            ].map(([x, a, c, o], i) => {
              const ang = Number(a) + Math.sin(frame / 46 + i * 1.7) * 9;
              const d = Math.tan((ang * Math.PI) / 180) * 1300;
              return <polygon key={i} points={`${Number(x) - 8},-40 ${Number(x) + 8},-40 ${Number(x) + d + 170},1260 ${Number(x) + d - 170},1260`} fill={String(c)} opacity={Number(o)} />;
            })}
          </g>
        </svg>
        <Dust frame={frame} width={W} height={H} count={46} color={p.accent2} seed={5} speed={0.9} opacity={0.4 * lit} maxSize={6} />
        <Streaks frame={frame} start={HIT} dur={42} direction="out" count={150} width={W} height={H} cx={W / 2} cy={H / 2} seed={9} color={p.accent} highlight={p.textColor} />

        {/* recording label while the lights are still off */}
        <div style={{ position: 'absolute', left: 0, width: W, top: 170, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 22, fontFamily: FONTS.chakra, fontWeight: 700, fontSize: 44, letterSpacing: '0.24em', textTransform: 'uppercase', color: hexA(p.textColor, 0.8), opacity: prog(frame, 6, 18) * (1 - prog(frame, FOLD + 8, 16, ease.in)) }}>
          <span style={{ width: 24, height: 24, borderRadius: 12, background: p.accent2, boxShadow: `0 0 26px ${p.accent2}`, opacity: Math.floor(frame / 15) % 2 ? 0.35 : 1 }} />
          Recording {`00:0${Math.floor(frame / 60)}.${String(Math.floor(((frame % 60) / 60) * 100)).padStart(2, '0')}`}
        </div>

        {/* the ticket */}
        {frame > FOLD + 24 && (
          <div style={{ position: 'absolute', left: tx - TK.w / 2, top, width: TK.w, height: TK.h, transformOrigin: `50% ${mix(80, -7, move)}%`, rotate: `${swing}deg`, scale: `${mix(0.4, 1, pop) * mix(0.9, 1.06, move)}`, opacity: clamp(pop * 2) * (1 - out) }}>
            <svg width={TK.w} height={TK.h} style={{ position: 'absolute', overflow: 'visible' }}>
              <path d={`M220,46 C212,-10 230,-40 220,${mix(46, -76, move)}`} fill="none" stroke={p.textColor} strokeWidth={5} />
              <path d={ticketPath} transform="translate(20 24)" fill="#05000A" opacity={0.5} />
              <path d={ticketPath} fill={p.ticket} />
              <path d={`M130,0 H200 L110,730 H0 V${TK.tear + 26} A26,26 0 0 0 0,${TK.tear - 26} V92 Z`} fill="#fff" opacity={0.14} />
              <circle cx={220} cy={48} r={20} fill={print} />
              <line x1={48} x2={392} y1={TK.tear} y2={TK.tear} stroke={print} strokeWidth={6} strokeDasharray="16 14" />
              {/* the printed barcode stays behind when the bars fly out */}
              {frame >= HIT &&
                Array.from({ length: N / 2 }, (_, i) => {
                  const h = 40 + 118 * rand(i * 2.9 + 3) * Math.sin(((i + 1) / (N / 2 + 1)) * Math.PI) ** 0.6;
                  return <rect key={i} x={code.x + (i / (N / 2)) * code.w} y={code.y - h / 2} width={i % 3 ? 5 : 8} height={h} fill={print} />;
                })}
            </svg>
            <div style={{ position: 'absolute', top: 92, width: '100%', textAlign: 'center', fontFamily: FONTS.chakra, fontWeight: 700, fontSize: p.show.length > 14 ? 26 : 34, letterSpacing: '0.16em', textTransform: 'uppercase', color: print }}>{p.show}</div>
            {p.photo ? (
              <>
                <div style={{ position: 'absolute', left: 48, right: 48, top: 146, height: 220, overflow: 'hidden', background: print }}>
                  <Img src={p.photo} style={{ width: '100%', height: '100%', objectFit: 'cover', scale: String(mix(1.12, 1, prog(frame, HIT, 180))) }} />
                </div>
                <div style={{ position: 'absolute', top: 366, width: '100%', textAlign: 'center', fontFamily: FONTS.dela, fontSize: 60, lineHeight: 1.3, color: print }}>{p.number}</div>
              </>
            ) : (
              <>
                <div style={{ position: 'absolute', top: 146, width: '100%', textAlign: 'center', fontFamily: FONTS.dela, fontSize: 150 * Math.min(1, 3 / Math.max(3, p.number.length)), lineHeight: 1.36, letterSpacing: '-0.02em', color: print }}>{p.number}</div>
                <div style={{ position: 'absolute', top: 372, width: '100%', textAlign: 'center', fontFamily: FONTS.chakra, fontWeight: 700, fontSize: 38, letterSpacing: '0.12em', textTransform: 'uppercase', color: print }}>{p.length}</div>
              </>
            )}
          </div>
        )}

        {/* one set of bars, three lives: live wave → barcode → audiogram */}
        <svg width={W} height={H} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
          {Array.from({ length: N }, (_, i) => {
            const c = (i + 0.5) / N;
            const on = prog(frame, 2 + Math.abs(c - 0.5) * 50, 26, ease.out);
            const env = Math.sin(c * Math.PI) ** 0.7;
            const v = voice(i, frame);
            const x0 = c * W;
            const h0 = (10 + 460 * env * v) * on;
            const x1 = W / 2 - TK.w / 2 + code.x + c * code.w;
            const y1 = H / 2 - 330 + code.y;
            const h1 = 40 + 118 * rand(Math.floor(i / 2) * 2.9 + 3) * Math.sin(((Math.floor(i / 2) + 1) / (N / 2 + 1)) * Math.PI) ** 0.6;
            const f = prog(frame, FOLD + Math.abs(c - 0.5) * 16, T.beats(1.2), ease.inOut);
            const x2 = gram.x + c * gram.w;
            const g = prog(frame, HIT + (1 - c) * 14, 38, ease.out);
            const h2 = (14 + 118 * v * (0.55 + 0.45 * env)) * (1 - out);
            const x = mix(mix(x0, x1, f), x2, g);
            const y = mix(mix(H / 2, y1, f), gram.y, g) - Math.sin(g * Math.PI) * 60;
            const h = mix(mix(h0, h1, f), h2, g);
            const w = mix(mix(12, 5, f), 9, g);
            const isPlayed = c < played;
            const dark = fold > 0.72 && frame < HIT + 2;
            const fill = dark ? print : frame < HIT ? lerpHex(i % 5 === 0 ? p.accent2 : p.accent, p.textColor, v * 0.35) : isPlayed ? p.accent2 : p.textColor;
            return <rect key={i} x={x - w / 2} y={y - h / 2} width={w} height={h} rx={w / 2} fill={fill} opacity={frame >= HIT && !isPlayed ? mix(1, 0.5, g) * (1 - out) : 1 - out} />;
          })}
          {/* playhead */}
          {frame > HIT + 24 && (
            <g opacity={prog(frame, HIT + 24, 16) * (1 - out)}>
              <line x1={gram.x + played * gram.w} x2={gram.x + played * gram.w} y1={gram.y - 82} y2={gram.y + 82} stroke={p.ticket} strokeWidth={5} strokeLinecap="round" />
              <circle cx={gram.x + played * gram.w} cy={gram.y - 82} r={11} fill={p.ticket} />
            </g>
          )}
        </svg>

        {/* copy */}
        {frame >= HIT - 2 && (
          <div style={{ position: 'absolute', left: 800, width: 1010, top: 158, height: 624, display: 'flex', flexDirection: 'column', justifyContent: 'center', opacity: 1 - out, translate: `${out * -30}px 0` }}>
            <div style={{ fontFamily: FONTS.chakra, fontWeight: 700, fontSize: 44, letterSpacing: '0.14em', textTransform: 'uppercase', color: lerpHex(p.accent2, p.textColor, 0.25), opacity: prog(frame, HIT + 14, 18), translate: `${mix(-30, 0, prog(frame, HIT + 14, 26))}px 0` }}>
              {p.show} <span style={{ opacity: 0.6 }}>/</span> {p.episode}
            </div>
            <div style={{ position: 'relative', marginTop: 20 }}>
              <SweepReveal frame={frame} start={HIT} dur={24} blur={20} scaleFrom={1.16} style={titleStyle}>
                <span style={{ textShadow: `7px 7px 0 ${p.accent}` }}>{p.title}</span>
              </SweepReveal>
              <Glint frame={frame} start={T.bars(2) + T.beats(2)} dur={46} style={{ ...titleStyle, position: 'absolute', inset: 0 }}>
                {p.title}
              </Glint>
            </div>
            <WordsIn text={p.guest} frame={frame} start={HIT + T.beats(1.5)} stagger={3} style={{ marginTop: 30, fontFamily: FONTS.familjen, fontWeight: 500, fontSize: 50, lineHeight: 1.2 }} />
          </div>
        )}
      </AbsoluteFill>

      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 50%, ${hexA('#FFF4FF', flash * 0.85)} 0%, ${hexA(p.accent, flash * 0.6)} 35%, transparent 80%)`, mixBlendMode: 'screen', pointerEvents: 'none' }} />
      <FilmOverlay grain={0.06} vignette={0.5} frame={frame} />
    </AbsoluteFill>
  );
}
