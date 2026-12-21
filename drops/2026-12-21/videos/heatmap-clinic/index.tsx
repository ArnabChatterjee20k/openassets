import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, font, image, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, Dust, FilmOverlay, Glint, Streaks, SweepReveal, WordsIn, clamp, displayFace, ease, gradientText, hexA, keys, mix, prog, rand, tempo, typed } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Heatmap Clinic',
  category: 'event',
  description:
    'Live-workshop invite: a Google Maps rank grid pings in beat by beat, then snaps aside as the event title hits; date, time, host card and RSVP land on the beat while ranks improve in the background.',
  tags: ['event', 'webinar', 'workshop', 'local seo', 'heatmap', 'invite'],
};

// 60 fps on a 120 BPM grid: 1 beat = 30 frames, 1 bar = 120 frames. 8 s.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1920, height: 1080, fps: FPS, durationInFrames: T.bars(4) };

export const schema = z.object({
  scanning: text('Opening scan caption').default('Scanning 49 points · 3 mi'),
  eyebrow: text().default('Live workshop · Free'),
  title: textarea('Title (line breaks kept)').default('Heatmap\nClinic'),
  subtitle: textarea().default('Read your first local rank heatmap, live, with real audits from the community.'),
  date: text().default('Thu 14 Jan 2027'),
  time: text().default('18:00 GMT · 60 min'),
  host: text('Host name').default('Priya Natarajan'),
  hostRole: text('Host role').default('Maintainer, Rankfront'),
  hostPhoto: image('Host photo (optional)').default(''),
  cta: text('Call to action').default('Save your seat → rankfront.dev/live'),
  font: font('Title font').default('climate'),
  background: color().default('#0D1B1E'),
  surface: color('Map').default('#16302F'),
  accent: color('Rank 1–3 / accent').default('#D4FF3A'),
  accent2: color('Rank 4–10').default('#3FA7A0'),
  pop: color('Rank 11+').default('#FF5A36'),
  textColor: color('Text').default('#EAF4EF'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  forest: { background: '#0E1A14', surface: '#18291F', accent: '#B5E550', accent2: '#4E8A5B', pop: '#FF9F43', textColor: '#EAF2DC', title: 'Office\nHours', eyebrow: 'Monthly · Open to all' },
  blueprint: { background: '#0F3B8C', surface: '#134AA8', accent: '#FFDD00', accent2: '#7FB2FF', pop: '#FF5A36', textColor: '#EAF2FF', font: 'archivo', title: 'AGENCY\nMEETUP', date: 'Wed 3 Feb 2027', time: 'Leeds · Doors 18:30' },
  riso: { background: '#F4EFE6', surface: '#EAE2D3', accent: '#FF48B0', accent2: '#0078BF', pop: '#FFB000', textColor: '#1F2A6B', font: 'anton', title: 'HEATMAP\nCLINIC' },
};

type P = z.infer<typeof schema>;

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 140;
};

const N = 7;
const DOTS = Array.from({ length: N * N }, (_, k) => {
  const i = k % N, j = Math.floor(k / N);
  const dx = i - 3, dy = j - 3;
  const d = Math.hypot(dx, dy);
  const rank = Math.max(1, Math.round(0.6 + d ** 1.5 * 1.05 + Math.max(0, dx) * 1.1 + (rand(k * 3.7) - 0.45) * 2));
  return { i, j, d, rank };
});

const IMPACT = T.bars(1);

/** The rank grid: dots ping in from the centre on the beat; later ranks improve one by one. */
function RankGrid({ frame, p, cx, cy, size }: { frame: number; p: P; cx: number; cy: number; size: number }) {
  const step = size / (N - 1 + 1.2);
  const r = step * 0.34;
  const col = (rank: number) => (rank <= 3 ? p.accent : rank <= 10 ? p.accent2 : p.pop);
  const half = (step * (N - 1)) / 2 + step * 0.6;
  const sweep = frame * 2.4;
  const dark = isDark(p.background);
  return (
    <div style={{ position: 'absolute', left: cx - half, top: cy - half, width: half * 2, height: half * 2 }}>
      {/* map plate with hard print shadow */}
      <div style={{ position: 'absolute', inset: 0, translate: `${step * 0.22}px ${step * 0.22}px`, borderRadius: step * 0.4, background: p.accent, opacity: prog(frame, 4, 30) }} />
      <div style={{ position: 'absolute', inset: 0, borderRadius: step * 0.4, background: p.surface, overflow: 'hidden', opacity: prog(frame, 0, 24), boxShadow: `0 40px 90px rgba(0,0,0,${dark ? 0.5 : 0.15})` }}>
        <svg width={half * 2} height={half * 2} style={{ position: 'absolute', inset: 0 }}>
          <path d={`M${-20} ${half * 0.6} C ${half * 0.5} ${half * 0.44}, ${half * 0.8} ${half * 0.96}, ${half * 1.24} ${half * 0.8} S ${half * 1.9} ${half * 0.24}, ${half * 2.1} ${half * 0.4}`} fill="none" stroke={hexA(p.accent2, 0.3)} strokeWidth={step * 0.4} strokeLinecap="round" />
          {Array.from({ length: 8 }, (_, k) => (
            <g key={k} stroke={hexA(p.textColor, dark ? 0.07 : 0.14)} strokeWidth={k % 3 === 1 ? 7 : 2}>
              <line x1={(k + 0.5) * half * 0.25} y1={0} x2={(k + 0.5) * half * 0.25 + 30} y2={half * 2} />
              <line x1={0} y1={(k + 0.5) * half * 0.25} x2={half * 2} y2={(k + 0.5) * half * 0.25 - 30} />
            </g>
          ))}
        </svg>
        <div
          style={{
            position: 'absolute',
            left: half - half * 1.2,
            top: half - half * 1.2,
            width: half * 2.4,
            height: half * 2.4,
            borderRadius: '50%',
            background: `conic-gradient(from ${sweep}deg, ${hexA(p.accent, 0)} 0deg, ${hexA(p.accent, 0.32)} 70deg, ${hexA(p.accent, 0)} 72deg, transparent 360deg)`,
          }}
        />
      </div>
      {/* beat pings from the pin during the build */}
      <svg width={half * 2} height={half * 2} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
        {[0, 1, 2, 3].map((b) => {
          const at = b * T.beat;
          const k = prog(frame, at, 50, ease.out);
          if (frame < at || k >= 1) return null;
          return <circle key={b} cx={half} cy={half} r={step * 0.6 + k * half * 1.1} fill="none" stroke={p.accent} strokeWidth={mix(6, 1, k)} opacity={(1 - k) * 0.7} />;
        })}
      </svg>
      {DOTS.map(({ i, j, d, rank }, k) => {
        if (i === 3 && j === 3) return null;
        const at = 6 + d * 22;
        const s = prog(frame, at, 22, ease.backOut);
        if (s <= 0) return null;
        // Bar 4: the near ring improves, one dot per few frames.
        const flipAt = T.bars(3) + 6 + rand(k * 9.1) * 60;
        const canImprove = rank > 3 && d < 2.9;
        const f = canImprove ? prog(frame, flipAt, 14, ease.out) : 0;
        const shown = f > 0.5 ? Math.max(1, rank - 4 - Math.round(rand(k) * 2)) : rank;
        const c = col(shown);
        const pop = canImprove ? keys(frame, [flipAt, flipAt + 6, flipAt + 20], [1, 1.25, 1], [ease.out, ease.inOut]) : 1;
        return (
          <div
            key={k}
            style={{
              position: 'absolute',
              left: half + (i - 3) * step - r,
              top: half + (j - 3) * step - r,
              width: r * 2,
              height: r * 2,
              borderRadius: '50%',
              background: c,
              scale: String(s * pop),
              display: 'grid',
              placeItems: 'center',
              fontFamily: FONTS.spacemono,
              fontWeight: 700,
              fontSize: r * 0.95,
              letterSpacing: '-0.04em',
              color: isDark(c) ? '#ffffff' : '#0D1B1E',
              boxShadow: shown <= 3 ? `0 0 ${r * 1.4}px ${hexA(c, 0.7)}, inset 0 -${r * 0.15}px 0 rgba(0,0,0,0.15)` : `inset 0 -${r * 0.15}px 0 rgba(0,0,0,0.15)`,
            }}
          >
            {shown}
          </div>
        );
      })}
      {/* pin */}
      <svg
        viewBox="0 0 256 256"
        width={step * 1.6}
        height={step * 1.6}
        style={{
          position: 'absolute',
          left: half - step * 0.8,
          top: half - step * 1.48 + mix(-80, 0, prog(frame, 0, 26, ease.backOut)) + Math.sin(frame / 20) * 4,
          opacity: prog(frame, 0, 12),
          overflow: 'visible',
          filter: `drop-shadow(0 8px 10px rgba(0,0,0,0.5)) drop-shadow(0 0 22px ${hexA(p.accent, 0.8)})`,
        }}
      >
        <path d="M128 236 C 96 186 52 146 52 100 A 76 76 0 0 1 204 100 C 204 146 160 186 128 236 Z" fill={p.accent} stroke={p.background} strokeWidth="12" strokeLinejoin="round" />
        <circle cx="128" cy="100" r="30" fill={p.background} />
      </svg>
    </div>
  );
}

function Chip({ label, frame, at, p, dot }: { label: string; frame: number; at: number; p: P; dot: string }) {
  if (!label) return null;
  const s = prog(frame, at, 24, ease.backOut);
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 14,
        padding: '12px 22px',
        borderRadius: 10,
        border: `3px solid ${p.textColor}`,
        boxShadow: `8px 8px 0 ${p.textColor}`,
        background: p.background,
        fontFamily: FONTS.spacemono,
        fontWeight: 700,
        fontSize: 34,
        letterSpacing: '0.02em',
        whiteSpace: 'nowrap',
        color: p.textColor,
        scale: String(s),
        opacity: clamp(s * 3),
        transformOrigin: 'left center',
      }}
    >
      <span style={{ width: 16, height: 16, borderRadius: '50%', background: dot, boxShadow: `0 0 14px ${dot}` }} />
      {label}
    </div>
  );
}

export default function HeatmapClinic(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const end = video.durationInFrames;
  const dark = isDark(p.background);

  const move = prog(frame, IMPACT - 4, 44, ease.inOut);
  const gridCx = mix(W / 2, 1490, move);
  const gridCy = mix(H / 2 - 20, 500, move);
  const gridSize = mix(720, 600, move);
  const scanText = typed(frame, 20, FPS, 26, p.scanning);
  const scanOut = prog(frame, IMPACT - 10, 14, ease.in);
  const flash = keys(frame, [IMPACT - 2, IMPACT + 2, IMPACT + 24], [0, 0.85, 0], [ease.out, ease.outSoft]);
  const shake = frame >= IMPACT && frame < IMPACT + 14 ? Math.sin(frame * 2.1) * (1 - (frame - IMPACT) / 14) * 7 : 0;
  const push = mix(1, 1.04, prog(frame, 0, end, ease.inOutSoft));
  const outro = prog(frame, end - 30, 30, ease.inOut);

  const lines = p.title.split('\n');
  const longest = Math.max(...lines.map((l) => l.length), 4);
  const isClimate = p.font === 'climate';
  const TITLE = Math.min(150, 880 / (longest * (isClimate ? 0.98 : p.font === 'anton' ? 0.5 : 0.7)));
  const L = 130;
  const titleTop = 250;
  const titleBlock = {
    position: 'absolute' as const,
    left: L,
    top: titleTop,
    ...displayFace(p.font),
    fontSize: TITLE,
    lineHeight: isClimate ? 0.98 : 0.9,
    letterSpacing: isClimate ? '-0.02em' : '-0.01em',
    textTransform: 'uppercase' as const,
    whiteSpace: 'pre' as const,
  };
  const subTop = titleTop + TITLE * lines.length * (isClimate ? 0.98 : 0.9) + 34;
  const initials = p.host.split(' ').map((w) => w[0] ?? '').join('').slice(0, 2).toUpperCase();
  const hostIn = prog(frame, IMPACT + T.beats(3), 30, ease.out);
  const ctaIn = prog(frame, T.bars(2), 26, ease.backOut);

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, color: p.textColor, fontFamily: FONTS.familjen }}>
      <Backdrop
        base={p.background}
        frame={frame}
        grid={{ opacity: dark ? 0.06 : 0.1, size: 44, y: -frame * 0.15, color: dark ? '255,255,255' : '31,42,107' }}
        glows={[
          { x: gridCx, y: gridCy, size: 1500, color: hexA(p.accent2, dark ? 0.45 : 0.3), opacity: 0.7 + 0.2 * Math.sin(frame / 40) },
          { x: 300, y: 980, size: 1300, color: hexA(p.accent, dark ? 0.16 : 0.2), opacity: prog(frame, IMPACT, 60) },
        ]}
        grain={0}
        vignette={dark ? 0.5 : 0.1}
      />
      <Dust frame={frame} width={W} height={H} count={50} color={p.accent} seed={4} opacity={dark ? 0.4 : 0.25} speed={0.8} />

      <AbsoluteFill style={{ scale: String(push), translate: `${shake}px ${shake * 0.4}px`, opacity: 1 - outro }}>
        <RankGrid frame={frame} p={p} cx={gridCx} cy={gridCy} size={gridSize} />
        {/* Bar 1 caption: the scan typing out under the grid */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            width: W,
            top: H / 2 + 400,
            textAlign: 'center',
            fontFamily: FONTS.spacemono,
            fontWeight: 700,
            fontSize: 40,
            letterSpacing: '0.16em',
            textTransform: 'uppercase',
            color: p.textColor,
            opacity: (1 - scanOut) * prog(frame, 14, 12),
            translate: `0 ${scanOut * 30}px`,
          }}
        >
          {scanText}
          <span style={{ color: p.accent, opacity: Math.floor(frame / 15) % 2 ? 1 : 0 }}>▮</span>
        </div>
        <Streaks frame={frame} start={IMPACT} dur={44} direction="out" count={150} width={W} height={H} cx={gridCx} cy={gridCy} seed={7} intensity={dark ? 0.9 : 0.5} color={p.accent} highlight="#ffffff" />

        {/* CTA under the grid, lands on bar 3 */}
        <div style={{ position: 'absolute', left: gridCx - 420, width: 840, top: 870, display: 'flex', justifyContent: 'center' }}>
          <div
            style={{
              padding: '22px 40px',
              borderRadius: 14,
              background: p.accent,
              color: isDark(p.accent) ? '#ffffff' : '#0D1B1E',
              fontWeight: 700,
              fontSize: 44,
              whiteSpace: 'nowrap',
              boxShadow: `10px 10px 0 ${dark ? p.accent2 : p.textColor}`,
              scale: String(ctaIn),
              opacity: clamp(ctaIn * 3),
            }}
          >
            {p.cta}
          </div>
        </div>

        {/* Left column */}
        <div
          style={{
            position: 'absolute',
            left: L,
            top: 186,
            fontFamily: FONTS.spacemono,
            fontWeight: 700,
            fontSize: 34,
            letterSpacing: '0.3em',
            textTransform: 'uppercase',
            color: dark ? p.accent : p.textColor,
            opacity: prog(frame, IMPACT + 8, 20),
            translate: `${mix(-30, 0, prog(frame, IMPACT + 8, 30))}px 0`,
          }}
        >
          <span style={{ display: 'inline-block', width: 18, height: 18, borderRadius: '50%', background: p.pop, marginRight: 18, opacity: 0.6 + 0.4 * Math.sin(frame / 6) }} />
          {p.eyebrow}
        </div>
        {frame >= IMPACT && (
          <>
            <SweepReveal frame={frame} start={IMPACT} dur={30} style={titleBlock}>
              <span style={gradientText(`linear-gradient(165deg, ${p.textColor} 40%, ${p.accent} 125%)`, TITLE)}>{p.title}</span>
            </SweepReveal>
            <Glint frame={frame} start={T.bars(2) + 10} dur={46} style={titleBlock}>
              {p.title}
            </Glint>
          </>
        )}
        <WordsIn
          text={p.subtitle}
          frame={frame}
          start={IMPACT + 26}
          stagger={3}
          style={{ position: 'absolute', left: L, top: subTop, width: 860, fontSize: 46, lineHeight: 1.28, opacity: 0.88 }}
        />
        <div style={{ position: 'absolute', left: L, top: subTop + 160, display: 'flex', gap: 24 }}>
          <Chip label={p.date} frame={frame} at={IMPACT + T.beats(2)} p={p} dot={p.accent} />
          <Chip label={p.time} frame={frame} at={IMPACT + T.beats(2) + 6} p={p} dot={p.pop} />
        </div>

        {/* Host card */}
        <div
          style={{
            position: 'absolute',
            left: L,
            top: subTop + 280,
            display: 'flex',
            alignItems: 'center',
            gap: 26,
            opacity: hostIn,
            translate: `0 ${mix(40, 0, hostIn)}px`,
            filter: hostIn < 1 ? `blur(${(1 - hostIn) * 10}px)` : undefined,
          }}
        >
          <div style={{ width: 112, height: 112, borderRadius: '50%', padding: 5, background: `conic-gradient(from ${frame * 2}deg, ${p.accent}, ${p.accent2}, ${p.accent})` }}>
            {p.hostPhoto ? (
              <Img src={p.hostPhoto} style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover', border: `4px solid ${p.background}` }} />
            ) : (
              <div style={{ width: '100%', height: '100%', borderRadius: '50%', background: p.surface, border: `4px solid ${p.background}`, display: 'grid', placeItems: 'center', fontFamily: FONTS.spacemono, fontWeight: 700, fontSize: 40, color: p.textColor }}>{initials}</div>
            )}
          </div>
          <div>
            <div style={{ fontSize: 46, fontWeight: 700, lineHeight: 1.1 }}>{p.host}</div>
            <div style={{ fontFamily: FONTS.spacemono, fontSize: 30, letterSpacing: '0.08em', opacity: 0.7, marginTop: 6 }}>{p.hostRole}</div>
          </div>
        </div>
      </AbsoluteFill>

      <AbsoluteFill style={{ background: `radial-gradient(circle at ${gridCx}px ${gridCy}px, ${hexA('#ffffff', flash)} 0%, ${hexA(p.accent, flash * 0.5)} 25%, transparent 60%)`, mixBlendMode: dark ? 'screen' : 'multiply', pointerEvents: 'none' }} />
      <FilmOverlay grain={0.05} vignette={dark ? 0.4 : 0.1} frame={frame} />
    </AbsoluteFill>
  );
}
