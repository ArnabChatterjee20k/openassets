import type { CSSProperties, ReactNode } from 'react';
import { z } from 'zod';
import { color, font, image, num, text, textarea } from '@/lib/params';
import { FONTS, type FontKey } from '@/lib/fonts';
import type { AssetMeta, BannerSize } from '@/lib/types';
import { Backdrop, displayFace, hexA, rand } from '@/kit';

export const meta: AssetMeta = {
  kind: 'banner',
  name: 'Whole Studio, One Agent',
  description:
    'Magazine-cover launch banner for Inkfish: a big serif cover line with one italic word, and a storyboard of four panels (board → style → voice → render) joined by a glowing photophore trail with live department chips.',
  tags: ['hero', 'launch', 'social', 'animation', 'ai agent', 'storyboard'],
};

export const schema = z.object({
  eyebrow: text().default('PL. 01 · Inkfish Studio'),
  headline: text('Headline (*word* = italic accent)').default('Your whole animation studio, in *one* agent.'),
  body: textarea().default('Describe a cartoon. Inkfish writes it, boards it, casts the voices, animates and renders it in about four minutes.'),
  cta: text('Button (empty to hide)').default('Start a film, free'),
  price: text('Price chip (empty to hide)').default('Creator · $24/mo'),
  chip1: text('Done chip').default('Script ✓  Voices ✓'),
  chip2: text('Progress chip').default('Animating'),
  progress: num(0, 100, 1, 'Progress %').default(72),
  font: font('Headline font').default('dmserif'),
  background: color().default('#021B26'),
  surface: color('Panels').default('#06303F'),
  accent: color('Glow').default('#2EF2C4'),
  accent2: color('Current').default('#1B7FA6'),
  pop: color('Pop dot').default('#FF7A59'),
  textColor: color('Text').default('#E6FFFA'),
  logo: image('Logo (optional)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'ink-gold': { background: '#0D0D0F', surface: '#1C1C20', accent: '#C9A45C', accent2: '#6E6A62', pop: '#E8D9B5', textColor: '#F3EDE2', font: 'bodoni', headline: 'An animation studio that fits in *one* prompt.' },
  riso: { background: '#F4EFE6', surface: '#EAE2D3', accent: '#FF48B0', accent2: '#0078BF', pop: '#FFE800', textColor: '#1F2A6B', eyebrow: 'Launch week · 40% off' },
  lilac: { background: '#E9E3F5', surface: '#D6CCEC', accent: '#5E4AE3', accent2: '#F49CBB', pop: '#2EC4B6', textColor: '#231942', font: 'instrument', headline: 'Make the cartoon. Skip the *studio*.' },
  minimal: { chip1: '', chip2: '', price: '', eyebrow: 'Inkfish', body: 'One agent. Script to screen.' },
};

type P = z.infer<typeof schema> & BannerSize;

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 140;
};

/** "Make it *one* agent" → spans, with the starred word in italic accent. */
function CoverLine({ text: t, p, size }: { text: string; p: P; size: number }) {
  const parts = t.split('*');
  return (
    <>
      {parts.map((s, i) =>
        i % 2 ? (
          <span key={i} style={{ ...displayFace(p.font as FontKey, { italic: true }), color: p.accent, textShadow: isDark(p.background) ? `0 0 ${size * 0.35}px ${hexA(p.accent, 0.45)}` : undefined }}>
            {s}
          </span>
        ) : (
          <span key={i}>{s}</span>
        ),
      )}
    </>
  );
}

const STAGES = ['Board', 'Style', 'Voice', 'Render'];

/** One storyboard panel of the same lighthouse shot, progressing from sketch to final frame. */
function Panel({ x, y, w, stage, p, i }: { x: number; y: number; w: number; stage: number; p: P; i: number }) {
  const h = (w * 9) / 16;
  const dark = isDark(p.background);
  const ink = p.textColor;
  const sea = stage >= 1 ? p.accent2 : 'none';
  const line = (o: number) => ({ stroke: ink, strokeOpacity: o, strokeWidth: 1.1, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const });
  const sketch = stage === 0;
  const lbl = Math.max(9, w * 0.055);
  const sky = stage >= 1 ? `url(#sky-${i})` : hexA(p.surface, 1);
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: w,
        height: h,
        borderRadius: w * 0.035,
        overflow: 'hidden',
        background: p.surface,
        border: `1px solid ${hexA(ink, stage === 3 ? 0.4 : 0.16)}`,
        boxShadow: stage === 3 ? `0 0 0 1px ${hexA(p.accent, 0.5)}, 0 ${w * 0.04}px ${w * 0.16}px ${hexA(p.accent, dark ? 0.3 : 0.25)}` : `0 ${w * 0.03}px ${w * 0.1}px rgba(0,0,0,${dark ? 0.35 : 0.12})`,
      }}
    >
      <svg viewBox="0 0 160 90" width={w} height={h} style={{ display: 'block' }}>
        <defs>
          <linearGradient id={`sky-${i}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={dark ? '#03121A' : '#1E2B4F'} />
            <stop offset="1" stopColor={stage === 3 ? hexA(p.accent2, 1) : dark ? '#0A3A4C' : '#3A4E7A'} />
          </linearGradient>
          <radialGradient id={`moon-${i}`}>
            <stop offset="0" stopColor="#FFF6E0" stopOpacity="0.6" />
            <stop offset="1" stopColor="#FFF6E0" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`beam-${i}`} x1="0" x2="1">
            <stop offset="0" stopColor={p.accent} stopOpacity="0.75" />
            <stop offset="1" stopColor={p.accent} stopOpacity="0" />
          </linearGradient>
        </defs>
        <rect width="160" height="90" fill={sky} />
        {/* sketch construction: thirds grid + horizon guide */}
        {sketch && (
          <g {...line(0.18)} strokeDasharray="2 3">
            <line x1="53" y1="0" x2="53" y2="90" />
            <line x1="107" y1="0" x2="107" y2="90" />
            <line x1="0" y1="30" x2="160" y2="30" />
          </g>
        )}
        {/* moon */}
        {stage >= 1 ? (
          <>
            <circle cx="128" cy="22" r="18" fill={`url(#moon-${i})`} />
            <circle cx="128" cy="22" r="7" fill="#FFF3D6" />
          </>
        ) : (
          <circle cx="128" cy="22" r="7" {...line(0.7)} />
        )}
        {/* stars */}
        {stage >= 1 && Array.from({ length: 10 }, (_, k) => <circle key={k} cx={8 + rand(k * 3.3 + i) * 140} cy={4 + rand(k * 7.1) * 30} r={0.5 + rand(k) * 0.6} fill="#ffffff" opacity={0.7} />)}
        {/* light beam */}
        {stage === 3 && <polygon points="48,30 160,14 160,44" fill={`url(#beam-${i})`} />}
        {/* cliff */}
        <path d="M0,62 C14,56 28,54 40,56 L62,60 L70,90 L0,90 Z" fill={stage >= 1 ? (dark ? '#0B2530' : '#2A2F45') : 'none'} {...(sketch ? line(0.8) : { stroke: 'none' })} />
        {/* lighthouse */}
        <path d="M40,58 L43,30 L53,30 L56,58 Z" fill={stage >= 1 ? '#F3F7F6' : 'none'} {...(sketch ? line(0.85) : { stroke: 'none' })} />
        {stage >= 1 && (
          <g fill={p.pop}>
            <path d="M41.6,44 L54.4,44 L54.9,49 L41.1,49 Z" />
            <path d="M42.6,35 L53.4,35 L53.8,39 L42.2,39 Z" />
          </g>
        )}
        <rect x="42" y="24" width="12" height="6" rx="1" fill={stage >= 1 ? (stage === 3 ? p.accent : '#FFE9A8') : 'none'} {...(sketch ? line(0.85) : { stroke: 'none' })} />
        <path d="M41,24 L48,18 L55,24 Z" fill={stage >= 1 ? '#22313A' : 'none'} {...(sketch ? line(0.85) : { stroke: 'none' })} />
        {/* sea */}
        <path d="M0,72 C20,68 40,76 60,72 S100,68 120,72 S150,76 160,72 L160,90 L0,90 Z" fill={sea} opacity={stage >= 1 ? 0.95 : 1} {...(sketch ? line(0.6) : { stroke: 'none' })} />
        {stage >= 1 && <path d="M8,80 q6,-3 12,0 M70,78 q6,-3 12,0 M118,82 q6,-3 12,0" {...line(0.45)} />}
        {/* the character: a little octopus on a rock, waving */}
        {stage >= 2 && (
          <g transform="translate(98 62)">
            <ellipse cx="0" cy="10" rx="14" ry="4" fill={dark ? '#0B2530' : '#2A2F45'} />
            <g fill={p.accent} stroke={hexA('#000000', 0.25)} strokeWidth="0.6">
              <path d="M-6,4 q-4,6 -8,5 M-2,5 q-1,6 -4,7 M2,5 q1,6 4,7 M6,4 q4,6 8,5" stroke={p.accent} strokeWidth="2.2" fill="none" strokeLinecap="round" />
              <path d="M7,-2 q6,-4 7,-10" stroke={p.accent} strokeWidth="2.2" fill="none" strokeLinecap="round" />
              <ellipse cx="0" cy="-2" rx="8" ry="8.5" />
            </g>
            <circle cx="-2.8" cy="-1.5" r="1.3" fill="#04202A" />
            <circle cx="2.8" cy="-1.5" r="1.3" fill="#04202A" />
            {stage === 2 && (
              <g transform="translate(-30 -22)">
                <rect width="22" height="11" rx="5.5" fill="#F3F7F6" />
                <path d="M16,10 l4,5 l-1,-5 z" fill="#F3F7F6" />
                <text x="11" y="7.6" textAnchor="middle" fontSize="6" fontFamily={FONTS.bricolage} fontWeight="700" fill="#04202A">
                  Ahoy!
                </text>
              </g>
            )}
          </g>
        )}
        {/* final frame: play glyph, timecode + REC dot */}
        {stage === 3 && (
          <g>
            <circle cx="80" cy="45" r="10" fill={hexA('#021B26', 0.45)} stroke="#ffffff" strokeOpacity="0.7" strokeWidth="0.8" />
            <path d="M77,40 L86,45 L77,50 Z" fill="#ffffff" />
            <rect x="4" y="80" width="152" height="1.6" rx="0.8" fill={hexA('#ffffff', 0.25)} />
            <rect x="4" y="80" width="152" height="1.6" rx="0.8" fill={p.accent} />
          </g>
        )}
      </svg>
      {/* plate label */}
      <div
        style={{
          position: 'absolute',
          left: w * 0.04,
          top: w * 0.035,
          display: 'flex',
          alignItems: 'center',
          gap: lbl * 0.4,
          fontFamily: FONTS.mono,
          fontSize: lbl,
          letterSpacing: '0.18em',
          textTransform: 'uppercase',
          color: '#E6FFFA',
          padding: `${lbl * 0.25}px ${lbl * 0.55}px`,
          borderRadius: lbl,
          background: 'rgba(2,20,28,0.55)',
        }}
      >
        {stage === 3 && <span style={{ width: lbl * 0.55, height: lbl * 0.55, borderRadius: '50%', background: p.pop, boxShadow: `0 0 ${lbl}px ${p.pop}` }} />}
        {String(stage + 1).padStart(2, '0')} {STAGES[stage]}
      </div>
    </div>
  );
}

/** Photophore trail: glowing beads along a polyline. */
function Trail({ pts, p, r }: { pts: [number, number][]; p: P; r: number }) {
  const beads: ReactNode[] = [];
  let k = 0;
  for (let s = 0; s < pts.length - 1; s++) {
    const [ax, ay] = pts[s];
    const [bx, by] = pts[s + 1];
    const len = Math.hypot(bx - ax, by - ay);
    const n = Math.max(1, Math.floor(len / (r * 3.4)));
    for (let j = 0; j <= n; j++) {
      const t = j / n;
      const big = k % 3 === 0;
      beads.push(<circle key={k} cx={ax + (bx - ax) * t} cy={ay + (by - ay) * t} r={big ? r : r * 0.6} fill={p.accent} opacity={big ? 0.95 : 0.6} />);
      k++;
    }
  }
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', filter: `drop-shadow(0 0 ${r * 2}px ${p.accent})` }} width={1} height={1}>
      {beads}
    </svg>
  );
}

function Chip({ x, right, y, size, p, children }: { x?: number; right?: number; y: number; size: number; p: P; children: ReactNode }) {
  const dark = isDark(p.background);
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        right,
        top: y,
        display: 'flex',
        alignItems: 'center',
        gap: size * 0.6,
        padding: `${size * 0.6}px ${size * 1}px`,
        borderRadius: size * 0.7,
        fontFamily: FONTS.mono,
        fontSize: size,
        letterSpacing: '0.04em',
        whiteSpace: 'nowrap',
        color: p.textColor,
        background: dark ? hexA(p.background, 0.82) : hexA('#FFFFFF', 0.85),
        border: `1px solid ${hexA(p.textColor, 0.16)}`,
        boxShadow: `0 ${size}px ${size * 3}px rgba(0,0,0,${dark ? 0.4 : 0.1})`,
        backdropFilter: 'blur(12px)',
      }}
    >
      {children}
    </div>
  );
}

export default function WholeStudio(p: P) {
  const { width: W, height: H } = p;
  const dark = isDark(p.background);
  const stacked = W / H < 1.3;
  const strip = W / H > 3;
  const pad = stacked ? W * 0.075 : Math.max(W * 0.05, H * 0.09);

  // ── visual geometry ──
  let panels: { x: number; y: number }[] = [];
  let pw: number;
  const gap = Math.min(W, H) * 0.035;
  if (strip) {
    const visL = W * 0.47;
    const visW = W - pad - visL;
    pw = Math.min((visW - gap * 3) / 4, ((H * 0.56) * 16) / 9);
    const ph = (pw * 9) / 16;
    const y0 = H / 2 - ph / 2;
    const x0 = W - pad - (pw * 4 + gap * 3);
    panels = [0, 1, 2, 3].map((i) => ({ x: x0 + i * (pw + gap), y: y0 + (i % 2 ? ph * 0.08 : -ph * 0.08) }));
  } else {
    const visW = stacked ? W - pad * 2 : W * 0.46;
    const visH = stacked ? H * 0.46 : H - pad * 2.4;
    pw = Math.min((visW - gap) / 2, (((visH - gap) / 2) * 16) / 9);
    const ph = (pw * 9) / 16;
    const gw = pw * 2 + gap;
    const gh = ph * 2 + gap;
    const x0 = stacked ? (W - gw) / 2 : W - pad - gw;
    const y0 = stacked ? H * 0.06 + (visH - gh) / 2 + H * 0.02 : (H - gh) / 2;
    // a slight stagger like pinned storyboard cards
    panels = [
      { x: x0, y: y0 },
      { x: x0 + pw + gap, y: y0 + ph * 0.1 },
      { x: x0, y: y0 + ph + gap },
      { x: x0 + pw + gap, y: y0 + ph + gap + ph * 0.1 },
    ];
  }
  const ph = (pw * 9) / 16;
  const centers = panels.map((q) => [q.x + pw / 2, q.y + ph / 2] as [number, number]);
  const gridRight = Math.max(...panels.map((q) => q.x + pw));
  const gridLeft = Math.min(...panels.map((q) => q.x));
  const gridTop = Math.min(...panels.map((q) => q.y));
  const gridBottom = Math.max(...panels.map((q) => q.y + ph));

  // ── type scale ──
  const colW = stacked ? W - pad * 2 : strip ? W * 0.4 : W * 0.43;
  const head = stacked ? Math.min(W * 0.072, H * 0.06) : strip ? Math.min(H * 0.15, colW * 0.075) : Math.min(H * 0.11, colW * 0.12);
  const small = Math.max(head * 0.3, 12);
  const chip = Math.max(11, pw * 0.06);

  const copyTop = stacked ? gridBottom + H * 0.06 : 0;

  return (
    <div style={{ width: W, height: H, position: 'relative', overflow: 'hidden', color: p.textColor, fontFamily: FONTS.bricolage }}>
      <Backdrop
        base={p.background}
        grid={{ opacity: dark ? 0.06 : 0.1, size: Math.round(Math.min(W, H) / 24), color: dark ? '230,255,250' : '31,42,107' }}
        lift={dark ? 'rgba(46,242,196,0.05)' : 'rgba(255,255,255,0.5)'}
        glows={[
          { x: (gridLeft + gridRight) / 2, y: (gridTop + gridBottom) / 2, size: Math.max(W, H) * 0.7, color: hexA(p.accent, dark ? 0.22 : 0.18), opacity: 0.9 },
          { x: stacked ? W * 0.1 : W * 0.08, y: H * 1.02, size: Math.max(W, H) * 0.9, color: hexA(p.accent2, dark ? 0.45 : 0.3), opacity: 0.85 },
        ]}
        grain={dark ? 0.06 : 0.035}
        vignette={dark ? 0.55 : 0.08}
      >
        {/* light shafts from the surface */}
        {[0.18, 0.42, 0.7].map((x, i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: W * x,
              top: -H * 0.2,
              width: Math.max(W, H) * 0.08,
              height: H * 1.3,
              rotate: `${14 - i * 4}deg`,
              transformOrigin: 'top center',
              background: `linear-gradient(180deg, ${hexA(dark ? '#E6FFFA' : '#ffffff', dark ? 0.07 : 0.3)}, transparent 70%)`,
              filter: `blur(${Math.min(W, H) * 0.02}px)`,
            }}
          />
        ))}
        {/* drifting marine snow */}
        {Array.from({ length: 40 }, (_, i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: rand(i * 4.1) * W,
              top: rand(i * 9.7) * H,
              width: 1.5 + rand(i * 2.3) * Math.min(W, H) * 0.006,
              height: 1.5 + rand(i * 2.3) * Math.min(W, H) * 0.006,
              borderRadius: '50%',
              background: rand(i) > 0.8 ? p.accent : p.textColor,
              opacity: 0.15 + rand(i * 5.5) * 0.35,
              boxShadow: rand(i) > 0.8 ? `0 0 6px ${p.accent}` : undefined,
            }}
          />
        ))}
      </Backdrop>

      <Trail pts={strip ? centers : [centers[0], centers[1], centers[2], centers[3]]} p={p} r={Math.max(2, pw * 0.014)} />
      {panels.map((q, i) => (
        <Panel key={i} x={q.x} y={q.y} w={pw} stage={i} p={p} i={i} />
      ))}

      {!strip && p.chip1 && (
        <Chip x={gridLeft - chip * 0.6} y={panels[2].y + ph - chip * 1.2} size={chip} p={p}>
          <span style={{ width: chip * 0.55, height: chip * 0.55, borderRadius: '50%', background: p.accent, boxShadow: `0 0 ${chip}px ${p.accent}` }} />
          {p.chip1}
        </Chip>
      )}
      {!strip && p.chip2 && (
        <Chip right={W - gridRight - chip * 0.6} y={gridBottom - chip * 1.2} size={chip} p={p}>
          {p.chip2}
          <span style={{ width: chip * 5, height: chip * 0.35, borderRadius: chip, background: hexA(p.textColor, 0.15), overflow: 'hidden', display: 'inline-block' }}>
            <span style={{ display: 'block', width: `${p.progress}%`, height: '100%', background: p.accent, boxShadow: `0 0 ${chip * 0.6}px ${p.accent}` }} />
          </span>
          <span style={{ color: p.accent }}>{p.progress}%</span>
        </Chip>
      )}

      {/* ── copy ── */}
      <div
        style={{
          position: 'absolute',
          left: pad,
          width: colW,
          ...(stacked
            ? { top: copyTop, bottom: pad * 0.6, display: 'flex', flexDirection: 'column' as const, alignItems: 'flex-start' }
            : { top: 0, bottom: 0, display: 'flex', flexDirection: 'column' as const, justifyContent: 'center' }),
        }}
      >
        {p.logo && <img src={p.logo} alt="" style={{ height: small * 2, marginBottom: small * 0.9, objectFit: 'contain', alignSelf: 'flex-start' }} />}
        <div style={{ display: 'flex', alignItems: 'center', gap: small * 0.6, fontFamily: FONTS.mono, fontSize: small * 0.72, letterSpacing: '0.3em', textTransform: 'uppercase', color: dark ? p.accent : p.textColor }}>
          <span style={{ width: small * 0.5, height: small * 0.5, borderRadius: '50%', background: p.pop, boxShadow: dark ? `0 0 ${small}px ${p.pop}` : undefined }} />
          {p.eyebrow}
        </div>
        <div style={{ height: 1, width: '100%', background: hexA(p.textColor, 0.25), marginTop: small * 0.6 }} />
        <div
          style={{
            ...displayFace(p.font as FontKey, { italic: false }),
            fontSize: head,
            lineHeight: 1.0,
            letterSpacing: '-0.025em',
            marginTop: small * 0.7,
            textWrap: 'balance',
          } as CSSProperties}
        >
          <CoverLine text={p.headline} p={p} size={head} />
        </div>
        {!strip && p.body && (
          <div style={{ fontSize: small * 1.05, lineHeight: 1.42, opacity: 0.8, marginTop: small * 0.75, maxWidth: colW * 0.92 }}>{p.body}</div>
        )}
        {(p.cta || p.price) && (
          <div style={{ display: 'flex', alignItems: 'center', gap: small * 0.8, marginTop: small * (strip ? 0.8 : 1.3), flexWrap: 'wrap' }}>
            {p.cta && (
              <span
                style={{
                  padding: `${small * 0.6}px ${small * 1.2}px`,
                  borderRadius: 999,
                  fontWeight: 700,
                  fontSize: small * 0.95,
                  color: dark ? p.background : '#FFFFFF',
                  background: dark ? p.accent : p.textColor,
                  boxShadow: dark ? `0 ${small * 0.4}px ${small * 1.8}px ${hexA(p.accent, 0.35)}` : undefined,
                }}
              >
                {p.cta} →
              </span>
            )}
            {p.price && <span style={{ fontFamily: FONTS.mono, fontSize: small * 0.75, letterSpacing: '0.12em', textTransform: 'uppercase', opacity: 0.8 }}>{p.price}</span>}
          </div>
        )}
      </div>
    </div>
  );
}
