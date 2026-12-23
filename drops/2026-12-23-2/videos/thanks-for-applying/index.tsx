import { AbsoluteFill, Img, useCurrentFrame } from 'remotion';
import { z } from 'zod';
import { color, font, image, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, FilmOverlay, SweepReveal, WordsIn, bezierPoint, clamp, displayFace, ease, hexA, keys, mix, prog, rand, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Thanks for Applying',
  category: 'thank-you',
  description: 'Square thank-you a recruiter sends after an application or interview: "Thank you," rises, the candidate’s name sweeps in, a paper plane loops past and a citrus seal pops with the recruiter’s photo and signature.',
  tags: ['thank you', 'candidate', 'recruiting', 'email', 'hiring', 'square'],
};

// 60 fps, 120 BPM: beat = 30 frames, bar = 120. 3.5 bars = 7 s.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1080, height: 1080, fps: FPS, durationInFrames: T.beats(14) };

export const schema = z.object({
  eyebrow: text().default('Interview · Senior iOS Engineer'),
  thanks: text('Greeting').default('Thank you,'),
  name: text('Candidate name').default('Maya.'),
  message: textarea().default('We loved meeting you. Expect an update from us by Fri 9 Jan.'),
  signature: text('Signature').default('— Inês Rocha, People Team'),
  url: text('Footer').default('pomelo.work/careers'),
  initials: text('Initials (no photo)').default('IR'),
  photo: image('Recruiter photo (optional)').default(''),
  seal: text('Seal rim text').default('POMELO · PEOPLE TEAM · '),
  font: font('Headline font').default('gloock'),
  background: color().default('#FFF8E1'),
  surface: color('Paper').default('#FFE9A8'),
  ink: color('Ink').default('#1C2B1A'),
  accent: color('Citrus').default('#FF7A00'),
  accent2: color('Leaf').default('#2BB24C'),
  pop: color('Pop').default('#FF3D7F'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  memphis: { background: '#FFF6E9', surface: '#FFE3D3', ink: '#1A1A2E', accent: '#FF6F91', accent2: '#00B3A4', pop: '#FFC93C', name: 'Jonas.', eyebrow: 'Application received' },
  matcha: { background: '#EEF1E6', surface: '#DCE3CC', ink: '#1E2A1A', accent: '#6A8D3A', accent2: '#C9A227', pop: '#E85D3F', thanks: 'Obrigada,', name: 'Rui.', message: 'Thanks for spending your afternoon with the design team. We’ll be in touch this week.' },
  'ink-gold': { background: '#0D0D0F', surface: '#1C1C20', ink: '#F3EDE2', accent: '#C9A45C', accent2: '#6E6A62', pop: '#E8D9B5', eyebrow: 'Welcome aboard', thanks: 'Welcome,', name: 'Priya.', message: 'Your offer is signed. Day one is Mon 2 Feb, coffee is on us.' },
};

type P = z.infer<typeof schema>;

const W = 1080;
const H = 1080;
const SEAL = { cx: 880, cy: 862, r: 126 };

function Seal({ frame, p, start }: { frame: number; p: P; start: number }) {
  const { cx, cy, r } = SEAL;
  const t = prog(frame, start, 26, ease.backOut);
  if (frame < start) return null;
  const rimW = r * 0.24;
  const inner = r - rimW;
  const textR = r - rimW / 2;
  const fs = rimW * 0.46;
  const circ = 2 * Math.PI * textR;
  const unit = Math.max(1, p.seal.length) * fs * 0.66;
  const rim = p.seal.repeat(Math.max(1, Math.round(circ / unit)));
  const spin = frame * 0.2;
  const dark = parseInt(p.background.slice(1, 3), 16) < 90;
  return (
    <div style={{ position: 'absolute', left: cx - r - 20, top: cy - r - 20, width: (r + 20) * 2, height: (r + 20) * 2, scale: String(t), rotate: `${mix(-30, 0, t)}deg` }}>
      <svg width={(r + 20) * 2} height={(r + 20) * 2} style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <path id="ty-rim" d={`M ${r + 20 - textR} ${r + 20} a ${textR} ${textR} 0 1 1 ${textR * 2} 0 a ${textR} ${textR} 0 1 1 ${-textR * 2} 0`} />
        </defs>
        <circle cx={r + 30} cy={r + 30} r={r} fill={p.ink} />
        <circle cx={r + 20} cy={r + 20} r={r} fill={p.accent} stroke={p.ink} strokeWidth={4} />
        <g transform={`rotate(${spin} ${r + 20} ${r + 20})`}>
          <text fontFamily={FONTS.spacemono} fontWeight={700} fontSize={fs} fill={dark ? p.background : '#FFF8E1'} dominantBaseline="central">
            <textPath href="#ty-rim" textLength={circ * 0.985} lengthAdjust="spacing">
              {rim}
            </textPath>
          </text>
        </g>
        <circle cx={r + 20} cy={r + 20} r={inner} fill={p.surface} stroke={p.ink} strokeWidth={4} />
      </svg>
      {p.photo ? (
        <Img src={p.photo} style={{ position: 'absolute', left: 20 + rimW + 2, top: 20 + rimW + 2, width: inner * 2 - 4, height: inner * 2 - 4, borderRadius: '50%', objectFit: 'cover' }} />
      ) : (
        <div style={{ position: 'absolute', left: 20 + rimW, top: 20 + rimW, width: inner * 2, height: inner * 2, display: 'grid', placeItems: 'center', ...displayFace(p.font), fontSize: inner * 0.9, color: p.ink, letterSpacing: '-0.03em' }}>{p.initials}</div>
      )}
    </div>
  );
}

/** Paper plane on a looping bezier, leaving a dashed trail. */
function Plane({ frame, p, start, dur }: { frame: number; p: P; start: number; dur: number }) {
  const u = prog(frame, start, dur, ease.inOutSoft);
  if (frame < start || frame > start + dur + 40) return null;
  const path: [[number, number], [number, number], [number, number], [number, number]] = [[-120, 1010], [420, 740], [700, 1030], [1220, 790]];
  const [x, y] = bezierPoint(u, ...path);
  const [x2, y2] = bezierPoint(Math.min(1, u + 0.01), ...path);
  const ang = (Math.atan2(y2 - y, x2 - x) * 180) / Math.PI;
  const trailFade = 1 - prog(frame, start + dur, 40, ease.in);
  const pts = Array.from({ length: 60 }, (_, i) => bezierPoint((i / 59) * u, ...path));
  const d = pts.map(([a, b], i) => `${i ? 'L' : 'M'}${a.toFixed(1)} ${b.toFixed(1)}`).join(' ');
  return (
    <svg width={W} height={H} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
      <path d={d} fill="none" stroke={p.accent} strokeWidth={5} strokeDasharray="14 16" strokeLinecap="round" opacity={0.8 * trailFade} />
      {u < 1 && (
        <g transform={`translate(${x} ${y}) rotate(${ang}) scale(1.25)`}>
          <polygon points="46,0 -34,-30 -14,4" fill={p.ink} transform="translate(5 5)" />
          <polygon points="46,0 -34,-30 -14,4" fill={p.surface} stroke={p.ink} strokeWidth={3} strokeLinejoin="round" />
          <polygon points="46,0 -14,4 -26,26" fill={p.accent} stroke={p.ink} strokeWidth={3} strokeLinejoin="round" />
        </g>
      )}
    </svg>
  );
}

/** Citrus confetti burst with drag and terminal velocity: arcs up, hangs, drifts down. */
function Burst({ frame, p, start }: { frame: number; p: P; start: number }) {
  if (frame < start) return null;
  const t = (frame - start) / FPS;
  const k = 2.6;
  const vt = 150; // terminal fall speed px/s
  return (
    <>
      {Array.from({ length: 34 }, (_, i) => {
        const r = (s: number) => rand(i * 5.3 + s);
        const a = -Math.PI / 2 + (r(1) - 0.62) * 2.1;
        const sp = 900 + r(2) * 900;
        const vx = Math.cos(a) * sp;
        const vy = Math.sin(a) * sp;
        const e = (1 - Math.exp(-k * t)) / k;
        const x = SEAL.cx + vx * e + Math.sin(t * 3 + r(3) * 6) * 18;
        const y = SEAL.cy + vt * t + (vy - vt) * e;
        const s = 12 + r(4) * 14;
        const c = [p.accent, p.accent2, p.pop, p.surface][i % 4];
        return <div key={i} style={{ position: 'absolute', left: x, top: y, width: s, height: i % 2 ? s * 0.5 : s, borderRadius: i % 2 ? 3 : '50%', background: c, border: `2px solid ${hexA(p.ink, 0.5)}`, rotate: `${t * 360 * (r(5) - 0.5) * 3}deg`, opacity: clamp(3.5 - t * 0.6) }} />;
      })}
    </>
  );
}

export default function ThanksForApplying(p: P) {
  const frame = useCurrentFrame();
  const end = video.durationInFrames;

  const THANKS = T.beats(1);
  const NAME = T.beats(2);
  const MSG = T.beats(3.5);
  const PLANE = T.beats(4.5);
  const POP = T.beats(8);
  const SIGN = T.beats(9);

  const outro = prog(frame, end - 30, 30, ease.in);
  const push = mix(1, 1.04, prog(frame, 0, end, ease.inOutSoft));
  const flash = keys(frame, [POP - 2, POP + 3, POP + 30], [0, 1, 0], [ease.out, ease.outSoft]);
  const ring = prog(frame, POP, 44, ease.out);
  const dark = parseInt(p.background.slice(1, 3), 16) < 90;
  const NAME_SIZE = p.name.length > 9 ? 150 : 200;

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, color: p.ink }}>
      <Backdrop
        base={p.background}
        frame={frame}
        grid={{ opacity: dark ? 0.08 : 0.14, size: 40, y: -frame * 0.15, color: dark ? '255,255,255' : '28,43,26', fade: 0.95 }}
        lift={dark ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.75)'}
        glows={[]}
        grain={0}
        vignette={dark ? 0.45 : 0.08}
      />
      <AbsoluteFill style={{ scale: String(push), opacity: 1 - outro }}>
        {/* paper sun rising in the top-right corner */}
        <div style={{ position: 'absolute', left: 640, top: -260, width: 680, height: 680, borderRadius: '50%', background: p.surface, opacity: dark ? 0.5 : 1, translate: `0 ${mix(120, 0, prog(frame, 0, 60, ease.out)) + Math.sin(frame / 45) * 8}px` }} />
        <div style={{ position: 'absolute', left: 900, top: 140, width: 26, height: 26, borderRadius: '50%', background: p.pop, border: `3px solid ${p.ink}`, scale: String(prog(frame, 20, 20, ease.backOut)) }} />

        {/* eyebrow */}
        <div style={{ position: 'absolute', left: 100, top: 108, display: 'flex', alignItems: 'center', gap: 14, fontFamily: FONTS.spacemono, fontWeight: 700, fontSize: 28, letterSpacing: '0.24em', textTransform: 'uppercase', opacity: prog(frame, 4, 24), translate: `${mix(-20, 0, prog(frame, 4, 30))}px 0` }}>
          <span style={{ width: 16, height: 16, borderRadius: '50%', background: p.accent2, border: `3px solid ${p.ink}` }} />
          {p.eyebrow}
        </div>

        <SweepReveal frame={frame} start={THANKS} dur={34} style={{ position: 'absolute', left: 96, top: 190 }}>
          <div style={{ ...displayFace(p.font), fontSize: 132, lineHeight: 1, letterSpacing: '-0.03em' }}>{p.thanks}</div>
        </SweepReveal>
        <SweepReveal frame={frame} start={NAME} dur={34} scaleFrom={1.12} style={{ position: 'absolute', left: 92, top: 320 }}>
          <div style={{ ...displayFace(p.font), fontSize: NAME_SIZE, lineHeight: 1, letterSpacing: '-0.035em', color: p.accent, textShadow: `8px 8px 0 ${p.ink}`, whiteSpace: 'nowrap' }}>{p.name}</div>
        </SweepReveal>

        <WordsIn text={p.message} frame={frame} start={MSG} stagger={3} style={{ position: 'absolute', left: 100, top: 590, width: 820, fontFamily: FONTS.syne, fontSize: 46, lineHeight: 1.3 }} />

        <Plane frame={frame} p={p} start={PLANE} dur={T.beats(3)} />

        {/* shockwave + seal pop */}
        <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
          <circle cx={SEAL.cx} cy={SEAL.cy} r={SEAL.r + 20 + ring * 300} fill="none" stroke={p.accent} strokeWidth={mix(10, 1, ring)} opacity={frame >= POP ? (1 - ring) * 0.8 : 0} />
        </svg>
        <Burst frame={frame} p={p} start={POP} />
        <Seal frame={frame} p={p} start={POP} />

        {/* signature + footer */}
        <div style={{ position: 'absolute', left: 100, top: 830, opacity: prog(frame, SIGN, 24), translate: `0 ${mix(20, 0, prog(frame, SIGN, 30))}px` }}>
          <div style={{ fontFamily: FONTS.syne, fontWeight: 700, fontSize: 38, maxWidth: 600 }}>{p.signature}</div>
          <div style={{ marginTop: 14, height: 5, width: 420 * prog(frame, SIGN + 10, 40, ease.inOutSoft), background: p.accent, borderRadius: 4 }} />
          <div style={{ marginTop: 18, fontFamily: FONTS.spacemono, fontSize: 28, letterSpacing: '0.08em' }}>{p.url}</div>
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: `radial-gradient(circle at ${SEAL.cx}px ${SEAL.cy}px, ${hexA('#FFFFFF', flash * 0.7)} 0%, ${hexA(p.accent, flash * 0.22)} 22%, transparent 45%)`, pointerEvents: 'none' }} />
      <FilmOverlay grain={0.045} vignette={dark ? 0.4 : 0.1} frame={frame} />
    </AbsoluteFill>
  );
}
