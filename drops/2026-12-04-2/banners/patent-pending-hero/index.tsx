import type { CSSProperties } from 'react';
import { z } from 'zod';
import { color, font, image, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, BannerSize } from '@/lib/types';
import { Backdrop, displayFace, hexA, rand } from '@/kit';

export const meta: AssetMeta = {
  kind: 'banner',
  name: 'Patent Pending Hero',
  description:
    'Launch banner for Napkin: a shouting three-line headline beside a patent-office FIG. 1 drawing of a lightbulb with numbered callouts, the original napkin sketch peeking underneath, a round PATENT PENDING stamp and royalty chips.',
  tags: ['hero', 'social', 'patent', 'launch', 'invention'],
};

export const schema = z.object({
  eyebrow: text().default('Napkin · sketch to patent'),
  headline: textarea('Headline (one line per row; last row is highlighted)').default('Sketch it.\nPatent it.\nGet paid.'),
  body: textarea().default('Snap a photo of your sketch. Napkin drafts the drawings, files your provisional and lists it for licensing.'),
  cta: text('Button (empty to hide)').default('Start your filing — $499'),
  chip1: text('Chip 1').default('Filed in 72 h'),
  chip2: text('Chip 2').default('$1,240 royalties · Nov'),
  stamp: text('Stamp text').default('PATENT PENDING'),
  figure: text('Figure label').default('FIG. 1'),
  font: font('Headline font').default('anton'),
  background: color().default('#FDF3F8'),
  surface: color('Sheet').default('#F7DDEB'),
  ink: color('Ink').default('#3A1F4A'),
  accent: color('Accent').default('#FF7EB6'),
  accent2: color('Drawing').default('#8A7BFF'),
  pop: color('Pop').default('#4FD1C5'),
  logo: image('Logo (optional)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  lilac: { background: '#E9E3F5', surface: '#D6CCEC', ink: '#231942', accent: '#5E4AE3', accent2: '#F49CBB', pop: '#2EC4B6' },
  brutal: { background: '#FFFDF2', surface: '#FFE45C', ink: '#000000', accent: '#FF5C8A', accent2: '#5C8AFF', pop: '#00D1A0', font: 'archivo' },
  sorbet: { background: '#FFEDE1', surface: '#FFD3C2', ink: '#3D0E2A', accent: '#FF4F6D', accent2: '#7B2CBF', pop: '#FFB627', headline: 'Your idea.\nYour patent.\nYour royalties.' },
  minimal: { chip1: '', chip2: '', body: '', eyebrow: 'Patent pending in 72 h', cta: 'Snap a sketch' },
};

type P = z.infer<typeof schema> & BannerSize;

/** A jittered pencil polyline (deterministic). */
function wobbly(points: [number, number][], seed: number, amt = 3) {
  return points.map(([x, y], i) => `${i ? 'L' : 'M'}${(x + (rand(seed + i * 1.7) - 0.5) * amt).toFixed(1)} ${(y + (rand(seed + i * 3.1) - 0.5) * amt).toFixed(1)}`).join(' ');
}

const circlePts = (cx: number, cy: number, r: number, from: number, to: number, n = 24): [number, number][] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = ((from + ((to - from) * i) / n) * Math.PI) / 180;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  });

/** The hero: napkin sketch under a patent sheet with FIG. 1, callouts and a stamp. 600 × 600 user units. */
function Hero({ p, size }: { p: P; size: number }) {
  const ink = p.ink;
  const d = p.accent2;
  // Bulb geometry on the sheet (patent drawing).
  const cx = 350, cy = 250;
  const callouts: { n: string; from: [number, number]; to: [number, number] }[] = [
    { n: '10', from: [cx + 62, cy - 52], to: [cx + 140, cy - 110] },
    { n: '12', from: [cx + 8, cy + 6], to: [cx + 150, cy + 20] },
    { n: '14', from: [cx + 36, cy + 110], to: [cx + 150, cy + 92] },
    { n: '16', from: [cx - 30, cy + 150], to: [cx - 120, cy + 190] },
  ];
  const stampR = 76;
  return (
    <svg viewBox="0 0 600 600" width={size} height={size} style={{ overflow: 'visible', display: 'block' }}>
      <defs>
        <clipPath id="pph-globe">
          <circle cx={cx} cy={cy - 20} r={84} />
        </clipPath>
        <path id="pph-ring" d={`M ${470 - stampR + 16} 470 a ${stampR - 16} ${stampR - 16} 0 1 1 ${2 * (stampR - 16)} 0 a ${stampR - 16} ${stampR - 16} 0 1 1 ${-2 * (stampR - 16)} 0`} />
      </defs>

      {/* The original napkin sketch, peeking out underneath */}
      <g transform="rotate(-9 200 320)">
        <rect x={40} y={130} width={330} height={380} rx={10} fill="#FFFFFF" fillOpacity={0.92} stroke={hexA(ink, 0.18)} strokeWidth={2} />
        <rect x={56} y={146} width={298} height={348} rx={6} fill="none" stroke={hexA(p.accent, 0.5)} strokeWidth={2} strokeDasharray="2 7" />
        <g fill="none" stroke={hexA(ink, 0.55)} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
          <path d={wobbly(circlePts(150, 290, 62, 130, 410, 26), 3, 5)} />
          <path d={wobbly([[118, 340], [122, 380], [180, 380], [184, 340]], 9, 4)} />
          <path d={wobbly([[124, 396], [178, 396]], 11, 3)} />
          <path d={wobbly([[132, 412], [170, 412]], 13, 3)} />
          <path d={wobbly([[136, 340], [136, 300], [146, 284], [154, 300], [164, 284], [168, 300], [168, 340]], 17, 4)} />
          <path d={wobbly([[78, 210], [96, 226]], 21, 2)} />
          <path d={wobbly([[222, 210], [206, 226]], 23, 2)} />
        </g>
        <text x={74} y={472} fontFamily={FONTS.caveat} fontSize={26} fill={hexA(ink, 0.6)}>
          lamp idea?? 2am
        </text>
      </g>

      {/* The patent sheet with an offset hard shadow */}
      <g transform="rotate(4 360 300)">
        <rect x={172} y={52} width={400} height={500} rx={8} fill={ink} transform="translate(12 14)" />
        <rect x={172} y={52} width={400} height={500} rx={8} fill={p.surface} stroke={ink} strokeWidth={3} />
        <rect x={192} y={72} width={360} height={460} fill="none" stroke={hexA(ink, 0.35)} strokeWidth={1.5} />
        <text x={206} y={96} fontFamily={FONTS.mono} fontSize={12} letterSpacing={1.5} fill={ink}>
          U.S. PROVISIONAL · NPK-0412
        </text>
        <text x={538} y={516} textAnchor="end" fontFamily={FONTS.mono} fontSize={12} letterSpacing={1.5} fill={hexA(ink, 0.6)}>
          SHEET 1/3
        </text>

        {/* FIG. 1 — the bulb, drawn crisp */}
        <g fill="none" stroke={d} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round">
          <path d={`M ${cx - 40} ${cy + 52} A 84 84 0 1 1 ${cx + 40} ${cy + 52}`} />
          <path d={`M ${cx - 40} ${cy + 52} L ${cx - 34} ${cy + 96} L ${cx + 34} ${cy + 96} L ${cx + 40} ${cy + 52}`} />
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M ${cx - 36 + i * 2} ${cy + 108 + i * 14} L ${cx + 36 - i * 2} ${cy + 102 + i * 14}`} />
          ))}
          <path d={`M ${cx - 20} ${cy + 148} Q ${cx} ${cy + 168} ${cx + 20} ${cy + 148}`} />
          <path d={`M ${cx - 16} ${cy + 96} L ${cx - 16} ${cy + 20} L ${cx - 8} ${cy} L ${cx} ${cy + 20} L ${cx + 8} ${cy} L ${cx + 16} ${cy + 20} L ${cx + 16} ${cy + 96}`} strokeWidth={3} />
        </g>
        {/* patent-style hatching on the shaded side */}
        <g clipPath="url(#pph-globe)" stroke={hexA(d, 0.55)} strokeWidth={1.6}>
          {Array.from({ length: 12 }, (_, i) => (
            <line key={i} x1={cx + 30 + i * 9} y1={cy - 120} x2={cx - 30 + i * 9} y2={cy + 80} />
          ))}
        </g>
        {/* lead lines + reference numerals (the kit motif) */}
        {callouts.map((c) => (
          <g key={c.n}>
            <path d={`M ${c.from[0]} ${c.from[1]} Q ${(c.from[0] + c.to[0]) / 2} ${c.from[1] - 14} ${c.to[0]} ${c.to[1]}`} fill="none" stroke={ink} strokeWidth={1.6} />
            <circle cx={c.to[0]} cy={c.to[1]} r={15} fill={p.background} stroke={ink} strokeWidth={1.6} />
            <text x={c.to[0]} y={c.to[1] + 5} textAnchor="middle" fontFamily={FONTS.mono} fontSize={14} fontWeight={700} fill={ink}>
              {c.n}
            </text>
          </g>
        ))}
        <text x={206} y={516} fontFamily={FONTS.anton} fontSize={40} letterSpacing={1} fill={ink}>
          {p.figure}
        </text>
        <line x1={206} y1={524} x2={290} y2={524} stroke={p.accent} strokeWidth={4} />
      </g>

      {/* PATENT PENDING stamp, overprinted */}
      <g transform="rotate(-14 470 470)" style={{ mixBlendMode: 'multiply' }} opacity={0.92}>
        <circle cx={470} cy={470} r={stampR} fill={hexA(p.accent, 0.12)} stroke={p.accent} strokeWidth={6} />
        <circle cx={470} cy={470} r={stampR - 30} fill="none" stroke={p.accent} strokeWidth={2.5} />
        <text fontFamily={FONTS.mono} fontSize={14} fontWeight={700} letterSpacing={3.2} fill={p.accent}>
          <textPath href="#pph-ring" startOffset="0">
            {`${p.stamp} · NAPKIN · ${p.stamp} ·`.slice(0, 40)}
          </textPath>
        </text>
        <text x={470} y={484} textAnchor="middle" fontFamily={FONTS.anton} fontSize={38} fill={p.accent}>
          ✓
        </text>
      </g>
      {/* one mint spark */}
      <path d="M 560 120 l 6 18 l 18 6 l -18 6 l -6 18 l -6 -18 l -18 -6 l 18 -6 z" fill={p.pop} stroke={ink} strokeWidth={2} strokeLinejoin="round" />
    </svg>
  );
}

function Chip({ label, size, p, dot, style }: { label: string; size: number; p: P; dot: string; style: CSSProperties }) {
  if (!label) return null;
  return (
    <div
      style={{
        position: 'absolute',
        display: 'flex',
        alignItems: 'center',
        gap: size * 0.6,
        padding: `${size * 0.6}px ${size * 1}px`,
        borderRadius: 999,
        fontFamily: FONTS.mono,
        fontSize: size,
        fontWeight: 700,
        letterSpacing: '0.04em',
        whiteSpace: 'nowrap',
        color: p.ink,
        background: p.background,
        border: `${Math.max(1.5, size * 0.12)}px solid ${p.ink}`,
        boxShadow: `${size * 0.3}px ${size * 0.35}px 0 ${p.ink}`,
        ...style,
      }}
    >
      <span style={{ width: size * 0.7, height: size * 0.7, borderRadius: '50%', background: dot, border: `1.5px solid ${p.ink}` }} />
      {label}
    </div>
  );
}

export default function PatentPendingHero(p: P) {
  const { width: W, height: H } = p;
  const stacked = W / H < 1.3;
  const strip = W / H > 3;
  const lines = p.headline.split('\n').filter(Boolean);
  const longest = Math.max(...lines.map((l) => l.length), 6);

  const pad = stacked ? W * 0.08 : Math.max(W * 0.05, H * 0.09);
  const S = stacked ? Math.min(W * 0.78, H * 0.5) : strip ? H * 1.02 : Math.min(H * 0.86, W * 0.44);
  // Strip: the hero sits mid-right and the chips stack at the far right edge.
  const heroX = stacked ? (W - S) / 2 : strip ? W * 0.46 : W - pad * 0.6 - S;
  const heroY = stacked ? H * 0.04 : (H - S) / 2 + (strip ? H * 0.03 : 0);
  const colW = stacked ? W - pad * 2 : heroX - pad * 1.6;
  // Condensed faces run ~0.44em per char, wide ones ~0.7em; size the headline by its longest row.
  const condensed = ['anton', 'bebas', 'shoulders'].includes(p.font);
  const head = Math.min(stacked ? H * 0.085 : H * (strip ? 0.22 : 0.17), colW / (longest * (condensed ? 0.44 : 0.7)));
  const small = Math.max(13, Math.min(head * 0.24, stacked ? W * 0.03 : H * 0.045));
  const chip = strip ? H * 0.06 : small * 0.95;
  const showBody = !strip && p.body;
  const showChips = !strip;

  return (
    <div style={{ width: W, height: H, position: 'relative', overflow: 'hidden', color: p.ink, fontFamily: FONTS.familjen }}>
      <Backdrop
        base={p.background}
        grid={{ opacity: 0.16, size: Math.round(Math.min(W, H) / 24), color: '58,31,74', fade: 0.9 }}
        lift="rgba(255,255,255,0.7)"
        glows={[
          { x: heroX + S * 0.6, y: heroY + S * 0.45, size: S * 1.6, color: hexA(p.accent, 0.35), opacity: 0.8 },
          { x: stacked ? W * 0.2 : W * 0.1, y: H * 0.95, size: Math.max(W, H) * 0.7, color: hexA(p.accent2, 0.3), opacity: 0.7 },
        ]}
        grain={0.04}
        vignette={0.06}
      />

      <div style={{ position: 'absolute', left: heroX, top: heroY, width: S, height: S }}>
        <Hero p={p} size={S} />
        {showChips && <Chip label={p.chip1} size={chip} p={p} dot={p.pop} style={{ left: S * 0.02, top: S * 0.08 }} />}
        {showChips && <Chip label={p.chip2} size={chip} p={p} dot={p.accent} style={{ right: S * 0.04, bottom: stacked ? S * 0.0 : S * 0.02 }} />}
      </div>
      {strip && <Chip label={p.chip1} size={chip} p={p} dot={p.pop} style={{ right: pad, top: H * 0.3 }} />}
      {strip && <Chip label={p.chip2} size={chip} p={p} dot={p.accent} style={{ right: pad, top: H * 0.56 }} />}

      <div
        style={{
          position: 'absolute',
          left: pad,
          width: colW,
          ...(stacked
            ? { top: heroY + S + H * 0.04, textAlign: 'center' as const }
            : { top: 0, bottom: 0, display: 'flex', flexDirection: 'column' as const, justifyContent: 'center' }),
        }}
      >
        {p.logo && <img src={p.logo} alt="" style={{ height: small * 2, marginBottom: small * 0.8, objectFit: 'contain', alignSelf: stacked ? 'center' : 'flex-start' }} />}
        <div
          style={{
            fontFamily: FONTS.mono,
            fontSize: small * 0.8,
            fontWeight: 700,
            letterSpacing: '0.28em',
            textTransform: 'uppercase',
            whiteSpace: 'nowrap',
            color: p.ink,
            display: 'flex',
            alignItems: 'center',
            justifyContent: stacked ? 'center' : 'flex-start',
            gap: small * 0.5,
          }}
        >
          <span style={{ width: small * 1.6, height: 3, background: p.accent }} />
          {p.eyebrow}
        </div>
        <div style={{ marginTop: small * 0.6 }}>
          {lines.map((l, i) => {
            const last = i === lines.length - 1 && lines.length > 1;
            return (
              <div
                key={i}
                style={{
                  ...displayFace(p.font),
                  fontSize: head,
                  lineHeight: 0.92,
                  letterSpacing: '0.005em',
                  textTransform: 'uppercase',
                  whiteSpace: 'nowrap',
                  color: last ? p.accent : p.ink,
                  textShadow: last ? `${head * 0.04}px ${head * 0.05}px 0 ${p.ink}` : undefined,
                  WebkitTextStroke: last ? `${Math.max(1, head * 0.012)}px ${p.ink}` : undefined,
                }}
              >
                {l}
              </div>
            );
          })}
        </div>
        {showBody && (
          <div style={{ fontSize: small * 1.05, lineHeight: 1.4, marginTop: small * 0.9, maxWidth: stacked ? colW * 0.8 : colW * 0.92, marginInline: stacked ? 'auto' : undefined, color: p.ink, opacity: 0.85 }}>
            {p.body}
          </div>
        )}
        {p.cta && (
          <div style={{ display: 'flex', justifyContent: stacked ? 'center' : 'flex-start', marginTop: small * (strip ? 0.7 : 1.2) }}>
            <span
              style={{
                padding: `${small * 0.6}px ${small * 1.2}px`,
                borderRadius: small * 0.5,
                fontWeight: 700,
                fontSize: small * 0.95,
                color: p.ink,
                background: p.accent,
                border: `${Math.max(2, small * 0.12)}px solid ${p.ink}`,
                boxShadow: `${small * 0.3}px ${small * 0.35}px 0 ${p.ink}`,
                whiteSpace: 'nowrap',
              }}
            >
              {p.cta} →
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
