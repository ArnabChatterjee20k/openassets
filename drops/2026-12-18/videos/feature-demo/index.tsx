import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, image, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, Dust, FilmOverlay, Glint, SweepReveal, WordsIn, bezierPoint, clamp, displayFace, ease, hexA, keys, mix, prog, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Feature Demo',
  category: 'tech',
  description:
    'Product demo for an AI agent: a spoken command types into a voice pill, a cursor works through a Mac window while steps tick on the beat, then a 10× speed race and the product sign-off.',
  tags: ['tech', 'demo', 'ai', 'agent', 'mac', 'voice', 'product'],
};

// 60 fps on a 120 BPM grid: 1 beat = 30 frames, 1 bar = 120. Five bars = 10 s.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1920, height: 1080, fps: FPS, durationInFrames: T.bars(5) };

export const schema = z.object({
  eyebrow: text().default('Sotto · Feature demo'),
  command: text('Spoken command').default('Rename these 40 screenshots by date and zip them'),
  step1: text('Step 1').default('Select 40 screenshots'),
  step2: text('Step 2').default('Rename by date'),
  step3: text('Step 3').default('Zip to Desktop'),
  fastTime: text('Agent time').default('4.2s'),
  slowTime: text('Manual time').default('41s by hand'),
  stat: text('Stat (first word set upright)').default('10× faster'),
  product: text('Product name').default('Sotto'),
  tagline: text().default('Speak or type. Your Mac does the rest.'),
  cta: text('Call to action').default('Try it in ChatGPT  →  sotto.app'),
  screenshot: image('App screenshot (optional)').default(''),
  background: color().default('#E9E3F5'),
  surface: color('Window').default('#D6CCEC'),
  ink: color('Text').default('#231942'),
  accent: color().default('#5E4AE3'),
  accent2: color('Glow').default('#F49CBB'),
  pop: color('Done tick').default('#2EC4B6'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'nordic-frost': { background: '#E9EEF1', surface: '#D3DDE3', ink: '#17242E', accent: '#2F6F8F', accent2: '#A7C4D4', pop: '#E4572E' },
  'ink-gold': { background: '#0D0D0F', surface: '#1C1C20', ink: '#F3EDE2', accent: '#C9A45C', accent2: '#6E6A62', pop: '#E8D9B5' },
  'inbox-zero': {
    background: '#FFEDE1', surface: '#FFD3C2', ink: '#3D0E2A', accent: '#FF4F6D', accent2: '#FFB627', pop: '#7B2CBF',
    command: 'File every receipt from Mail into Q4 expenses', step1: 'Find 23 receipts', step2: 'Save PDFs to Drive', step3: 'Log totals in Numbers',
    fastTime: '6.8s', slowTime: '9 min by hand', stat: '80× faster',
  },
};

type P = z.infer<typeof schema>;

const lum = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114;
};
const mixHex = (a: string, b: string, t: number) => {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(((pa >> s) & 255) * (1 - t) + ((pb >> s) & 255) * t);
  return `#${[16, 8, 0].map((s) => ch(s).toString(16).padStart(2, '0')).join('')}`;
};

// Beat map
const B2 = T.bars(1); // window + steps
const HIT = T.bars(2); // the speed reveal
const TITLE = T.bars(3); // product sign-off
const CTA = T.bars(4);

function VoicePill({ p, frame, w, level }: { p: P; frame: number; w: number; level: number }) {
  const h = 128;
  return (
    <div
      style={{
        width: w,
        height: h,
        borderRadius: h / 2,
        background: `linear-gradient(90deg, ${p.accent}, ${mixHex(p.accent, p.accent2, 0.5)})`,
        boxShadow: `0 30px 80px ${hexA(p.accent, 0.35)}, inset 0 1px 0 ${hexA('#FFFFFF', 0.35)}`,
        display: 'flex',
        alignItems: 'center',
        padding: '0 44px 0 26px',
        gap: 34,
        boxSizing: 'border-box',
      }}
    >
      <div style={{ width: 78, height: 78, borderRadius: '50%', background: hexA('#FFFFFF', 0.22), display: 'grid', placeItems: 'center' }}>
        <svg width={40} height={44} viewBox="0 0 40 44">
          <rect x={13} y={2} width={14} height={26} rx={7} fill="#FFFFFF" />
          <path d="M6 20a14 14 0 0 0 28 0M20 34v8" stroke="#FFFFFF" strokeWidth={3.5} fill="none" strokeLinecap="round" />
        </svg>
      </div>
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 9, height: 80 }}>
        {Array.from({ length: 30 }, (_, i) => {
          const a = 0.18 + 0.82 * Math.abs(Math.sin(frame / 7 + i * 0.9) * Math.sin(frame / 13 + i * 0.37));
          return <div key={i} style={{ width: 9, height: 8 + a * 70 * level, borderRadius: 5, background: '#FFFFFF', opacity: 0.55 + a * 0.45 }} />;
        })}
      </div>
      <div style={{ fontFamily: FONTS.spacemono, fontSize: 28, letterSpacing: '0.12em', color: '#FFFFFF' }}>⌥ SPACE</div>
    </div>
  );
}

export default function FeatureDemo(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const dark = lum(p.background) < 110;
  const win = dark ? mixHex(p.surface, '#FFFFFF', 0.04) : mixHex(p.surface, '#FFFFFF', 0.72);
  const end = video.durationInFrames;

  // Global motion
  const push = mix(1, 1.04, prog(frame, 0, end, ease.inOutSoft));
  const outro = prog(frame, end - 36, 36, ease.inOut);
  const flash = keys(frame, [HIT - 2, HIT + 3, HIT + 30], [0, 1, 0], [ease.out, ease.outSoft]);
  const shock = prog(frame, HIT, 60, ease.out);
  const shake = frame >= HIT && frame < HIT + 14 ? Math.sin(frame * 2.1) * (1 - (frame - HIT) / 14) * 8 : 0;

  // Scene envelopes
  const sceneA = 1 - prog(frame, HIT - 10, 16, ease.in); // pill + window + steps leave before the hit
  const pillIn = prog(frame, 6, 30, ease.out);
  const pillUp = prog(frame, B2 - 6, 34, ease.inOutSoft); // pill docks at the top for bar 2
  const cmdOut = prog(frame, B2 - 4, 18, ease.in);
  const typedN = Math.floor(clamp((frame - 24) / (T.bars(1) - 34)) * p.command.length);
  const caretOn = Math.floor(frame / 15) % 2 === 0 && typedN < p.command.length;

  const winIn = prog(frame, B2 + 4, 34, ease.out);
  const stats = 1 - prog(frame, TITLE - 14, 18, ease.in);
  const statIn = prog(frame, HIT + 4, 30, ease.out);

  // Cursor path across the window, clicking on beats 1–3 of bar 2
  const clickAt = [B2 + T.beat, B2 + T.beats(2), B2 + T.beats(3)];
  const cursorPts: [number, number][] = [[1040, 860], [420, 470], [700, 640], [980, 470]];
  const seg = clickAt.findIndex((c) => frame < c);
  const si = seg === -1 ? 2 : seg;
  const segStart = si === 0 ? B2 + 8 : clickAt[si - 1] + 4;
  const segT = prog(frame, segStart, clickAt[si] - segStart - 2, ease.inOut);
  const a0 = cursorPts[si];
  const a1 = cursorPts[si + 1];
  const [cx, cy] = seg === -1 ? cursorPts[3] : bezierPoint(segT, a0, [mix(a0[0], a1[0], 0.3), a0[1] - 120], [mix(a0[0], a1[0], 0.7), a1[1] - 120], a1);

  const steps = [p.step1, p.step2, p.step3];
  const [statA, ...statB] = p.stat.split(' ');
  const fastFill = prog(frame, HIT + 20, 30, ease.out) * 0.1;
  const slowFill = prog(frame, HIT + 20, T.bars(1) - 30, ease.linear);
  const TITLE_SIZE = p.product.length > 10 ? 200 : 280;

  const label = (n: string, t: string, at: number, until: number) => (
    <div
      style={{
        position: 'absolute',
        right: 120,
        top: 92,
        fontFamily: FONTS.spacemono,
        fontSize: 26,
        letterSpacing: '0.3em',
        color: hexA(p.ink, 0.7),
        opacity: prog(frame, at, 16) * (1 - prog(frame, until - 10, 10, ease.in)),
      }}
    >
      {n} — {t}
    </div>
  );

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, color: p.ink, fontFamily: FONTS.familjen }}>
      <Backdrop
        base={p.background}
        frame={frame}
        lift={dark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.6)'}
        grid={{ opacity: dark ? 0.06 : 0.1, size: 44, y: -frame * 0.15, color: dark ? '255,255,255' : '35,25,66' }}
        glows={[
          { x: W * 0.72, y: H * 0.35, size: 1400, color: hexA(p.accent2, dark ? 0.3 : 0.8), opacity: 0.75 + 0.2 * Math.sin(frame / 40) },
          { x: W * 0.2, y: H * 0.85, size: 1200, color: hexA(p.accent, dark ? 0.3 : 0.35), opacity: 0.7 },
          { x: W / 2, y: H / 2, size: mix(600, 1700, shock), color: hexA(p.accent2, 0.9), opacity: frame >= HIT ? (1 - shock) * 0.9 : 0 },
        ]}
        grain={0}
        vignette={dark ? 0.5 : 0.08}
      />

      <AbsoluteFill style={{ scale: String(push), translate: `${shake}px ${shake * 0.5}px`, opacity: 1 - outro }}>
        <Dust frame={frame} width={W} height={H} count={46} color={dark ? p.accent : p.accent2} seed={4} opacity={dark ? 0.4 : 0.7} maxSize={5} />

        {/* Eyebrow + chapter label */}
        <div style={{ position: 'absolute', left: 120, top: 92, fontFamily: FONTS.spacemono, fontSize: 26, letterSpacing: '0.3em', textTransform: 'uppercase', color: p.accent, opacity: prog(frame, 4, 20) * (1 - prog(frame, TITLE - 12, 12, ease.in)), display: 'flex', alignItems: 'center', gap: 18 }}>
          <span style={{ width: 14, height: 14, borderRadius: '50%', background: p.pop, boxShadow: `0 0 0 6px ${hexA(p.pop, 0.25)}`, opacity: 0.6 + 0.4 * Math.sin(frame / 8) }} />
          {p.eyebrow}
        </div>
        {label('01', 'SAY IT', 6, B2)}
        {label('02', 'WATCH IT', B2, HIT)}
        {label('03', 'DONE', HIT, TITLE)}

        {/* ── Bars 1–2: the voice pill, then docked at the top ── */}
        <div
          style={{
            position: 'absolute',
            left: W / 2 - 560,
            top: mix(400, 150, pillUp),
            opacity: pillIn * sceneA,
            translate: `0 ${mix(40, 0, pillIn)}px`,
            scale: String(mix(1, 0.62, pillUp)),
            filter: pillIn < 1 ? `blur(${(1 - pillIn) * 12}px)` : undefined,
          }}
        >
          <VoicePill p={p} frame={frame} w={1120} level={mix(1, 0.45, pillUp)} />
        </div>
        <div
          style={{
            position: 'absolute',
            left: 160,
            right: 160,
            top: 600,
            textAlign: 'center',
            ...displayFace('instrument', { italic: true }),
            fontSize: p.command.length > 44 ? 78 : 92,
            lineHeight: 1.08,
            letterSpacing: '-0.015em',
            color: p.ink,
            opacity: prog(frame, 20, 12) * (1 - cmdOut),
            translate: `0 ${-cmdOut * 30}px`,
            filter: cmdOut > 0 ? `blur(${cmdOut * 10}px)` : undefined,
          }}
        >
          “{p.command.slice(0, typedN)}
          <span style={{ opacity: caretOn ? 1 : 0, color: p.accent, fontStyle: 'normal' }}>|</span>
          {typedN >= p.command.length ? '”' : ''}
        </div>

        {/* Listening timer: anchors the lower half of bar 1 */}
        <div
          style={{
            position: 'absolute',
            width: W,
            top: 860,
            display: 'flex',
            justifyContent: 'center',
            opacity: prog(frame, 30, 20) * (1 - cmdOut),
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 18, padding: '16px 30px', borderRadius: 999, border: `1px solid ${hexA(p.ink, 0.15)}`, background: dark ? hexA('#FFFFFF', 0.05) : hexA('#FFFFFF', 0.55), fontFamily: FONTS.spacemono, fontSize: 28, letterSpacing: '0.2em', color: hexA(p.ink, 0.8) }}>
            <span style={{ width: 16, height: 16, borderRadius: '50%', background: p.accent2, boxShadow: `0 0 0 ${6 + 4 * Math.sin(frame / 6)}px ${hexA(p.accent2, 0.3)}` }} />
            LISTENING  0:0{Math.min(9, Math.floor(frame / FPS))}
          </div>
        </div>

        {/* ── Bar 2: the Mac window being driven ── */}
        <div
          style={{
            position: 'absolute',
            left: 160,
            top: 290,
            width: 1000,
            height: 640,
            borderRadius: 28,
            background: win,
            border: `1px solid ${hexA(p.ink, 0.12)}`,
            boxShadow: `0 40px 120px ${hexA(p.ink, dark ? 0.5 : 0.18)}`,
            overflow: 'hidden',
            opacity: winIn * sceneA,
            translate: `0 ${mix(90, 0, winIn)}px`,
            scale: String(mix(1, 0.94, 1 - sceneA)),
            filter: sceneA < 1 ? `blur(${(1 - sceneA) * 14}px)` : undefined,
          }}
        >
          <div style={{ height: 64, display: 'flex', alignItems: 'center', gap: 12, padding: '0 26px', borderBottom: `1px solid ${hexA(p.ink, 0.1)}` }}>
            {['#F49CBB', '#E8C66A', '#7FD6B9'].map((c) => (
              <span key={c} style={{ width: 16, height: 16, borderRadius: '50%', background: dark ? hexA(p.ink, 0.25) : c }} />
            ))}
            <span style={{ marginLeft: 24, fontFamily: FONTS.spacemono, fontSize: 20, letterSpacing: '0.18em', color: hexA(p.ink, 0.6) }}>FINDER — SCREENSHOTS</span>
          </div>
          {p.screenshot ? (
            <Img src={p.screenshot} style={{ width: '100%', height: 576, objectFit: 'cover' }} />
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 22, padding: 34 }}>
              {Array.from({ length: 15 }, (_, i) => {
                // Tiles get selected as the cursor sweeps over them.
                const sel = prog(frame, B2 + T.beat - 6 + (i % 5) * 4 + Math.floor(i / 5) * 6, 10, ease.out);
                const renamed = prog(frame, B2 + T.beats(2) + i * 2, 8);
                return (
                  <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'center' }}>
                    <div
                      style={{
                        width: '100%',
                        height: 110,
                        borderRadius: 12,
                        background: `linear-gradient(${140 + i * 13}deg, ${hexA(p.accent2, 0.55)}, ${hexA(p.accent, 0.25)})`,
                        outline: `${4 * sel}px solid ${p.accent}`,
                        outlineOffset: 3,
                      }}
                    />
                    <div style={{ fontFamily: FONTS.spacemono, fontSize: 15, color: hexA(p.ink, 0.7), whiteSpace: 'nowrap' }}>
                      {renamed > 0.5 ? `2026-12-${String(1 + i).padStart(2, '0')}.png` : `Screen Shot ${i + 1}.png`}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Steps tick on the beat */}
        {steps.map((s, i) => {
          const inT = prog(frame, B2 + 10 + i * 6, 24, ease.out);
          const done = prog(frame, clickAt[i] + 2, 14, ease.backOut);
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: 1220,
                top: 360 + i * 140,
                width: 580,
                height: 104,
                borderRadius: 52,
                display: 'flex',
                alignItems: 'center',
                gap: 24,
                padding: '0 30px',
                boxSizing: 'border-box',
                background: dark ? hexA('#FFFFFF', 0.06) : hexA('#FFFFFF', 0.7),
                border: `1px solid ${hexA(p.ink, 0.1)}`,
                boxShadow: `0 18px 50px ${hexA(p.ink, dark ? 0.3 : 0.08)}`,
                opacity: inT * sceneA,
                translate: `${mix(60, 0, inT)}px 0`,
              }}
            >
              <div style={{ position: 'relative', width: 52, height: 52, flex: 'none' }}>
                <svg width={52} height={52} style={{ position: 'absolute', inset: 0, rotate: `${frame * 6}deg`, opacity: 1 - done }}>
                  <circle cx={26} cy={26} r={21} stroke={hexA(p.ink, 0.25)} strokeWidth={4} fill="none" strokeDasharray="60 80" strokeLinecap="round" />
                </svg>
                <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: p.pop, scale: String(done), display: 'grid', placeItems: 'center' }}>
                  <svg width={28} height={28} viewBox="0 0 28 28">
                    <path d="M6 14.5l5.5 5.5L22 9" stroke={dark ? p.background : '#FFFFFF'} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
              </div>
              <div style={{ fontSize: 44, fontWeight: 500, letterSpacing: '-0.01em', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', opacity: mix(0.55, 1, done) }}>{s}</div>
            </div>
          );
        })}

        {/* Cursor + its dotted trail + click rings */}
        {frame >= B2 + 4 && sceneA > 0 && (
          <svg style={{ position: 'absolute', inset: 0, opacity: prog(frame, B2 + 4, 14) * sceneA }} width={W} height={H}>
            {clickAt.map((c, i) => {
              const r = prog(frame, c, 34, ease.out);
              return frame >= c ? (
                <g key={i}>
                  <circle cx={cursorPts[i + 1][0]} cy={cursorPts[i + 1][1]} r={20 + r * 70} fill="none" stroke={p.accent} strokeWidth={mix(5, 1, r)} opacity={1 - r} />
                  <circle cx={cursorPts[i + 1][0]} cy={cursorPts[i + 1][1]} r={10 + r * 40} fill={hexA(p.accent2, 0.5 * (1 - r))} />
                </g>
              ) : null;
            })}
            {Array.from({ length: 14 }, (_, k) => {
              const t = clamp(segT - k * 0.04);
              if (seg === -1 || t <= 0) return null;
              const [tx, ty] = bezierPoint(t, a0, [mix(a0[0], a1[0], 0.3), a0[1] - 120], [mix(a0[0], a1[0], 0.7), a1[1] - 120], a1);
              return <circle key={k} cx={tx} cy={ty} r={5} fill={p.accent} opacity={(1 - k / 14) * 0.6} />;
            })}
            <path
              transform={`translate(${cx} ${cy}) scale(1.6)`}
              d="M0 0 L0 34 L9 26 L16 41 L23 38 L16 23 L28 23 Z"
              fill={p.ink}
              stroke={dark ? p.background : '#FFFFFF'}
              strokeWidth={2.4}
              strokeLinejoin="round"
            />
          </svg>
        )}

        {/* ── Bar 3: the speed reveal ── */}
        {frame >= HIT - 2 && frame < TITLE + 6 && (
          <div style={{ position: 'absolute', inset: 0, opacity: stats, filter: stats < 1 ? `blur(${(1 - stats) * 12}px)` : undefined }}>
            <SweepReveal frame={frame} start={HIT - 4} dur={22} style={{ position: 'absolute', left: 0, width: W, top: 190, textAlign: 'center' }}>
              <div style={{ ...displayFace('instrument', { italic: false }), fontSize: 260, lineHeight: 1, letterSpacing: '-0.03em', color: p.ink, whiteSpace: 'nowrap' }}>
                <span style={{ color: p.accent }}>{statA}</span> <span style={{ fontStyle: 'italic' }}>{statB.join(' ')}</span>
              </div>
            </SweepReveal>
            {[
              { name: 'SOTTO', fill: fastFill, time: p.fastTime, c: p.accent, done: fastFill >= 0.099 },
              { name: 'BY HAND', fill: slowFill, time: p.slowTime, c: hexA(p.ink, 0.35), done: slowFill >= 0.999 },
            ].map((row, i) => (
              <div key={row.name} style={{ position: 'absolute', left: 260, width: 1400, top: 610 + i * 130, display: 'flex', alignItems: 'center', gap: 34, opacity: statIn, translate: `0 ${mix(30, 0, prog(frame, HIT + 8 + i * 6, 24))}px` }}>
                <div style={{ width: 200, fontFamily: FONTS.spacemono, fontSize: 28, letterSpacing: '0.24em', color: hexA(p.ink, 0.75) }}>{row.name}</div>
                <div style={{ flex: 1, height: 26, borderRadius: 13, background: hexA(p.ink, 0.08), overflow: 'hidden' }}>
                  <div style={{ width: `${Math.max(row.fill * 100, 2)}%`, height: '100%', borderRadius: 13, background: row.c, boxShadow: i === 0 ? `0 0 30px ${hexA(p.accent, 0.6)}` : undefined }} />
                </div>
                <div style={{ width: 330, fontSize: 48, fontWeight: 700, letterSpacing: '-0.01em', display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap' }}>
                  {row.time}
                  {i === 0 && <span style={{ width: 36, height: 36, borderRadius: '50%', background: p.pop, scale: String(prog(frame, HIT + 48, 14, ease.backOut)) }} />}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ── Bars 4–5: product sign-off ── */}
        {frame >= TITLE - 2 && (
          <>
            <SweepReveal frame={frame} start={TITLE + 4} dur={36} style={{ position: 'absolute', left: 0, width: W, top: 250, textAlign: 'center' }}>
              <div style={{ ...displayFace('instrument', { italic: true }), fontSize: TITLE_SIZE, lineHeight: 1.05, letterSpacing: '-0.03em', color: p.ink }}>{p.product}</div>
            </SweepReveal>
            <Glint frame={frame} start={TITLE + T.beats(3)} dur={44} style={{ position: 'absolute', left: 0, width: W, top: 250, textAlign: 'center', ...displayFace('instrument', { italic: true }), fontSize: TITLE_SIZE, lineHeight: 1.05, letterSpacing: '-0.03em' }}>
              {p.product}
            </Glint>
            {/* motif: waveform → dotted cursor trail → click ring */}
            <svg style={{ position: 'absolute', left: W / 2 - 420, top: 595, overflow: 'visible' }} width={840} height={60}>
              {Array.from({ length: 12 }, (_, i) => {
                const h = 10 + Math.abs(Math.sin(i * 1.7 + frame / 9)) * 40;
                return <rect key={i} x={i * 16} y={30 - h / 2} width={7} height={h} rx={3.5} fill={p.accent} opacity={prog(frame, TITLE + 14 + i * 1.5, 12)} />;
              })}
              {Array.from({ length: 30 }, (_, i) => (
                <circle key={i} cx={210 + i * 18} cy={30} r={4} fill={p.accent} opacity={prog(frame, TITLE + 30 + i * 1.2, 10)} />
              ))}
              <circle cx={790} cy={30} r={mix(4, 26, prog(frame, TITLE + 68, 20, ease.backOut))} fill="none" stroke={p.accent2} strokeWidth={4} opacity={prog(frame, TITLE + 68, 8)} />
              <circle cx={790} cy={30} r={12} fill={p.pop} style={{ scale: String(prog(frame, TITLE + 72, 16, ease.backOut)), transformOrigin: '790px 30px' }} />
            </svg>
            <WordsIn
              text={p.tagline}
              frame={frame}
              start={TITLE + 26}
              style={{ position: 'absolute', width: W, top: 690, justifyContent: 'center', fontSize: 56, fontWeight: 500, letterSpacing: '-0.01em', color: hexA(p.ink, 0.88) }}
            />
            <div style={{ position: 'absolute', width: W, top: 820, display: 'flex', justifyContent: 'center' }}>
              <div
                style={{
                  fontFamily: FONTS.familjen,
                  fontWeight: 700,
                  fontSize: 44,
                  padding: '24px 48px',
                  borderRadius: 999,
                  color: dark ? p.background : '#FBF9FF',
                  background: p.accent,
                  boxShadow: `0 20px 60px ${hexA(p.accent, 0.4)}, inset 0 1px 0 ${hexA('#FFFFFF', 0.3)}`,
                  whiteSpace: 'pre',
                  scale: String(prog(frame, CTA, 26, ease.backOut)),
                  opacity: clamp(prog(frame, CTA, 10)),
                }}
              >
                {p.cta}
              </div>
            </div>
          </>
        )}
      </AbsoluteFill>

      {/* Hit flash, screen-blended so it blooms */}
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 45%, ${hexA('#FFFFFF', flash)} 0%, ${hexA(p.accent2, flash * 0.7)} 30%, transparent 65%)`, mixBlendMode: dark ? 'screen' : 'normal', pointerEvents: 'none' }} />
      <FilmOverlay grain={0.05} vignette={dark ? 0.4 : 0.1} frame={frame} />
    </AbsoluteFill>
  );
}
