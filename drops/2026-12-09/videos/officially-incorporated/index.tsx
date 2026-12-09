import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, font, image, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, Dust, FilmOverlay, Glint, Streaks, SweepReveal, WordsIn, clamp, displayFace, ease, hexA, keys, mix, prog, rand, tempo, typed } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Officially Incorporated',
  category: 'milestone',
  description: 'The "we\'re officially a company" post: a certificate builds itself, an acid seal slams down on the beat with a flash and ink splatter, INCORPORATED stamps in, then entity and filing-date chips and a sign-off.',
  tags: ['milestone', 'incorporation', 'announcement', 'founders', 'social', 'square'],
};

// 60 fps on a 120 BPM grid: beat = 30 frames, bar = 120. 4 bars = 8 s.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1080, height: 1080, fps: FPS, durationInFrames: T.bars(4) };

export const schema = z.object({
  company: text('Company name').default('Acme Robotics, Inc.'),
  stampWord: text('Stamp word').default('INCORPORATED'),
  docTitle: text('Document title').default('certificate of incorporation'),
  clause: text('Clause').default('is duly incorporated under the laws of the State of Delaware.'),
  fileNo: text('File number').default('de file no. 7741902'),
  chip1: text('Chip 1').default('delaware c-corp'),
  chip2: text('Chip 2').default('filed dec 9, 2026'),
  signoff: text('Sign-off').default('Day one. Now we build.'),
  brand: text('Corner label').default('day 001'),
  logo: image('Company logo (optional)').default(''),
  font: font('Display font').default('syne'),
  background: color().default('#0B0B0B'),
  paper: color('Certificate paper').default('#F0FFE0'),
  accent: color('Stamp ink').default('#C6FF00'),
  accent2: color('Overprint').default('#FF00E5'),
  textColor: color('Text').default('#F0FFE0'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  llc: { company: 'Field Notes Studio LLC', stampWord: 'OFFICIAL', docTitle: 'articles of organization', clause: 'is organized as a limited liability company in the State of Wyoming.', fileNo: 'wy file no. 2026-001184', chip1: 'wyoming llc' },
  riso: { background: '#F4EFE6', paper: '#FFFFFF', accent: '#FF48B0', accent2: '#0078BF', textColor: '#1F2A6B' },
  notary: { font: 'instrument', background: '#0D0D0F', paper: '#F3EDE2', accent: '#C9A45C', accent2: '#E3173E', textColor: '#F3EDE2', stampWord: 'Official' },
};

type P = z.infer<typeof schema>;

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 140;
};

/** Split a name at the word boundary that makes the two lines most even. */
function balance(s: string): string[] {
  const w = s.split(' ');
  if (w.length < 2) return [s];
  let best = [s, ''];
  let score = Infinity;
  for (let i = 1; i < w.length; i++) {
    const a = w.slice(0, i).join(' '), b = w.slice(i).join(' ');
    const m = Math.max(a.length, b.length);
    if (m < score) [score, best] = [m, [a, b]];
  }
  return best;
}

function Seal({ size, ink, id }: { size: number; ink: string; id: string }) {
  return (
    <svg viewBox="0 0 200 200" width={size} height={size} style={{ overflow: 'visible', display: 'block' }}>
      <defs>
        <path id={`${id}-arc`} d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" />
        <filter id={`${id}-ink`} x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={4} result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale={3} />
        </filter>
      </defs>
      <g filter={`url(#${id}-ink)`} fill="none" stroke={ink}>
        <circle cx={100} cy={100} r={95} strokeWidth={6} />
        <circle cx={100} cy={100} r={62} strokeWidth={3} />
        <text fill={ink} stroke="none" style={{ fontFamily: FONTS.majormono, fontSize: 17, letterSpacing: 2.2 }}>
          <textPath href={`#${id}-arc`}>stampwell · filed · approved · stampwell · filed · approved ·</textPath>
        </text>
        <path d="M70 96 l20 20 l42 -44" strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />
        <text x={100} y={146} textAnchor="middle" fill={ink} stroke="none" style={{ fontFamily: FONTS.syne, fontWeight: 800, fontSize: 21, letterSpacing: 3 }}>
          FILED
        </text>
      </g>
    </svg>
  );
}

function Chip({ label, frame, at, p, dark }: { label: string; frame: number; at: number; p: P; dark: boolean }) {
  if (!label) return null;
  const t = prog(frame, at, 22, ease.backOut);
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: '14px 20px',
        fontFamily: FONTS.majormono,
        fontSize: 30,
        letterSpacing: '0.02em',
        whiteSpace: 'nowrap',
        color: p.textColor,
        background: dark ? '#1A1A1A' : '#FFFFFF',
        border: `2px solid ${hexA(p.textColor, dark ? 0.25 : 0.85)}`,
        boxShadow: `8px 8px 0 ${p.accent2}`,
        scale: String(mix(0.6, 1, t)),
        opacity: clamp(prog(frame, at, 8)),
        translate: `0 ${mix(30, 0, t)}px`,
      }}
    >
      <span style={{ width: 16, height: 16, borderRadius: '50%', background: dark ? p.accent : p.accent2 }} />
      {label}
    </div>
  );
}

export default function OfficiallyIncorporated(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const dark = isDark(p.background);
  const ink = '#1A1A1A';
  const end = video.durationInFrames;

  const HIT = T.bars(1); // seal lands on the downbeat of bar 2
  const flash = keys(frame, [HIT - 1, HIT + 2, HIT + 30], [0, 1, 0], [ease.out, ease.outSoft]);
  const shakeAmt = Math.max(0, 1 - (frame - HIT) / 16) * (frame >= HIT ? 1 : 0);
  const shake = [Math.sin(frame * 2.1) * 14 * shakeAmt, Math.cos(frame * 2.7) * 10 * shakeAmt];
  const push = mix(1, 1.05, prog(frame, 0, end, ease.inOutSoft));
  const outro = prog(frame, end - 30, 30, ease.in);

  // Certificate card
  const cardIn = prog(frame, 0, 34, ease.out);
  const card = { x: 110, y: 160, w: 860, h: 500 };
  // Syne 800 runs ~0.86em per character: fit one line, else balance onto two.
  const EM = p.font === 'instrument' ? 0.42 : 0.86;
  const oneLine = Math.min(84, 740 / (p.company.length * EM));
  const twoLines = oneLine < 66;
  const nameLines = twoLines ? balance(p.company) : [p.company];
  const nameSize = twoLines ? Math.min(80, 740 / (Math.max(...nameLines.map((l) => l.length)) * EM)) : oneLine;
  const nameTop = 140;
  const clauseTop = nameTop + nameLines.length * nameSize * 1.02 + 18;
  // Seal position (centre) — overlapping the card's lower-right corner.
  const sx = card.x + card.w - 130;
  const sy = card.y + card.h - 70;
  const sealT = prog(frame, HIT - 12, 12, ease.in);
  const sealScale = frame < HIT ? mix(2.6, 1, sealT) : 1 - 0.04 * Math.sin(Math.min(1, (frame - HIT) / 10) * Math.PI);
  const shock = prog(frame, HIT, 46, ease.out);
  const SEAL = 300;

  const word = p.stampWord;
  const wordSize = Math.min(150, 930 / Math.max(5, word.length * (p.font === 'instrument' ? 0.5 : 1.04)));
  const wordT = prog(frame, HIT + 4, 18, ease.backOut);
  const chipsOut = prog(frame, T.bars(3) - 20, 20, ease.in);

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, color: p.textColor }}>
      <Backdrop
        base={p.background}
        frame={frame}
        grid={{ opacity: dark ? 0.08 : 0.14, size: 40, y: -frame * 0.15, color: dark ? '240,255,224' : '20,20,20' }}
        glows={[
          { x: sx, y: sy, size: mix(500, 1300, prog(frame, HIT, 60)), color: hexA(p.accent, dark ? 0.35 : 0.25), opacity: frame < HIT ? 0.3 : 0.85 },
          { x: 120, y: 980, size: 1100, color: hexA(p.accent2, dark ? 0.32 : 0.16), opacity: 0.6 + 0.25 * Math.sin(frame / 40) },
        ]}
        grain={0}
        vignette={dark ? 0.5 : 0.1}
      />

      <AbsoluteFill style={{ scale: String(push * mix(1, 0.96, outro)), translate: `${shake[0]}px ${shake[1]}px`, opacity: 1 - outro, filter: outro > 0 ? `blur(${outro * 10}px)` : undefined }}>
        <Dust frame={frame} width={W} height={H} count={40} color={p.accent} seed={9} opacity={dark ? 0.35 : 0.5} speed={0.8} />

        {/* header labels */}
        <div style={{ position: 'absolute', left: 110, top: 96, fontFamily: FONTS.majormono, fontSize: 34, letterSpacing: '0.14em', color: dark ? p.accent : p.textColor, opacity: prog(frame, 6, 20) }}>
          {typed(frame, 6, FPS, 28, p.fileNo)}
        </div>
        <div style={{ position: 'absolute', right: 110, top: 96, fontFamily: FONTS.majormono, fontSize: 34, letterSpacing: '0.14em', color: p.textColor, opacity: prog(frame, 14, 20) }}>
          {p.brand}
        </div>

        {/* overprint block behind the card */}
        <div style={{ position: 'absolute', left: card.x + 22, top: card.y + 24, width: card.w, height: card.h, background: p.accent2, mixBlendMode: dark ? 'screen' : 'multiply', rotate: '2.5deg', opacity: cardIn * 0.9, translate: `0 ${mix(60, 0, prog(frame, 6, 34))}px` }} />

        {/* the certificate */}
        <div
          style={{
            position: 'absolute',
            left: card.x,
            top: card.y,
            width: card.w,
            height: card.h,
            background: p.paper,
            color: ink,
            rotate: '-1.5deg',
            boxShadow: `0 30px 80px rgba(0,0,0,${dark ? 0.55 : 0.2})`,
            opacity: clamp(cardIn * 1.4),
            translate: `0 ${mix(80, 0, cardIn)}px`,
            filter: cardIn < 1 ? `blur(${(1 - cardIn) * 14}px)` : undefined,
            overflow: 'hidden',
          }}
        >
          <div style={{ position: 'absolute', inset: 18, border: `3px solid ${ink}` }} />
          <div style={{ position: 'absolute', inset: 28, border: `5px dotted ${hexA(ink, 0.45)}` }} />
          {p.logo && <Img src={p.logo} style={{ position: 'absolute', left: 64, top: 60, width: 84, height: 84, objectFit: 'contain', opacity: prog(frame, 20, 20) }} />}
          <div style={{ position: 'absolute', left: 60, right: 60, top: 52, textAlign: 'center', fontFamily: FONTS.majormono, fontSize: 28, letterSpacing: '0.1em', whiteSpace: 'nowrap' }}>
            {typed(frame, 14, FPS, 40, p.docTitle)}
          </div>
          <div style={{ position: 'absolute', left: 60, right: 60, top: 96, textAlign: 'center', fontFamily: FONTS.bricolage, fontSize: 28, opacity: 0.7 * prog(frame, 40, 20) }}>This certifies that</div>
          <SweepReveal frame={frame} start={T.beats(1.5)} dur={34} style={{ position: 'absolute', left: 50, right: 50, top: nameTop, textAlign: 'center' }}>
            {nameLines.map((l, i) => (
              <div key={i} style={{ ...displayFace(p.font), fontSize: nameSize, letterSpacing: '-0.03em', lineHeight: 1.02, whiteSpace: 'nowrap' }}>
                {l}
              </div>
            ))}
          </SweepReveal>
          <div style={{ position: 'absolute', left: 90, right: 230, top: clauseTop, textAlign: 'left', fontFamily: FONTS.bricolage, fontSize: 28, lineHeight: 1.3, opacity: 0.75 * prog(frame, T.beats(2.5), 20) }}>{p.clause}</div>
          {/* signature draws itself */}
          <svg viewBox="0 0 300 70" width={300} height={70} style={{ position: 'absolute', left: 70, top: card.h - 118 }}>
            <path
              d="M6 52 C 30 6, 44 6, 44 40 S 70 62, 86 30 S 110 14, 116 42 S 146 58, 162 34 S 200 24, 240 38 L 292 30"
              fill="none"
              stroke={ink}
              strokeWidth={3.5}
              strokeLinecap="round"
              pathLength={1}
              strokeDasharray={1}
              strokeDashoffset={1 - prog(frame, T.beats(2), 40, ease.inOutSoft)}
            />
          </svg>
          <div style={{ position: 'absolute', left: 70, top: card.h - 50, width: 300, borderTop: `2px solid ${ink}` }} />
        </div>

        {/* shockwave from the seal's rim */}
        <svg style={{ position: 'absolute', inset: 0 }} width={W} height={H}>
          <circle cx={sx} cy={sy} r={SEAL * 0.55 + shock * 520} fill="none" stroke={p.accent} strokeWidth={mix(10, 1, shock)} opacity={frame >= HIT ? (1 - shock) * 0.8 : 0} />
          {/* ink splatter */}
          {frame >= HIT &&
            Array.from({ length: 22 }, (_, i) => {
              const a = rand(i * 4.1) * Math.PI * 2;
              const d = SEAL * 0.52 + prog(frame, HIT, 18 + rand(i) * 10, ease.out) * (40 + rand(i * 2.3) * 140);
              const r = 3 + rand(i * 7.7) * 9;
              return <circle key={i} cx={sx + Math.cos(a) * d} cy={sy + Math.sin(a) * d} r={r} fill={i % 4 === 0 ? p.accent2 : p.accent} opacity={0.9} />;
            })}
        </svg>
        <Streaks frame={frame} start={HIT} dur={40} direction="out" count={110} width={W} height={H} cx={sx} cy={sy} seed={7} color={p.accent} highlight={dark ? '#ffffff' : p.accent2} intensity={dark ? 1 : 0.6} />

        {/* the seal: overprint ghost + acid seal, slamming in */}
        {frame >= HIT - 12 && (
          <>
            <div style={{ position: 'absolute', left: sx - SEAL / 2 + 8, top: sy - SEAL / 2 + 6, rotate: '-14deg', scale: String(sealScale), mixBlendMode: dark ? 'screen' : 'multiply', opacity: frame >= HIT ? 0.85 : 0 }}>
              <Seal size={SEAL} ink={p.accent2} id="oi-b" />
            </div>
            <div style={{ position: 'absolute', left: sx - SEAL / 2, top: sy - SEAL / 2, rotate: '-14deg', scale: String(sealScale), opacity: clamp(sealT * 1.5), filter: `drop-shadow(0 0 18px ${hexA(p.accent, dark ? 0.6 : 0)})` }}>
              <Seal size={SEAL} ink={p.accent} id="oi-a" />
            </div>
          </>
        )}

        {/* STAMP WORD — offset overprint + solid, then a glint on bar 3 */}
        {frame >= HIT + 4 && (
          <div style={{ position: 'absolute', left: 0, width: W, top: 716, display: 'flex', justifyContent: 'center', rotate: '-4deg', scale: String(mix(1.35, 1, wordT)), opacity: clamp(wordT * 2) }}>
            <div style={{ position: 'relative' }}>
              <div style={{ ...displayFace(p.font), fontSize: wordSize, lineHeight: 1, letterSpacing: '-0.02em', color: p.accent2, position: 'absolute', left: 7, top: 7, mixBlendMode: dark ? 'screen' : 'multiply' }}>{word}</div>
              <div style={{ ...displayFace(p.font), fontSize: wordSize, lineHeight: 1, letterSpacing: '-0.02em', color: dark ? p.accent : p.textColor, position: 'relative' }}>{word}</div>
              <Glint frame={frame} start={T.bars(2) + 10} dur={44} style={{ ...displayFace(p.font), fontSize: wordSize, lineHeight: 1, letterSpacing: '-0.02em', position: 'absolute', inset: 0 }}>
                {word}
              </Glint>
            </div>
          </div>
        )}

        {/* chips on beats, then the sign-off replaces them */}
        <div style={{ position: 'absolute', left: 0, width: W, top: 872, display: 'flex', justifyContent: 'center', gap: 24, opacity: 1 - chipsOut, translate: `0 ${-chipsOut * 20}px` }}>
          <Chip label={p.chip1} frame={frame} at={HIT + T.beats(2)} p={p} dark={dark} />
          <Chip label={p.chip2} frame={frame} at={HIT + T.beats(3)} p={p} dark={dark} />
        </div>
        <WordsIn
          text={p.signoff}
          frame={frame}
          start={T.bars(3)}
          stagger={5}
          style={{ position: 'absolute', left: 80, width: W - 160, top: 868, justifyContent: 'center', fontFamily: FONTS.bricolage, fontWeight: 800, fontSize: 56, letterSpacing: '-0.02em' }}
        />
      </AbsoluteFill>

      <AbsoluteFill style={{ background: `radial-gradient(circle at ${(sx / W) * 100}% ${(sy / H) * 100}%, ${hexA('#ffffff', flash * (dark ? 0.9 : 0.6))} 0%, ${hexA(p.accent, flash * 0.6)} 25%, transparent 60%)`, mixBlendMode: 'screen' }} />
      <FilmOverlay grain={0.06} vignette={dark ? 0.4 : 0.1} frame={frame} />
    </AbsoluteFill>
  );
}
