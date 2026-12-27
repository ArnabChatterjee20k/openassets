import type { ReactNode } from 'react';
import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, font, image, text, toggle } from '@/lib/params';
import { FONTS, type FontKey } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { FilmOverlay, SweepReveal, WordsIn, clamp, displayFace, ease, hexA, keys, mix, prog, rand, tempo, typed } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Meet Your Assistant',
  category: 'intro',
  description: 'Product demo intro for an AI assistant: a prompt is typed and sent, its dot becomes a setting sun, and the reflection is your task list getting ticked off on the beat before it folds into the logo.',
  tags: ['intro', 'product demo', 'ai assistant', 'saas', 'sunset', 'tasks'],
};

// 60 fps on a 120 BPM grid: 1 beat = 30 frames, 1 bar = 120.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1920, height: 1080, fps: FPS, durationInFrames: T.bars(6) };

export const schema = z.object({
  prompt: text('Prompt').default('Finish the rest of my day.'),
  task1: text('Task 1').default('Reply to Priya about the lease'),
  task2: text('Task 2').default('Move Thursday’s 9 AM call'),
  task3: text('Task 3').default('File December receipts'),
  task4: text('Task 4').default('Draft the Q1 plan'),
  brand: text('Product name').default('Gloam'),
  tagline: text('Tagline').default('The assistant that finishes your day.'),
  cta: text('Call to action').default('First 30 handoffs free · gloam.example'),
  clock: toggle('Clock').default(true),
  font: font('Name font').default('syne'),
  sky: color('Sky').default('#FFEDE1'),
  water: color('Water').default('#FFD3C2'),
  sun: color('Sun').default('#FF4F6D'),
  hills: color('Hills').default('#7B2CBF'),
  pop: color('Last light').default('#FFB627'),
  ink: color('Text').default('#3D0E2A'),
  logo: image('Logo (replaces the mark)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'after-dark': { sky: '#2B1B2E', water: '#4A2C44', sun: '#FF8E5E', hills: '#A23F78', pop: '#FFD27F', ink: '#FFE9D6' },
  'support-desk': {
    prompt: 'Clear the ticket queue tonight.', task1: 'Refund order 48213', task2: 'Answer 19 delivery questions', task3: 'Tag the login bug', task4: 'Leave two for Sam',
    brand: 'Halyard', tagline: 'Support that keeps the lights on.', cta: 'Try it on your inbox · halyard.example', font: 'bricolage',
    sky: '#E9EEF1', water: '#CFDCE3', sun: '#E4572E', hills: '#2F6F8F', pop: '#F2B84B', ink: '#17242E',
  },
  riso: { font: 'archivo', sky: '#F4EFE6', water: '#CFE3EE', sun: '#FF48B0', hills: '#0078BF', pop: '#FFE800', ink: '#1F2A6B' },
};

type P = z.infer<typeof schema>;

const W = 1920;
const H = 1080;
const lumOf = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return (((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114) / 255;
};
const WIDE: Partial<Record<FontKey, number>> = { syne: 1.2, unbounded: 1.28, archivo: 1.0, anton: 0.7, bebas: 0.62, bricolage: 0.86 };
/** Width of a name in ems. Wide faces swing a lot between an l and an m, so weigh each letter. */
const nameEm = (s: string, k: number) => [...s].reduce((n, ch) => n + (/[il.,'’!:| ]/.test(ch) ? 0.36 : /[ftrjI1]/.test(ch) ? 0.58 : /[mwMW]/.test(ch) ? 1.18 : /[A-Z]/.test(ch) ? 1 : 0.84), 0) * k;

const SEND = T.bars(1); // the prompt is sent, the dot lets go
const LIST = T.bars(1) + T.beats(2); // bars slide in
const TICK = T.bars(2) + T.beat; // first tick; one per beat after
const FOLD = T.bars(4); // everything closes into the logo

/** Slab of paint. The filter runs on a still layer; only the wrapper moves. */
function Slab({ id, dark, children, style }: { id: string; dark: boolean; children: ReactNode; style?: React.CSSProperties }) {
  return (
    <div style={{ position: 'absolute', inset: 0, willChange: 'transform', ...style }}>
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
        <filter id={id} x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.001 0.0065" numOctaves={3} seed={8} result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale={38} xChannelSelector="R" yChannelSelector="G" result="d" />
          <feTurbulence type="fractalNoise" baseFrequency="0.003 0.085" numOctaves={2} seed={3} result="t" />
          <feColorMatrix in="t" type="matrix" values={`0 0 0 0 1  0 0 0 0 0.95  0 0 0 0 0.9  0 0 0 ${dark ? '0.5 -0.22' : '1.2 -0.54'}`} result="drag" />
          <feComposite in="drag" in2="d" operator="in" result="lit" />
          <feMerge>
            <feMergeNode in="d" />
            <feMergeNode in="lit" />
          </feMerge>
        </filter>
        <g filter={`url(#${id})`}>{children}</g>
      </svg>
    </div>
  );
}

const clockText = (min: number) => {
  const m = ((Math.round(min) % 1440) + 1440) % 1440;
  const h = Math.floor(m / 60);
  return `${h % 12 || 12}:${String(m % 60).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`;
};

export default function MeetYourAssistant(p: P) {
  const f = useCurrentFrame();
  const { durationInFrames: end } = useVideoConfig();
  const dark = lumOf(p.sky) < 0.45;
  const fg = (fill: string) => (lumOf(fill) < 0.45 ? (dark ? p.ink : p.sky) : dark ? p.sky : p.ink);

  // ---- landscape
  const HORIZON = 470;
  const rise = prog(f, SEND + 6, 46, ease.out);
  const fold = prog(f, FOLD, 40, ease.inOut);
  const drop = (1 - rise) * 720 + fold * 480; // the horizon leaves low in the frame for the lockup
  const night = keys(f, [LIST, TICK + 60, TICK + 120, FOLD - 6], [0, 1, 1, 0], ease.inOutSoft);

  // ---- prompt field
  const typedText = typed(f, 14, FPS, Math.max(24, p.prompt.length / 1.2), p.prompt);
  const fieldW = Math.min(1500, Math.max(980, p.prompt.length * 34 + 330));
  const fieldIn = prog(f, 0, 24, ease.out);
  const press = keys(f, [SEND - 16, SEND - 9, SEND], [0, 1, 0], ease.inOut);
  const squash = prog(f, SEND, 20, ease.inOut); // the field flattens into the horizon
  const dotX = W / 2 - fieldW / 2 + 82;

  // ---- lockup metrics
  const em = nameEm(p.brand, WIDE[p.font] ?? 0.92);
  const nameSize = Math.min(300, 1260 / em);
  const nameW = em * nameSize;
  const markW = 230;
  const left = (W - (markW + 64 + nameW)) / 2;
  const markX = left + markW / 2;

  // ---- sun: dot, then sunset, then logo
  const R = 250;
  const fly = prog(f, SEND, 44, ease.inOut);
  const swell = keys(f, [SEND, SEND + 12, SEND + 46, SEND + 66], [0.136, 0.1, 1.05, 1], [ease.inOut, ease.out, ease.inOut]);
  const sink = prog(f, SEND + 66, FOLD - SEND - 66, ease.inOutSoft) * 95;
  const sunX = mix(mix(dotX, W / 2, fly), markX, fold);
  const sunY = mix(mix(540, 385, prog(f, SEND, 50, ease.backOut)) + sink, 402, fold);
  const sunS = mix(swell, 0.39, fold) * (1 + (f < SEND ? Math.sin(f / 7) * 0.05 : Math.sin(f / 24) * 0.008) * 1.4);
  const ring = prog(f, SEND + 14, 60, ease.out);
  const out = prog(f, end - 26, 26, ease.inOut);

  const tasks = [p.task1, p.task2, p.task3, p.task4].filter(Boolean);
  const fills = [p.sun, p.pop, p.sky, p.hills];
  const done = tasks.filter((_, i) => f >= TICK + i * T.beat).length;
  const FONT = 46;

  const minutes = f < SEND ? 17 * 60 + 58 : keys(f, [SEND, LIST, FOLD - 20], [17 * 60 + 58, 18 * 60 + 2, 30 * 60 + 45], [ease.inOut, ease.inOutSoft]);

  return (
    <AbsoluteFill style={{ backgroundColor: p.sky, color: p.ink, fontFamily: FONTS.bricolage, overflow: 'hidden' }}>
      <AbsoluteFill style={{ scale: String(mix(1, 1.035, prog(f, 0, end, ease.linear))) }}>
        {/* Night passes over the sky while it works */}
        <AbsoluteFill style={{ background: `linear-gradient(180deg, ${hexA(p.hills, 0.62 * night)} 0%, ${hexA(p.sun, 0.42 * night)} 48%, transparent 60%)` }} />

        {/* High cloud and a streak of last light drift across every scene */}
        <Slab id="ma-cloud" dark={dark} style={{ translate: `${mix(260, 0, prog(f, 0, 90, ease.out)) - f * 0.22}px 0` }}>
          <path d="M1120 96 L2200 40 L2200 176 L1290 208 Z" fill={p.water} />
          <path d="M-220 214 L420 176 L560 214 L-220 262 Z" fill={p.water} />
          <path d="M1590 236 L2200 206 L2200 268 L1680 276 Z" fill={p.pop} opacity={0.75} />
        </Slab>

        {/* Ring thrown off as the dot becomes the sun */}
        <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
          {f >= SEND + 14 && [0, 1].map((i) => <circle key={i} cx={sunX} cy={sunY} r={R + 20 + ring * (520 + i * 260)} fill="none" stroke={i ? p.pop : p.sun} strokeWidth={mix(26, 1, ring)} opacity={(1 - ring) * 0.7} />)}
        </svg>

        {f < SEND + 24 && (
          <div
            style={{
              position: 'absolute', left: W / 2 - fieldW / 2, top: 540 - 84, width: fieldW, height: 168, borderRadius: 84,
              background: dark ? p.water : '#FFF9F4', boxShadow: `0 26px 70px ${hexA(p.ink, dark ? 0.1 : 0.14)}`,
              opacity: fieldIn * (1 - prog(f, SEND + 12, 10, ease.in)),
              scale: `${mix(0.94, 1, fieldIn) * (1 - press * 0.012) * mix(1, 1.9, squash)} ${mix(0.94, 1, fieldIn) * mix(1, 0.03, squash)}`,
              translate: `0 ${mix(40, 0, fieldIn) + squash * (HORIZON - 540)}px`,
            }}
          >
            <div style={{ position: 'absolute', left: 156, top: 0, height: 168, display: 'flex', alignItems: 'center', fontSize: 66, fontWeight: 600, letterSpacing: '-0.02em', whiteSpace: 'pre', opacity: 1 - prog(f, SEND, 8) }}>
              {typedText}
              <span style={{ display: 'inline-block', width: 5, height: 70, marginLeft: 8, background: p.sun, opacity: typedText.length < p.prompt.length || f % 30 < 16 ? 1 : 0 }} />
            </div>
            <div style={{ position: 'absolute', right: 28, top: 28, width: 112, height: 112, borderRadius: 56, background: press > 0.05 ? p.sun : p.ink, scale: String((1 - press * 0.16) * prog(f, 12, 24, ease.backOut)), display: 'grid', placeItems: 'center', opacity: 1 - prog(f, SEND, 7) }}>
              <svg width="52" height="52" viewBox="0 0 24 24"><path d="M12 20V4M5 11l7-7 7 7" fill="none" stroke={p.sky} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </div>
          </div>
        )}

        {/* Sun, behind the hills and the water. Painted once at full size, then scaled. */}
        <div style={{ position: 'absolute', left: sunX, top: sunY, width: 0, height: 0, scale: String(p.logo ? sunS * (1 - prog(f, FOLD + 6, 24, ease.in)) : sunS), willChange: 'transform' }}>
          <svg width={R * 2 + 60} height={R * 2 + 60} style={{ position: 'absolute', left: -R - 30, top: -R - 30 }}>
            <filter id="ma-sun" x="-10%" y="-10%" width="120%" height="120%">
              <feTurbulence type="fractalNoise" baseFrequency="0.003 0.085" numOctaves={2} seed={5} result="t" />
              <feColorMatrix in="t" type="matrix" values={`0 0 0 0 1  0 0 0 0 0.95  0 0 0 0 0.9  0 0 0 ${dark ? '0.5 -0.22' : '1.2 -0.54'}`} result="drag" />
              <feComposite in="drag" in2="SourceGraphic" operator="in" result="lit" />
              <feMerge><feMergeNode in="SourceGraphic" /><feMergeNode in="lit" /></feMerge>
            </filter>
            <circle cx={R + 30} cy={R + 30} r={R} fill={p.sun} filter="url(#ma-sun)" />
          </svg>
        </div>

        {f >= SEND && (
          <>
            <Slab id="ma-hill-r" dark={dark} style={{ translate: `${mix(700, 0, prog(f, SEND + 14, 50))}px ${drop}px` }}>
              <path d={`M1330 ${HORIZON + 14} L1500 ${HORIZON - 90} L1610 ${HORIZON - 148} L1730 ${HORIZON - 84} L2060 ${HORIZON - 130} L2060 ${HORIZON + 14} Z`} fill={p.hills} />
            </Slab>
            <Slab id="ma-hill-l" dark={dark} style={{ translate: `${mix(-700, 0, prog(f, SEND + 22, 50))}px ${drop}px` }}>
              <path d={`M-140 ${HORIZON + 14} L-140 ${HORIZON - 70} L160 ${HORIZON - 104} L330 ${HORIZON - 48} L610 ${HORIZON + 14} Z`} fill={p.hills} opacity={0.72} />
            </Slab>
            <Slab id="ma-water" dark={dark} style={{ translate: `0 ${drop}px` }}>
              <rect x={-120} y={HORIZON} width={W + 240} height={H} fill={p.water} />
            </Slab>
            {/* Broken light sliding on the water */}
            <svg width={W} height={H} style={{ position: 'absolute', inset: 0, translate: `0 ${drop}px` }}>
              {Array.from({ length: 22 }, (_, i) => {
                const y = HORIZON + 34 + rand(i * 3.1) * 540;
                const w = 70 + rand(i * 5.3) * 170;
                const x = ((rand(i * 7.7) * 2300 + f * (0.5 + rand(i * 2.2) * 0.9) * (i % 2 ? 1 : -1)) % 2300 + 2300) % 2300 - 190;
                return <rect key={i} x={x - w / 2} y={y} width={w} height={9} rx={4.5} fill={i % 3 ? p.sky : p.sun} opacity={i % 3 ? 0.7 : 0.3} />;
              })}
            </svg>
          </>
        )}

        {/* The reflection: one bar per task. Two of them become the logo's bars. */}
        {tasks.map((t, i) => {
          const enter = prog(f, LIST + i * 7, 32, ease.out);
          if (enter <= 0) return null;
          const at = TICK + i * T.beat;
          const tick = prog(f, at, 16, ease.backOut);
          const hit = keys(f, [at, at + 5, at + 20], [0, 1, 0], [ease.out, ease.outSoft]);
          const fill = fills[i % 4];
          const c = fg(fill);
          const wide = Math.max(860 - i * 130, t.length * FONT * 0.5 + 170);
          const slim = i === 0 ? markW : i === 1 ? 128 : 0;
          const w = mix(wide * enter, slim, fold) + hit * 34 + Math.sin(f / 20 + i * 1.7) * 8 * (1 - fold);
          const h = mix(88, i < 2 ? 34 : 0, fold);
          const x = mix(W / 2, markX, fold) + Math.sin(f / 26 + i * 1.1) * 7 * (1 - fold);
          const y = mix(HORIZON + 86 + i * 112, i === 0 ? 545 : 600, fold);
          const words = prog(f, LIST + i * 7 + 12, 22) * (1 - prog(f, FOLD - 6, 12, ease.in));
          return (
            <div key={i} style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, borderRadius: h, background: fold > 0.5 && !p.logo ? (i === 0 ? p.hills : p.pop) : fill, overflow: 'hidden', opacity: p.logo ? 1 - fold : 1 }}>
              <div style={{ position: 'absolute', left: '50%', top: 0, height: 88, translate: '-50% 0', display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap', fontSize: FONT, fontWeight: 600, letterSpacing: '-0.015em', color: c, opacity: words, paddingRight: 12 }}>
                <svg width="54" height="54" viewBox="0 0 24 24" style={{ flex: 'none', overflow: 'visible' }}>
                  <circle cx="12" cy="12" r="10.6" fill="none" stroke={c} strokeWidth="2.6" />
                  <circle cx="12" cy="12" r={12 * clamp(tick, 0, 1.1)} fill={c} />
                  <path d="M6.8 12.4 10.5 16 17.4 8.6" fill="none" stroke={fill} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - prog(f, at + 3, 14, ease.out)} />
                </svg>
                {t}
              </div>
            </div>
          );
        })}

        {/* Clock and count, top corners */}
        {p.clock && (
          <div style={{ position: 'absolute', left: 96, right: 96, top: 84, display: 'flex', justifyContent: 'space-between', fontFamily: FONTS.majormono, fontSize: 50, lineHeight: 1, WebkitTextStroke: `1.6px ${p.ink}`, opacity: prog(f, 4, 24) * (1 - prog(f, FOLD - 4, 16, ease.in)), color: p.ink }}>
            <span>{clockText(minutes)}</span>
            <span style={{ opacity: prog(f, LIST + 20, 20) }}>{`${done} of ${tasks.length}`}</span>
          </div>
        )}

        {/* Lockup */}
        {f >= FOLD && (
          <>
            {p.logo && (
              <Img src={p.logo} style={{ position: 'absolute', left: left - 10, top: 460 - 130, width: 260, height: 260, objectFit: 'contain', scale: String(prog(f, FOLD + 22, 30, ease.backOut)) }} />
            )}
            <SweepReveal frame={f} start={FOLD + 16} dur={34} blur={14} style={{ position: 'absolute', left: left + markW + 64, top: 460 - nameSize * 0.62, ...displayFace(p.font), fontSize: nameSize, lineHeight: 1.2, letterSpacing: '-0.04em', whiteSpace: 'nowrap', paddingRight: 60 }}>
              {p.brand}
            </SweepReveal>
            <WordsIn text={p.tagline} frame={f} start={FOLD + T.beats(2)} stagger={4} style={{ position: 'absolute', left: 0, width: W, top: 684, justifyContent: 'center', fontSize: 64, fontWeight: 600, letterSpacing: '-0.02em' }} />
            <div style={{ position: 'absolute', left: 0, width: W, top: 796, display: 'flex', justifyContent: 'center' }}>
              <div style={{ padding: '24px 46px', borderRadius: 60, background: p.ink, color: p.sky, fontSize: 44, fontWeight: 600, lineHeight: 1.1, whiteSpace: 'nowrap', scale: String(prog(f, FOLD + T.beats(4), 26, ease.backOut)), opacity: clamp(prog(f, FOLD + T.beats(4), 8)) }}>{p.cta}</div>
            </div>
          </>
        )}
      </AbsoluteFill>

      <AbsoluteFill style={{ background: p.sky, clipPath: `inset(${(1 - out) * 100}% 0 0 0)` }} />
      <FilmOverlay grain={0.1} vignette={0} frame={f} />
    </AbsoluteFill>
  );
}
