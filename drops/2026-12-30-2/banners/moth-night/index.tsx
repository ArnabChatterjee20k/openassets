// Event banner shot like a couture page: one enormous moth on a lit cloth, a lot of
// dark, and a credit line with everything you need to turn up.
import { z } from 'zod';
import { color, font, image, select, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, BannerSize } from '@/lib/types';
import { FilmOverlay, displayFace, hexA, rand, shade } from '@/kit';
import { Moth, MothShadow, SPECIES } from './moth';

export const meta: AssetMeta = {
  kind: 'banner',
  name: 'Moth Night Banner',
  description: 'Announces a public moth night: a giant moth on a lamplit sheet, a Bodoni headline and a magazine-style credit with date, time, place and price.',
  tags: ['event', 'moth', 'nature', 'night', 'fashion', 'editorial', 'social', 'hero'],
};

export const schema = z.object({
  brand: text('Host').default('Lappet'),
  line1: text('Headline, line 1').default('The best'),
  italic: text('Headline, italic line').default('dressed'),
  line3: text('Headline, last line').default('come out at ten.'),
  body: textarea('Sentence').default('One white sheet, one lamp and about ninety species in fur and velvet. Bring a coat.'),
  date: text('Date').default('Friday 9 July 2027'),
  time: text('Time').default('10 pm to 1 am'),
  place: text('Place').default('Hollin Wood'),
  price: text('Price').default('£8'),
  cta: text('Button (empty to hide)').default('Book a place'),
  species: select(['merveille', 'brass', 'peach', 'tiger', 'emperor'], 'Moth').default('merveille'),
  font: font('Headline font').default('bodoni'),
  background: color('Wood at night').default('#0C1712'),
  cloth: color('Cloth').default('#E9E3C4'),
  textColor: color('Text').default('#EEF2DE'),
  accent: color('Button').default('#B9E35A'),
  lamp: color('Lamp').default('#FF9F43'),
  logo: image('Logo (optional)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'tiger-dusk': { species: 'tiger', background: '#2B1B2E', cloth: '#FFD9B0', textColor: '#FFE9D6', accent: '#FFB07A', lamp: '#FF6B5A', line1: 'Come as', italic: 'you are,', line3: 'they won’t.', date: 'Sat 21 August 2027', time: '9 pm to midnight', place: 'Saltmarsh Hide', price: '£6' },
  'brass-and-ink': { species: 'brass', background: '#0F0E0C', cloth: '#D9C79B', textColor: '#F3EDE2', accent: '#D8B25C', lamp: '#FFB84D', line1: 'Black tie,', italic: 'brass', line3: 'wings.', body: 'Our members’ night. Supper at eight, lamps on at ten.', date: 'Thu 12 August 2027', time: '8 pm till late', place: 'The Old Orangery', price: '£45', cta: 'Request a seat' },
  'daylight-peach': { species: 'peach', background: '#EFE3DA', cloth: '#FFF8EE', textColor: '#35211B', accent: '#35211B', lamp: '#F29A8E', line1: 'The day', italic: 'after', line3: 'the lamp.', body: 'See what came overnight before we let it all go. Children welcome.', date: 'Saturday 10 July 2027', time: '7 am to 9 am', place: 'Hollin Wood', price: 'Free', cta: 'Save a spot' },
  'emperor-frost': { species: 'emperor', background: '#17242E', cloth: '#DDE6EA', textColor: '#E9EEF1', accent: '#F2B27A', lamp: '#FFC98A', line1: 'First of', italic: 'the season,', line3: 'late as ever.', body: 'Emperors fly in April. So do we.', date: 'Friday 16 April 2027', time: '8 pm to 11 pm', place: 'Cold Fell', price: '£8' },
};

type P = z.infer<typeof schema> & BannerSize;

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 140;
};

/** The hanging sheet: soft vertical folds, lit from one point and lost in the dark away from it. */
function Cloth({ p, x, lx, ly, reach, stacked }: { p: P; x: number; lx: number; ly: number; reach: number; stacked: boolean }) {
  const { width: W, height: H } = p;
  const folds = 11;
  const span = W - x;
  const hem = stacked ? H * 0.402 : H * 1.02;
  const edge = `M${x} -10 C${x + span * 0.035} ${hem * 0.3} ${x - span * 0.03} ${hem * 0.62} ${x + span * 0.012} ${hem}`;
  const bottom = stacked
    ? Array.from({ length: folds }, (_, i) => `Q${x + (span * (i + 0.5)) / folds} ${hem + (i % 2 ? -1 : 1) * H * 0.012} ${x + (span * (i + 1)) / folds} ${hem}`).join(' ')
    : `L${W + 10} ${hem}`;
  return (
    <>
      <defs>
        <radialGradient id="mn-lit" gradientUnits="userSpaceOnUse" cx={lx} cy={ly} r={reach}>
          <stop offset="0" stopColor="#fff" />
          <stop offset="0.38" stopColor="#fff" stopOpacity="0.86" />
          <stop offset="0.72" stopColor="#fff" stopOpacity="0.36" />
          <stop offset="1" stopColor="#fff" stopOpacity="0.1" />
        </radialGradient>
        <mask id="mn-mask"><rect width={W} height={H} fill="url(#mn-lit)" /></mask>
        <linearGradient id="mn-fold">
          <stop offset="0" stopColor={shade(p.cloth, -0.42)} stopOpacity="0.75" />
          <stop offset="0.3" stopColor={shade(p.cloth, 0.3)} stopOpacity="0.55" />
          <stop offset="0.6" stopColor={p.cloth} stopOpacity="0" />
          <stop offset="1" stopColor={shade(p.cloth, -0.42)} stopOpacity="0.6" />
        </linearGradient>
        <clipPath id="mn-sheet"><path d={`${edge} ${bottom} L${W + 10} -10 Z`} /></clipPath>
        <filter id="mn-soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation={span * 0.012} /></filter>
      </defs>
      <g mask="url(#mn-mask)">
        <g clipPath="url(#mn-sheet)">
          <rect x={x - span * 0.1} y={-10} width={span * 1.2} height={H + 20} fill={p.cloth} />
          <g filter="url(#mn-soft)">
            {Array.from({ length: folds }, (_, i) => {
              const w = (span / folds) * (0.7 + rand(i * 5.3) * 0.7);
              const fx = x + (span * i) / folds + (rand(i * 2.1) - 0.5) * 12;
              const lean = (rand(i * 7.7) - 0.5) * span * 0.07;
              return <path key={i} d={`M${fx} -20 L${fx + w} -20 L${fx + w + lean} ${H + 20} L${fx + lean * 0.4} ${H + 20} Z`} fill="url(#mn-fold)" opacity={0.35 + rand(i * 3.9) * 0.35} />;
            })}
          </g>
        </g>
      </g>
    </>
  );
}

/** Bare bulb on a cord. */
function Bulb({ x, y, r, p }: { x: number; y: number; r: number; p: P }) {
  return (
    <g>
      <line x1={x} y1={-10} x2={x} y2={y - r * 2.1} stroke={shade(p.background, isDark(p.background) ? 0.16 : -0.6)} strokeWidth={Math.max(1.5, r * 0.09)} />
      <circle cx={x} cy={y} r={r * 11} fill="url(#mn-halo)" />
      <path d={`M${x - r * 0.42} ${y - r * 1.05}C${x - r * 0.5} ${y - r * 0.8} ${x - r} ${y - r * 0.5} ${x - r} ${y + r * 0.1}A${r} ${r} 0 0 0 ${x + r} ${y + r * 0.1}C${x + r} ${y - r * 0.5} ${x + r * 0.5} ${y - r * 0.8} ${x + r * 0.42} ${y - r * 1.05}Z`} fill="#FFF6D8" />
      <path d={`M${x - r * 0.3} ${y - r * 0.7}L${x - r * 0.42} ${y + r * 0.2}L${x - r * 0.14} ${y - r * 0.12}L${x} ${y + r * 0.3}L${x + r * 0.14} ${y - r * 0.12}L${x + r * 0.42} ${y + r * 0.2}L${x + r * 0.3} ${y - r * 0.7}`} stroke={p.lamp} strokeWidth={r * 0.13} fill="none" strokeLinejoin="round" />
      <rect x={x - r * 0.46} y={y - r * 2.1} width={r * 0.92} height={r * 1.1} rx={r * 0.14} fill="#2A2A22" />
      {[0.35, 0.62, 0.88].map((k) => (
        <line key={k} x1={x - r * 0.46} x2={x + r * 0.46} y1={y - r * 2.1 + r * k} y2={y - r * 2.1 + r * k} stroke="#6D6A58" strokeWidth={r * 0.07} />
      ))}
    </g>
  );
}

export default function MothNight(p: P) {
  const { width: W, height: H } = p;
  const stacked = W / H < 1.3;
  const strip = W / H > 3;
  const dark = isDark(p.background);
  const cloth = SPECIES[p.species];

  const pad = stacked ? W * 0.07 : Math.max(W * 0.05, H * 0.09);
  const padY = strip ? H * 0.11 : pad;
  const colW = stacked ? W - pad * 2 : W * (strip ? 0.47 : 0.455);
  // In a strip the three lines run as two, so the type can stay large.
  const lines = strip ? [`${p.line1} |${p.italic}`, p.line3] : [p.line1, `|${p.italic}`, p.line3];
  const longest = Math.max(...lines.map((l) => l.length));
  const head = Math.min(stacked ? H * 0.096 : H * (strip ? 0.225 : 0.162), colW / (longest * 0.435));
  const small = Math.max(stacked ? W * 0.025 : Math.min(H * 0.032, W * 0.0168), strip ? H * 0.054 : 13);

  const mothX = stacked ? W * 0.62 : W * (strip ? 0.8 : 0.805);
  const mothY = stacked ? H * 0.22 : H * (strip ? 0.57 : 0.52);
  const mothSize = stacked ? W * 0.68 : strip ? W * 0.39 : Math.min(W * 0.56, H * 1.06);
  const tilt = stacked ? -10 : -16;
  const bulbR = (stacked ? W : Math.min(W, H * 1.5)) * 0.02;
  const lx = stacked ? W * 0.235 : W * (strip ? 0.6 : 0.565);
  const ly = stacked ? H * 0.2 : H * (strip ? 0.24 : 0.2);

  const details = [p.date, p.time, p.place, p.price].filter(Boolean);
  const label = { fontFamily: FONTS.familjen, fontWeight: 500, fontSize: small, lineHeight: 1.3 } as const;

  return (
    <div style={{ width: W, height: H, position: 'relative', overflow: 'hidden', background: p.background, color: p.textColor, fontFamily: FONTS.familjen }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <radialGradient id="mn-halo">
            <stop offset="0" stopColor="#FFF1C4" stopOpacity={dark ? 0.9 : 0.6} />
            <stop offset="0.18" stopColor={p.lamp} stopOpacity="0.4" />
            <stop offset="0.42" stopColor={p.lamp} stopOpacity="0.15" />
            <stop offset="0.7" stopColor={p.lamp} stopOpacity="0.045" />
            <stop offset="1" stopColor={p.lamp} stopOpacity="0" />
          </radialGradient>
          <filter id="mn-shadow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={mothSize * 0.02} /></filter>
        </defs>
        {/* Three trunks behind the cloth, barely there: leaning, forked, out of focus. */}
        <g filter="url(#mn-shadow)" opacity={0.75}>
          {[[0.36, 0.034, -0.03, 1], [0.47, 0.016, 0.02, -1], [0.1, 0.02, 0.025, 1]].map(([fx, fw, lean, dir], i) => {
            const x = W * fx;
            const w = W * fw;
            const top = x + W * lean;
            const y = H * (0.42 - i * 0.07);
            return (
              <path
                key={i}
                d={`M${top} -20L${top + w * 0.6} -20C${x + w * 0.7} ${H * 0.3} ${x + w * 0.85} ${H * 0.7} ${x + w * 1.3} ${H + 20}L${x - w * 0.35} ${H + 20}C${x} ${H * 0.7} ${x} ${H * 0.4} ${top} -20ZM${x + w * 0.3} ${y}C${x + dir * w} ${y - H * 0.1} ${x + dir * w * 2.4} ${y - H * 0.2} ${x + dir * w * 3} ${y - H * 0.5}L${x + dir * w * 2.5} ${y - H * 0.5}C${x + dir * w * 1.9} ${y - H * 0.22} ${x + dir * w * 0.7} ${y - H * 0.14} ${x + w * 0.2} ${y - H * 0.08}Z`}
                fill={shade(p.background, dark ? 0.085 : -0.06)}
              />
            );
          })}
        </g>
        <Cloth p={p} x={stacked ? -20 : W * (strip ? 0.615 : 0.585)} lx={lx + W * 0.1} ly={ly + H * 0.1} reach={stacked ? W * 1.02 : W * (strip ? 0.42 : 0.55)} stacked={stacked} />
        <g filter="url(#mn-shadow)">
          <MothShadow x={mothX + mothSize * 0.035} y={mothY + mothSize * 0.055} size={mothSize * 1.02} color={shade(p.cloth, -0.86)} rotate={tilt} opacity={0.5} />
        </g>
        <Bulb x={lx} y={ly} r={bulbR} p={p} />
        {/* Small guests round the lamp. */}
        {[[-3.4, 1.6, 26], [3.2, -2.2, -30], [-2.2, -3.4, 60], [1.6, 4.4, 12]].map(([dx, dy, r], i) => (
          <MothShadow key={i} x={lx + dx * bulbR} y={ly + dy * bulbR} size={bulbR * (1.5 + (i % 3) * 0.35)} color={dark ? '#FFF1C4' : p.textColor} open={0.55 + (i % 2) * 0.4} rotate={r} opacity={0.85} />
        ))}
        <Moth x={mothX} y={mothY} size={mothSize} cloth={cloth} rotate={tilt} lit={1} />
      </svg>
      <FilmOverlay grain={dark ? 0.09 : 0.05} vignette={dark ? 0.42 : 0.06} />

      <div style={{ position: 'absolute', left: pad, top: stacked ? undefined : padY, bottom: padY, width: colW, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: small * (strip ? 0.5 : stacked ? 1.8 : 1.1) }}>
        {!stacked && <Brand p={p} size={small} />}
        <div>
          <div style={{ ...displayFace(p.font, { italic: false, weight: 400 }), fontSize: head, lineHeight: 0.93, letterSpacing: '-0.025em' }}>
            {lines.map((l) => {
              const [roman, it] = l.split('|');
              return (
                <div key={l} style={{ whiteSpace: 'nowrap' }}>
                  {roman}
                  {it && <span style={{ fontStyle: 'italic' }}>{it}</span>}
                </div>
              );
            })}
          </div>
          {!strip && p.body && <div style={{ fontSize: small * 1.16, lineHeight: 1.42, marginTop: small * 1.3, maxWidth: small * 27, opacity: 0.86 }}>{p.body}</div>}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: small * 1.4, borderTop: `1px solid ${hexA(p.textColor, 0.38)}`, paddingTop: small * 0.95 }}>
          {strip ? (
            <div style={{ ...label, whiteSpace: 'nowrap' }}>{details.join(', ')}</div>
          ) : (
            <div style={{ ...label, display: 'grid', gridTemplateColumns: 'auto auto', columnGap: small * 1.3, rowGap: small * 0.15, whiteSpace: 'nowrap' }}>
              {details.map((d) => <span key={d}>{d}</span>)}
            </div>
          )}
          {p.cta && (
            <span style={{ flexShrink: 0, padding: `${small * 0.62}px ${small * 1.25}px`, borderRadius: 999, background: p.accent, color: isDark(p.accent) ? '#FFF8EE' : '#0C1712', fontWeight: 700, fontSize: small, whiteSpace: 'nowrap' }}>{p.cta}</span>
          )}
        </div>
      </div>
      {stacked && <div style={{ position: 'absolute', left: pad, top: pad * 0.75 }}><Brand p={p} size={small} ink={shade(p.cloth, -0.82)} /></div>}
    </div>
  );
}

function Brand({ p, size, ink }: { p: P; size: number; ink?: string }) {
  if (p.logo) return <img src={p.logo} alt="" style={{ height: size * 2.2, maxWidth: size * 12, objectFit: 'contain', objectPosition: 'left' }} />;
  return <div style={{ fontFamily: FONTS.italiana, fontSize: size * 1.75, lineHeight: 1, letterSpacing: '0.04em', color: ink }}>{p.brand}</div>;
}
