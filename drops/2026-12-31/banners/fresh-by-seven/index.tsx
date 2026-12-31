import type { ReactNode } from 'react';
import { z } from 'zod';
import { color, font, image, text, textarea, toggle } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, BannerSize } from '@/lib/types';
import { Grain, displayFace, hexA, rand, shade } from '@/kit';

export const meta: AssetMeta = {
  kind: 'banner',
  name: 'Fresh by Seven Launch Banner',
  description: 'Launch banner for the trail app: a ribbed ski trail sweeps up from the foreground to a low winter sun, with the orange groomer still working at the end of it.',
  tags: ['launch', 'social', 'ski trail', 'groomer', 'winter', 'app', 'hero'],
};

export const schema = z.object({
  brand: text('Brand').default('Corduroy'),
  shout: text('Big word').default('Fresh'),
  headline: text('Headline').default('by seven, every morning.'),
  body: textarea().default('See which ski trails were groomed overnight before you drive out. Live at Storlia Nordic from 8 January.'),
  cta: text('Button (empty to hide)').default('Get the free app'),
  sign: text('Trail sign (empty to hide)').default('36 km groomed'),
  signNote: text('Trail sign, second line').default('Berta, 06:40'),
  shoutFont: font('Big word font').default('monoton'),
  headlineFont: font('Headline font').default('syne'),
  snow: color('Snow').default('#F4F8FA'),
  sky: color('Sky').default('#BFD5E1'),
  groove: color('Grooves').default('#2F6F8F'),
  trees: color('Trees').default('#1D4358'),
  ink: color('Text').default('#17242E'),
  machine: color('Groomer').default('#E4572E'),
  sun: color('Sun').default('#FFF3E4'),
  headlamps: toggle('Lamps on').default(false),
  logo: image('Club logo (optional)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'night-shift': { snow: '#173540', sky: '#0A1A20', groove: '#6FD0D6', trees: '#050F13', ink: '#EAF4EF', machine: '#FF6A3A', sun: '#DDF3EE', headlamps: true, shout: 'Tonight', headline: 'Berta is out until seven.', cta: 'Follow her live', sign: '14 km so far', signNote: 'Berta, 23:10' },
  'first-light': { snow: '#FFF1E8', sky: '#F5B79B', groove: '#B4476A', trees: '#4A1E3C', ink: '#3B1430', machine: '#E4572E', sun: '#FFFAF0' },
  'race-day': { snow: '#FAFAF6', sky: '#E6E6E1', groove: '#1A1A1A', trees: '#111111', ink: '#0A0A0A', machine: '#E3000F', sun: '#FFFFFF', shout: 'Race', headline: 'day trails, groomed at five.', body: 'Storlia 30 km Classic, Sunday 7 February. Watch the course go down live in the app.', cta: 'Enter by 31 January', sign: '30 km course', signNote: 'Sunday 05:00' },
  'spring-snow': { snow: '#F7F9EE', sky: '#CFE0C0', groove: '#5E8A3A', trees: '#274221', ink: '#1E2A1A', machine: '#E85D3F', sun: '#FFF6CF', shout: 'Still', headline: 'fresh. Trails open to 25 April.', body: 'Cold nights, firm mornings. Check the map for what was groomed after dark.', cta: 'See open trails', sign: '22 km groomed' },
};

type P = z.infer<typeof schema> & BannerSize;

/** The groomer from behind, driving away. 200 wide, wheels at y = 0. */
function Rear({ p, glow }: { p: P; glow: boolean }) {
  const dark = '#1B2831';
  const lamp = '#FFD27A';
  return (
    <g>
      <ellipse cx={0} cy={2} rx={122} ry={15} fill={shade(p.groove, -0.45)} opacity={0.35} />
      {glow && <path d="M-70,-120 L-260,-250 L260,-250 L70,-120 Z" fill="url(#fbs-beam)" />}
      {/* Tracks */}
      {[-1, 1].map((s) => (
        <g key={s}>
          <rect x={s * 71 - 27} y={-72} width={54} height={74} rx={14} fill={dark} />
          {[0, 1, 2, 3, 4].map((i) => (
            <rect key={i} x={s * 71 - 27} y={-62 + i * 14} width={54} height={4.5} rx={2} fill={shade(dark, 0.28)} />
          ))}
        </g>
      ))}
      {/* Body, cab, roof */}
      <path d="M-74,-34 L-74,-84 Q-74,-92 -66,-92 L66,-92 Q74,-92 74,-84 L74,-34 Z" fill={p.machine} />
      <path d="M-74,-34 L-74,-62 L74,-62 L74,-34 Z" fill={shade(p.machine, -0.2)} />
      <path d="M-58,-92 L-50,-152 Q-49,-160 -41,-160 L41,-160 Q49,-160 50,-152 L58,-92 Z" fill={p.machine} />
      <path d="M-44,-100 L-39,-143 Q-38,-149 -32,-149 L32,-149 Q38,-149 39,-143 L44,-100 Z" fill={glow ? lamp : '#CFE4EE'} />
      <path d="M-44,-100 L-41.5,-122 L8,-149 L30,-149 L-20,-100 Z" fill="#ffffff" opacity={0.45} />
      {/* Driver, looking ahead */}
      <path d="M-17,-100 Q-17,-117 0,-117 Q17,-117 17,-100 Z" fill={dark} />
      <circle cx={0} cy={-126} r={10} fill={dark} />
      <rect x={-60} y={-169} width={120} height={11} rx={5} fill={shade(p.machine, -0.32)} />
      <rect x={-9} y={-184} width={18} height={16} rx={6} fill={lamp} />
      {/* Engine louvres and tail lamps */}
      {[0, 1, 2].map((i) => <rect key={i} x={-26} y={-82 + i * 7} width={52} height={3} rx={1.5} fill={shade(p.machine, -0.45)} />)}
      {[-1, 1].map((s) => <rect key={s} x={s * 55 - 9} y={-83} width={18} height={11} rx={3.5} fill="#FFE3B8" />)}
      {/* Tiller and comb */}
      <rect x={-20} y={-44} width={9} height={26} fill={dark} />
      <rect x={11} y={-44} width={9} height={26} fill={dark} />
      <rect x={-112} y={-27} width={224} height={21} rx={9} fill="#DCE8EE" />
      <rect x={-112} y={-17} width={224} height={11} rx={5} fill="#A9BECA" />
      {Array.from({ length: 23 }, (_, i) => <rect key={i} x={-108 + i * 9.45} y={-7} width={5.6} height={11} rx={2} fill={dark} />)}
    </g>
  );
}

/** A spruce: stacked skirts with snow along each edge. Base at (0, 0), height 100. */
function Spruce({ fill, snow }: { fill: string; snow: string }) {
  return (
    <g>
      <rect x={-3} y={-10} width={6} height={12} fill={shade(fill, -0.3)} />
      {[[0, 26, 46], [-24, 21, 42], [-46, 15, 36], [-66, 9, 32]].map(([y, w, h], i) => (
        <g key={i}>
          <path d={`M0,${y - h - 4} L${w},${y - 6} Q${w * 0.4},${y - 1} 0,${y - 5} Q${-w * 0.4},${y - 1} ${-w},${y - 6} Z`} fill={fill} />
          <path d={`M0,${y - h - 4} L${-w},${y - 6} Q${-w * 0.7},${y - 5} ${-w * 0.5},${y - 7} L${-w * 0.1},${y - h + 14} Z`} fill={snow} opacity={0.85} />
        </g>
      ))}
    </g>
  );
}

export default function FreshBySeven(p: P) {
  const { width: W, height: H } = p;
  const stacked = W / H < 1.3;
  const strip = W / H > 3;
  const small = Math.max(13, stacked ? W * 0.027 : strip ? H * 0.05 : H * 0.031);
  const pad = stacked ? W * 0.075 : Math.max(W * 0.05, H * 0.09);

  // Scene geometry. `d` is 1 at the bottom edge and falls to 0 at the horizon.
  const hy = H * (stacked ? 0.7 : strip ? 0.4 : 0.44);
  const hw = stacked ? W * 0.44 : strip ? W * 0.17 : W * 0.3;
  const x0 = stacked ? W * 0.46 : W * (strip ? 0.62 : 0.57);
  const xh = stacked ? W * 0.68 : W * (strip ? 0.8 : 0.735);
  const bend = stacked ? W * 0.17 : W * (strip ? 0.1 : 0.115);
  const yAt = (d: number) => hy + (H * 1.12 - hy) * d;
  const cAt = (d: number) => xh + (x0 - xh) * d + Math.sin((1 - d) ** 1.5 * Math.PI * 1.75) * bend * Math.sqrt(d);
  const at = (d: number, u: number) => `${(cAt(d) + u * hw * d).toFixed(1)},${yAt(d).toFixed(1)}`;
  const bandPath = (u0: number, u1: number, d0: number, d1: number) => {
    const n = 48;
    // Step in log space so the far end stays smooth.
    const ds = Array.from({ length: n + 1 }, (_, i) => d0 * (d1 / d0) ** (i / n));
    return `M${ds.map((d) => at(d, u0)).join('L')}L${[...ds].reverse().map((d) => at(d, u1)).join('L')}Z`;
  };
  const dB = stacked ? 0.31 : strip ? 0.4 : 0.29; // where the groomer is
  const mScale = (hw * dB * 2) / 214;
  const RIBS = 15;

  // Two rows of forest, thinning toward the clearing where the trail and the sun are.
  const trees: ReactNode[] = [];
  const row = (n: number, base: number, size: number, fill: string, seed: number, gap: number) => {
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.2 + rand(i * 3.7 + seed) * 0.6) / n) * W;
      if (Math.abs(x - xh) < gap * (0.8 + rand(i + seed) * 0.4)) continue;
      const near = Math.min(1, Math.abs(x - xh) / (W * 0.45));
      const s = (size * (0.55 + 0.35 * rand(i * 9.1 + seed) + near * 0.35)) / 100;
      trees.push(<g key={`${seed}-${i}`} transform={`translate(${x} ${base + rand(i * 5.3 + seed) * size * 0.05}) scale(${s})`}><Spruce fill={fill} snow={p.snow} /></g>);
    }
  };
  const forest = Math.min(H * (stacked ? 0.13 : 0.26), W * 0.2);
  row(stacked ? 20 : strip ? 46 : 34, hy + 2, forest * 0.62, shade(p.trees, 0.38), 3, W * 0.035);
  row(stacked ? 12 : strip ? 26 : 19, hy + H * 0.022, forest, p.trees, 11, W * (stacked ? 0.15 : 0.085));

  const colW = stacked ? W - pad * 2 : W * (strip ? 0.52 : 0.5);
  const shoutSize = Math.min((colW * (stacked ? 1 : 0.96)) / (Math.max(4, p.shout.length) * (p.shoutFont === 'monoton' ? 0.8 : 0.72)), H * (stacked ? 0.165 : strip ? 0.4 : 0.265));
  // Syne widens a lot at 800, so the line is fitted to the column.
  const headSize = Math.min(shoutSize * 0.4, colW / (p.headline.length * 0.8));
  const sunR = Math.min(W, H) * (strip ? 0.13 : 0.085);
  const signX = cAt(dB) + hw * dB * 1.42;
  const signY = yAt(dB);

  return (
    <div style={{ width: W, height: H, position: 'relative', overflow: 'hidden', background: p.snow, color: p.ink, fontFamily: FONTS.syne }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <linearGradient id="fbs-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={p.sky} />
            <stop offset="1" stopColor={p.snow} />
          </linearGradient>
          <linearGradient id="fbs-field" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={shade(p.snow, 0.3)} />
            <stop offset="1" stopColor={p.snow} />
          </linearGradient>
          <linearGradient id="fbs-beam" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor="#FFE2A6" stopOpacity="0.6" />
            <stop offset="1" stopColor="#FFE2A6" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="fbs-groove" gradientUnits="userSpaceOnUse" x1="0" y1={yAt(dB)} x2="0" y2={H}>
            <stop offset="0" stopColor={p.groove} stopOpacity="0.6" />
            <stop offset="1" stopColor={p.groove} />
          </linearGradient>
        </defs>
        <rect width={W} height={hy + 4} fill="url(#fbs-sky)" />
        {/* Low sun, ringed like the type */}
        {[4.3, 3.6, 2.9, 2.2, 1.5].map((k, i) => (
          <circle key={k} cx={xh} cy={hy - sunR * 0.75} r={sunR * k} fill="none" stroke={p.sun} strokeWidth={sunR * 0.14} opacity={0.24 + i * 0.13} />
        ))}
        <circle cx={xh} cy={hy - sunR * 0.75} r={sunR} fill={p.sun} />
        {trees}
        {/* On wide sizes a snow slope fills the left, so the copy sits on clean snow, not on trees */}
        {!stacked && (
          <>
            <path d={`M0,${-H * 0.02} C${W * 0.26},${-H * 0.04} ${W * 0.42},${hy * 0.35} ${W * 0.62},${hy + H * 0.02} L0,${hy + H * 0.1} Z`} fill={shade(p.snow, 0.12)} />
            <path d={`M${W * 0.24},${H * 0.004} C${W * 0.36},${hy * 0.12} ${W * 0.48},${hy * 0.55} ${W * 0.62},${hy + H * 0.02} C${W * 0.5},${hy * 0.86} ${W * 0.44},${hy * 0.3} ${W * 0.24},${H * 0.004} Z`} fill={p.sky} opacity={0.6} />
          </>
        )}
        <path d={`M0,${hy + H * 0.012} Q${W * 0.3},${hy - H * 0.012} ${W * 0.55},${hy + H * 0.012} T${W},${hy} L${W},${H} L0,${H} Z`} fill={stacked ? 'url(#fbs-field)' : shade(p.snow, 0.12)} />
        {/* Drift shadows on the open snow */}
        {[[0.9, 0.42, 0.24], [0.02, 0.62, 0.3], [0.93, 0.75, 0.26]].map(([x, y, w], i) => (
          <path key={i} d={`M${(x - w / 2) * W},${hy + (H - hy) * y} q${w * W * 0.5},${-H * 0.035} ${w * W},0 q${-w * W * 0.5},${H * 0.012} ${-w * W},0`} fill={p.sky} opacity={0.5} />
        ))}

        {/* Ahead of the groomer: last week's rough trail */}
        <path d={bandPath(-1, 1, dB, 0.012)} fill={p.sky} opacity={0.75} />
        {Array.from({ length: 34 }, (_, i) => {
          const d = dB * 0.92 * (0.06 + rand(i * 2.9) * 0.9) ** 1.1;
          const u = rand(i * 7.3) * 1.7 - 0.85;
          return <ellipse key={i} cx={cAt(d) + u * hw * d} cy={yAt(d)} rx={hw * d * (0.05 + rand(i * 1.9) * 0.08)} ry={hw * d * 0.022} fill={p.snow} />;
        })}

        {/* Behind her: corduroy */}
        <path d={bandPath(-1.05, 1.05, 1, dB)} fill={shade(p.snow, 0.5)} />
        {Array.from({ length: RIBS }, (_, i) => {
          const u = -1 + ((i + 0.25) / RIBS) * 2;
          return <path key={i} d={bandPath(u, u + 1.02 / RIBS, 1, dB)} fill="url(#fbs-groove)" />;
        })}

        <g transform={`translate(${cAt(dB)} ${yAt(dB)}) scale(${mScale})`}>
          <Rear p={p} glow={p.headlamps} />
        </g>

        {/* Trail sign planted beside the groomer */}
        {p.sign && !strip && (
          <g transform={`translate(${stacked ? pad : Math.min(signX, W - small * 13.2)} ${signY + small * (stacked ? 0.4 : 1.2)})`}>
            <rect x={small * 1.1} y={-small * 6} width={small * 0.42} height={small * 6} fill={p.trees} />
            <path d={`M0,${-small * 7} h${small * 11} l${small * 1.7},${small * 1.75} l${-small * 1.7},${small * 1.75} h${-small * 11} Z`} fill={p.ink} />
            <text x={small * 0.8} y={-small * 5.55} fontFamily={FONTS.spacemono} fontWeight={700} fontSize={small * 1.05} fill={p.snow}>{p.sign}</text>
            <text x={small * 0.8} y={-small * 4.2} fontFamily={FONTS.spacemono} fontSize={small * 0.88} fill={p.snow} opacity={0.85}>{p.signNote}</text>
          </g>
        )}
      </svg>

      <div
        style={{
          position: 'absolute',
          left: pad,
          width: colW,
          top: stacked ? pad : 0,
          bottom: stacked ? undefined : 0,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: stacked ? 'flex-start' : 'center',
          alignItems: 'flex-start',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: small * 0.7, fontFamily: FONTS.syne, fontWeight: 800, fontSize: small * 1.35, letterSpacing: '-0.01em' }}>
          {p.logo ? (
            <img src={p.logo} alt="" style={{ height: small * 2.2, objectFit: 'contain' }} />
          ) : (
            <svg width={small * 1.7} height={small * 1.7} viewBox="0 0 24 24">
              {[0, 1, 2, 3].map((i) => <rect key={i} x={1 + i * 6} y={1} width={3.4} height={22} rx={1.7} fill={i === 3 ? p.machine : p.ink} />)}
            </svg>
          )}
          {p.brand}
        </div>
        <div style={{ ...displayFace(p.shoutFont), fontSize: shoutSize, lineHeight: 1, marginTop: small * (strip ? 0.3 : 1), marginLeft: -shoutSize * 0.03, whiteSpace: 'nowrap' }}>{p.shout}</div>
        <div style={{ ...displayFace(p.headlineFont, { weight: 800 }), fontSize: headSize, lineHeight: 1.05, letterSpacing: '-0.025em', whiteSpace: 'nowrap', marginTop: strip ? 0 : small * 0.1 }}>{p.headline}</div>
        {!strip && <div style={{ fontFamily: FONTS.syne, fontWeight: 400, fontSize: small * 1.28, lineHeight: 1.42, marginTop: small * 0.9, maxWidth: small * 29 }}>{p.body}</div>}
        {p.cta && (
          <div style={{ marginTop: small * (strip ? 1 : 1.5), padding: `${small * 0.75}px ${small * 1.4}px`, borderRadius: small * 0.5, background: p.ink, color: p.snow, fontFamily: FONTS.syne, fontWeight: 700, fontSize: small * 1.15, whiteSpace: 'nowrap' }}>{p.cta}</div>
        )}
      </div>
      <Grain opacity={0.12} />
      <div style={{ position: 'absolute', inset: 0, boxShadow: `inset 0 0 ${H * 0.25}px ${hexA(p.trees, 0.1)}`, pointerEvents: 'none' }} />
    </div>
  );
}
