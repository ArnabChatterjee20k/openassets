import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, font, image, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, Dust, FilmOverlay, Glint, Streaks, SweepReveal, WordsIn, clamp, displayFace, ease, hexA, keys, mix, prog, rand, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Launch Reel',
  category: 'launch',
  description:
    'Vertical launch reel for Doorlist: AI agents queue up at your API and get ALLOW / DENY / ASK HUMAN on the beat, then the violet seal stamps down with a flash, the product name sweeps in and three proof points and a CTA land on the grid.',
  tags: ['launch', 'reel', 'story', 'vertical', 'saas', 'ai agents', 'security'],
};

// 60 fps on a 120 BPM grid: 1 beat = 30 frames, 1 bar = 120 frames. 10 s = 5 bars.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1080, height: 1920, fps: FPS, durationInFrames: T.bars(5) };

export const schema = z.object({
  hook: text('Hook (bar 1)').default('Your API has new visitors.'),
  eyebrow: text().default('Introducing'),
  product: text('Product name').default('Doorlist'),
  tagline: text().default('The trust layer for AI agents.'),
  point1: text('Proof 1').default('Identity|Every agent carries a signed pass'),
  point2: text('Proof 2').default('Scopes|Keys that can only do the job'),
  point3: text('Proof 3').default('Audit|Every move logged and signed'),
  cta: text('Call to action').default('Start free'),
  url: text('URL').default('doorlist.dev'),
  productImage: image('Product screenshot (optional)').default(''),
  font: font('Display font').default('gloock'),
  background: color().default('#12001F'),
  surface: color('Cards').default('#24003D'),
  textColor: color('Text').default('#FBEFFF'),
  accent: color('Verified / seal').default('#B026FF'),
  accent2: color('Denied').default('#FF2E88'),
  pop: color('Needs a human').default('#FFD600'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  acid: { background: '#0B0B0B', surface: '#1A1A1A', textColor: '#F0FFE0', accent: '#C6FF00', accent2: '#FF00E5', pop: '#00F0FF', font: 'syne' },
  'ink-gold': { background: '#0D0D0F', surface: '#1C1C20', textColor: '#F3EDE2', accent: '#C9A45C', accent2: '#E5487A', pop: '#E8D9B5', font: 'bodoni', eyebrow: 'Now available' },
  blueprint: { background: '#0F3B8C', surface: '#134AA8', textColor: '#EAF2FF', accent: '#7FB2FF', accent2: '#FF5C8A', pop: '#FFDD00', hook: 'Agents are calling your API.' },
  'v2-launch': { eyebrow: 'Doorlist 2.0', product: 'Spend Limits', tagline: 'Budgets for every AI agent.', point1: 'Per agent|Daily caps down to the cent', point2: 'Per scope|payments:write max $500', point3: 'Escalate|Over the limit? Ask a human' },
};

type P = z.infer<typeof schema>;

const SEAL = Array.from({ length: 241 }, (_, i) => {
  const a = (i / 240) * Math.PI * 2;
  const r = 94 + 5 * Math.cos(a * 14);
  return `${i ? 'L' : 'M'}${(100 + Math.cos(a) * r).toFixed(2)} ${(100 + Math.sin(a) * r).toFixed(2)}`;
}).join('') + 'Z';

function Seal({ size, p, spin }: { size: number; p: P; spin: number }) {
  return (
    <svg viewBox="0 0 200 200" width={size} height={size} style={{ display: 'block', overflow: 'visible' }}>
      <defs>
        <radialGradient id="lr-shine" cx="0.3" cy="0.25" r="0.9">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.55" />
          <stop offset="0.55" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
        <path id="lr-ring" d="M100 100 m-80 0 a80 80 0 1 1 160 0 a80 80 0 1 1 -160 0" />
      </defs>
      <path d={SEAL} fill={p.accent} />
      <path d={SEAL} fill="url(#lr-shine)" />
      <g transform={`rotate(${spin} 100 100)`}>
        <text fontFamily={FONTS.spacemono} fontSize="12" fontWeight={700} letterSpacing="2.4" fill={p.background}>
          <textPath href="#lr-ring">VERIFIED AGENT · {p.product.toUpperCase()} · VERIFIED ·</textPath>
        </text>
      </g>
      <circle cx="100" cy="100" r="58" fill={p.background} />
      <path d="M74 101 L93 120 L128 83" fill="none" stroke={p.textColor} strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

type Verdict = 'allow' | 'deny' | 'ask';
const QUEUE: { agent: string; scope: string; v: Verdict }[] = [
  { agent: 'procure-bot', scope: 'payments:write  $240', v: 'allow' },
  { agent: 'scraper-x91', scope: 'users:read  *  bulk', v: 'deny' },
  { agent: 'travel-agent', scope: 'bookings  $1,860', v: 'ask' },
  { agent: 'support-bot', scope: 'tickets:reply', v: 'allow' },
];

function RequestChip({ i, frame, p, W, impact }: { i: number; frame: number; p: P; W: number; impact: number }) {
  const q = QUEUE[i];
  const land = 12 + i * T.beat * 0.75; // arrive staggered through bar 1
  const verdictAt = land + 16;
  const inT = prog(frame, land, 26, ease.out);
  const v = prog(frame, verdictAt, 14, ease.backOut);
  const col = { allow: p.accent, deny: p.accent2, ask: p.pop }[q.v];
  const label = { allow: 'ALLOW', deny: 'DENY', ask: 'ASK HUMAN' }[q.v];
  // Denied: a shake, then thrown out to the left.
  const shake = q.v === 'deny' ? Math.sin((frame - verdictAt) * 1.4) * 14 * (1 - prog(frame, verdictAt, 22, ease.linear)) * (frame > verdictAt ? 1 : 0) : 0;
  const thrown = q.v === 'deny' ? prog(frame, verdictAt + 26, 22, ease.in) : 0;
  // Impact: everything is blown outward.
  const blow = prog(frame, impact, 26, ease.out);
  const dir = i % 2 ? 1 : -1;
  const y = 820 + i * 172;
  const w = W - 160;
  return (
    <div
      style={{
        position: 'absolute',
        left: 80,
        top: y,
        width: w,
        height: 140,
        borderRadius: 28,
        display: 'flex',
        alignItems: 'center',
        gap: 26,
        padding: '0 30px',
        boxSizing: 'border-box',
        background: `linear-gradient(160deg, ${hexA(p.surface, 0.95)}, ${hexA(p.background, 0.92)})`,
        border: `1.5px solid ${hexA(v > 0.01 ? col : p.textColor, v > 0.01 ? 0.6 : 0.14)}`,
        boxShadow: `0 24px 60px ${hexA('#000000', 0.45)}, 0 0 ${v * 50}px ${hexA(col, 0.35)}`,
        opacity: clamp(inT * 1.5) * (1 - thrown) * (1 - blow),
        translate: `${shake - thrown * 700 + dir * blow * 500}px ${mix(160, 0, inT) + blow * (i - 1.5) * 120}px`,
        rotate: `${thrown * -10 + dir * blow * 14}deg`,
        filter: blow > 0 ? `blur(${blow * 14}px)` : undefined,
        fontFamily: FONTS.spacemono,
        color: p.textColor,
      }}
    >
      <div style={{ width: 64, height: 64, borderRadius: 18, background: hexA(p.textColor, 0.08), display: 'grid', placeItems: 'center', flexShrink: 0 }}>
        <svg viewBox="0 0 24 24" width={38} height={38}>
          <rect x="4" y="7" width="16" height="12" rx="4" fill="none" stroke={p.textColor} strokeWidth="1.8" />
          <line x1="12" y1="3" x2="12" y2="7" stroke={p.textColor} strokeWidth="1.8" />
          <circle cx="9.2" cy="12.5" r="1.4" fill={p.textColor} />
          <circle cx="14.8" cy="12.5" r="1.4" fill={p.textColor} />
        </svg>
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 42, fontWeight: 700, letterSpacing: '-0.01em' }}>{q.agent}</div>
        <div style={{ fontSize: 30, opacity: 0.6, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{q.scope}</div>
      </div>
      <div
        style={{
          flexShrink: 0,
          padding: '14px 22px',
          borderRadius: 14,
          fontSize: 28,
          fontWeight: 700,
          letterSpacing: '0.14em',
          color: q.v === 'ask' ? '#12001F' : p.textColor,
          background: col,
          boxShadow: `0 0 30px ${hexA(col, 0.6)}`,
          scale: String(Math.max(0, v)),
          rotate: `${(1 - v) * -12}deg`,
          opacity: clamp(v * 3),
        }}
      >
        {label}
      </div>
    </div>
  );
}

function Proof({ value, n, frame, at, p, top, out }: { value: string; n: number; frame: number; at: number; p: P; top: number; out: number }) {
  const [title, desc = ''] = value.split('|');
  const t = prog(frame, at, 26, ease.out);
  const line = prog(frame, at + 4, 30, ease.inOutSoft);
  return (
    <div style={{ position: 'absolute', left: 110, right: 110, top, opacity: clamp(t * 1.4) * (1 - out), translate: `${mix(-40, 0, t) - out * 40}px 0`, filter: t < 1 ? `blur(${(1 - t) * 10}px)` : undefined }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 26 }}>
        <span style={{ fontFamily: FONTS.spacemono, fontSize: 32, color: p.accent, letterSpacing: '0.1em', filter: 'brightness(1.3)' }}>0{n}</span>
        <span style={{ ...displayFace(p.font), fontSize: 92, lineHeight: 1, letterSpacing: '-0.03em' }}>{title}</span>
      </div>
      <div style={{ marginLeft: 80, marginTop: 10, fontFamily: FONTS.syne, fontSize: 44, lineHeight: 1.2, opacity: 0.82 }}>{desc}</div>
      <div style={{ marginTop: 26, height: 2, background: `linear-gradient(90deg, ${hexA(p.accent, 0.8)}, transparent)`, scale: `${line} 1`, transformOrigin: '0 50%' }} />
    </div>
  );
}

export default function LaunchReel(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const cx = W / 2;
  const end = video.durationInFrames;

  const IMPACT = T.bars(1);
  const SECTION = T.bars(2); // proof points
  const CTA = T.bars(3);
  const hasImg = !!p.productImage;

  // Bar 1: the hook and the queue.
  const hookT = prog(frame, 0, 30, ease.out);
  const hookOut = prog(frame, IMPACT - 10, 14, ease.in);

  // Impact.
  const flash = keys(frame, [IMPACT - 2, IMPACT + 2, IMPACT + 30], [0, 1, 0], [ease.out, ease.outSoft]);
  const shock = prog(frame, IMPACT, 64, ease.out);
  const shake = frame >= IMPACT && frame < IMPACT + 18 ? Math.sin(frame * 2.1) * (1 - (frame - IMPACT) / 18) * 12 : 0;
  const stamp = prog(frame, IMPACT - 8, 14, ease.in); // falls onto the frame
  const settle = prog(frame, IMPACT + 6, 20, ease.backOut);
  // Seal + title rise to the top when the proof points arrive.
  const rise = prog(frame, SECTION - 14, 36, ease.inOut);
  const sealSize = mix(mix(1600, 520, stamp) * mix(1.04, 1, settle), 300, rise);
  const sealY = mix(720, 330, rise);
  const titleSize = p.product.length > 10 ? mix(160, 128, rise) : mix(210, 168, rise);
  const titleY = mix(1200, 660, rise);
  // After the proof points land, the seal sends out a soft pulse ring on every beat.
  const pulses = frame >= SECTION + T.beats(3) && frame < end - 30 ? [0, 1].map((k) => ((frame - SECTION) + k * T.beat) % T.beats(2) / T.beats(2)) : [];
  const push = mix(1, 1.04, prog(frame, IMPACT, end - IMPACT, ease.inOutSoft));
  const outro = prog(frame, end - 36, 36, ease.inOut);

  // Bar 4: product image swaps in for the proof points (when supplied), CTA pops on the downbeat.
  const proofOut = hasImg ? prog(frame, CTA - 10, 20, ease.in) : 0;
  const imgT = prog(frame, CTA, 36, ease.out);
  const ctaT = prog(frame, CTA + (hasImg ? T.beat : 0), 24, ease.backOut);

  const titleBlock = {
    position: 'absolute' as const,
    left: 0,
    width: W,
    top: titleY - titleSize / 2,
    textAlign: 'center' as const,
    ...displayFace(p.font),
    fontSize: titleSize,
    lineHeight: 1,
    letterSpacing: '-0.04em',
    whiteSpace: 'nowrap' as const,
  };

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, color: p.textColor, fontFamily: FONTS.syne }}>
      <Backdrop
        base={p.background}
        frame={frame}
        grid={{ opacity: 0.06, size: 44, y: -frame * 0.15 }}
        lift={hexA(p.accent, 0.08)}
        glows={[
          { x: cx, y: sealY, size: mix(900, 1500, prog(frame, IMPACT, 40)), color: hexA(p.accent, 0.45), opacity: keys(frame, [0, IMPACT, IMPACT + 40, end], [0.35, 1, 0.75, 0.7]) },
          { x: W * 0.05, y: H * 0.92, size: 1300, color: hexA(p.accent2, 0.35), opacity: 0.55 + 0.2 * Math.sin(frame / 40) },
          { x: W * 0.95, y: H * 0.15, size: 1000, color: hexA(p.accent2, 0.25), opacity: prog(frame, IMPACT, 60) * 0.8 },
        ]}
        grain={0}
        vignette={0.55}
      />
      {/* club light cones swing above everything */}
      {[0.2, 0.5, 0.8].map((k, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: W * k - 280,
            top: -160,
            width: 560,
            height: H * 1.1,
            background: `linear-gradient(180deg, ${hexA(i === 1 ? p.accent2 : p.accent, 0.3)}, transparent 70%)`,
            clipPath: 'polygon(46% 0, 54% 0, 100% 100%, 0 100%)',
            rotate: `${(i - 1) * 16 + Math.sin(frame / 45 + i * 2) * 6}deg`,
            transformOrigin: '50% 0',
            mixBlendMode: 'screen',
            filter: 'blur(22px)',
            opacity: mix(0.45, 1, prog(frame, IMPACT, 30)),
          }}
        />
      ))}

      <AbsoluteFill style={{ scale: String(push), translate: `${shake}px ${shake * 0.6}px`, opacity: 1 - outro }}>
        <Dust frame={frame} width={W} height={H} count={60} color={p.accent} seed={9} speed={1.1} opacity={0.45} />

        {/* ── Bar 1: the hook + the queue ── */}
        {frame < IMPACT + 30 && (
          <>
            <div style={{ position: 'absolute', left: 90, right: 90, top: 300, opacity: hookT * (1 - hookOut), translate: `0 ${mix(30, 0, hookT) - hookOut * 40}px` }}>
              <div style={{ fontFamily: FONTS.spacemono, fontSize: 32, letterSpacing: '0.3em', color: p.accent, textTransform: 'uppercase', filter: 'brightness(1.3)' }}>● {p.url}/api · live</div>
              <div style={{ ...displayFace(p.font), fontSize: 124, lineHeight: 0.98, letterSpacing: '-0.035em', marginTop: 24, textWrap: 'balance' }}>{p.hook}</div>
            </div>
            {QUEUE.map((_, i) => (
              <RequestChip key={i} i={i} frame={frame} p={p} W={W} impact={IMPACT} />
            ))}
          </>
        )}

        {/* ── Impact ── */}
        <Streaks frame={frame} start={IMPACT - 50} dur={50} direction="in" count={120} width={W} height={H} cx={cx} cy={720} seed={3} intensity={0.7} color={p.accent} highlight="#ffffff" />
        <svg style={{ position: 'absolute', inset: 0 }} width={W} height={H}>
          <circle cx={cx} cy={720} r={280 + shock * 900} fill="none" stroke={p.accent} strokeWidth={mix(14, 1, shock)} opacity={frame >= IMPACT ? (1 - shock) * 0.85 : 0} />
          <circle cx={cx} cy={720} r={280 + prog(frame, IMPACT + 5, 70) * 650} fill="none" stroke={p.accent2} strokeWidth={mix(4, 0.5, prog(frame, IMPACT + 5, 70))} opacity={frame >= IMPACT + 5 ? (1 - prog(frame, IMPACT + 5, 70)) * 0.6 : 0} />
        </svg>
        <Streaks frame={frame} start={IMPACT} dur={52} direction="out" count={170} width={W} height={H} cx={cx} cy={720} seed={11} intensity={1.1} color={p.accent} highlight="#ffffff" />

        {pulses.length > 0 && (
          <svg style={{ position: 'absolute', inset: 0 }} width={W} height={H}>
            {pulses.map((u, k) => (
              <circle key={k} cx={cx} cy={sealY} r={sealSize * 0.52 + ease.out(u) * 260} fill="none" stroke={p.accent} strokeWidth={mix(5, 0.5, u)} opacity={(1 - u) * 0.6} />
            ))}
          </svg>
        )}

        {/* ── The seal ── */}
        {frame >= IMPACT - 8 && (
          <div
            style={{
              position: 'absolute',
              left: cx - sealSize / 2,
              top: sealY - sealSize / 2,
              rotate: `${mix(-30, 0, stamp) + mix(6, 0, settle)}deg`,
              opacity: clamp(stamp * 2),
              filter: `drop-shadow(0 30px 50px ${hexA('#000000', 0.55)}) drop-shadow(0 0 ${60 + 20 * Math.sin(frame / 22)}px ${hexA(p.accent, 0.65)})`,
            }}
          >
            <Seal size={sealSize} p={p} spin={frame * 0.3} />
          </div>
        )}

        {/* ── Title ── */}
        {frame >= IMPACT && (
          <>
            <div style={{ position: 'absolute', width: W, top: titleY - titleSize / 2 - 64, textAlign: 'center', fontFamily: FONTS.spacemono, fontSize: 32, letterSpacing: '0.34em', textTransform: 'uppercase', color: p.accent, filter: 'brightness(1.3)', opacity: prog(frame, IMPACT + 8, 22) }}>
              {p.eyebrow}
            </div>
            <SweepReveal frame={frame} start={IMPACT + 6} dur={32} style={titleBlock}>
              <span style={{ backgroundImage: `linear-gradient(165deg, ${p.textColor} 0%, ${p.textColor} 55%, ${p.accent} 125%)`, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', paddingBottom: titleSize * 0.15 }}>{p.product}</span>
            </SweepReveal>
            <Glint frame={frame} start={T.bars(4)} dur={44} style={titleBlock}>
              {p.product}
            </Glint>
            <WordsIn
              text={p.tagline}
              frame={frame}
              start={IMPACT + T.beat}
              style={{ position: 'absolute', left: 80, width: W - 160, top: titleY + titleSize * 0.6, justifyContent: 'center', fontSize: 52, fontWeight: 700, letterSpacing: '-0.01em', opacity: 0.9 }}
            />
          </>
        )}

        {/* ── Bar 3: proof points on the beats ── */}
        {frame >= SECTION - 4 && (
          <>
            <Proof value={p.point1} n={1} frame={frame} at={SECTION + 6} p={p} top={900} out={proofOut} />
            <Proof value={p.point2} n={2} frame={frame} at={SECTION + 6 + T.beat} p={p} top={1115} out={proofOut} />
            <Proof value={p.point3} n={3} frame={frame} at={SECTION + 6 + T.beats(2)} p={p} top={1330} out={proofOut} />
          </>
        )}

        {/* ── Bar 4: optional product screenshot ── */}
        {hasImg && frame >= CTA && (
          <div
            style={{
              position: 'absolute',
              left: 110,
              width: W - 220,
              top: 900,
              height: 600,
              borderRadius: 36,
              overflow: 'hidden',
              border: `2px solid ${hexA(p.accent, 0.6)}`,
              boxShadow: `0 40px 100px ${hexA('#000000', 0.55)}, 0 0 80px ${hexA(p.accent, 0.35)}`,
              opacity: imgT,
              translate: `0 ${mix(80, 0, imgT) + Math.sin(frame / 30) * 6}px`,
              rotate: `${mix(4, -1.5, imgT)}deg`,
            }}
          >
            <Img src={p.productImage} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
        )}

        {/* ── CTA ── */}
        <div style={{ position: 'absolute', width: W, top: 1590, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26 }}>
          <div
            style={{
              fontWeight: 800,
              fontSize: 54,
              padding: '28px 60px',
              borderRadius: 999,
              color: p.background,
              background: p.textColor,
              boxShadow: `0 0 0 6px ${hexA(p.accent, 0.7)}, 0 24px 70px ${hexA(p.accent, 0.55)}`,
              scale: String(Math.max(0, ctaT)),
              opacity: clamp(ctaT * 3),
              whiteSpace: 'nowrap',
            }}
          >
            {p.cta} →
          </div>
          <div style={{ fontFamily: FONTS.spacemono, fontSize: 40, letterSpacing: '0.12em', opacity: prog(frame, CTA + (hasImg ? T.beat : 0) + 10, 24) * 0.85 }}>{p.url}</div>
        </div>

        {/* confetti-like spark specks after the impact, drifting with drag */}
        {frame >= IMPACT &&
          Array.from({ length: 26 }, (_, i) => {
            const a = rand(i * 3.3) * Math.PI * 2;
            const sp = 9 + rand(i * 7.1) * 14;
            const t = frame - IMPACT;
            const d = (sp * (1 - Math.exp(-t / 22))) * 22;
            const x = cx + Math.cos(a) * d;
            const y = 720 + Math.sin(a) * d + t * 0.6;
            const o = clamp(1 - t / 140);
            const c = [p.accent, p.accent2, p.pop][i % 3];
            return <div key={i} style={{ position: 'absolute', left: x, top: y, width: 10, height: 10, borderRadius: i % 2 ? 2 : 5, background: c, opacity: o, rotate: `${t * (i % 2 ? 4 : -3)}deg`, boxShadow: `0 0 12px ${c}` }} />;
          })}
      </AbsoluteFill>

      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 37%, ${hexA('#ffffff', flash)} 0%, ${hexA(p.accent, flash * 0.6)} 25%, transparent 62%)`, mixBlendMode: 'screen' }} />
      <FilmOverlay grain={0.06} vignette={0.45} frame={frame} />
    </AbsoluteFill>
  );
}
