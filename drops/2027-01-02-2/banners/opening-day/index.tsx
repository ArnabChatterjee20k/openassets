import { z } from 'zod';
import { FONTS } from '@/lib/fonts';
import { color, font, image, text, textarea } from '@/lib/params';
import type { AssetMeta, BannerSize } from '@/lib/types';
import { Grain, displayFace, hexA, shade } from '@/kit';
import { BillApp, Hook, ListApp, Pot, RotaApp, SHAPES, Tag, WheelApp, screenOf, type Look, type PotShape } from './pot';

export const meta: AssetMeta = {
  kind: 'banner',
  name: 'Opening Day',
  description: 'Launch banner: small clay computers hang from a kitchen rail by their handles, each running an app somebody made, each with a handwritten tag saying who it is for.',
  tags: ['launch', 'small apps', 'share', 'computer', 'terracotta', 'social', 'product'],
};

export const schema = z.object({
  brand: text('Brand').default('Pipkin'),
  logo: image('Logo (replaces the brand name)').default(''),
  date: text('Hanging tag (empty to hide)').default('Opens Tuesday 19 January'),
  headline: text('Headline').default('A computer you can hand to someone.'),
  body: textarea('Body').default('Say what you need and it builds the app. The link is the handle, so pass it on.'),
  cta: text('Button (empty to hide)').default('Open yours'),
  note: text('Beside the button').default('Three free at pipkin.example'),
  tagA: text('Computer 1 tag').default('for the street'),
  tagB: text('Computer 2 tag').default('flat 4'),
  tagC: text('Computer 3 tag').default('for Mum'),
  amount: text('Bill on computer 2').default('$18.50'),
  screenshot: image('Your app on computer 1 (optional)').default(''),
  font: font('Headline font').default('fraunces'),
  wall: color('Wall').default('#F1E4D3'),
  rail: color('Rail').default('#3B1F14'),
  ink: color('Text').default('#3B1F14'),
  clay: color('Clay').default('#C8553D'),
  clay2: color('Second clay').default('#E0A24A'),
  glaze: color('Glaze').default('#4F6D58'),
  live: color('Screen light').default('#F2A541'),
  paper: color('Paper and cream glaze').default('#FFF6E8'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  glazed: {
    wall: '#4F6D58', ink: '#FFF6E8', rail: '#26382D', clay: '#D9694F', clay2: '#F2A541', glaze: '#F1E4D3',
    headline: 'Make the app. Hand it over.', body: 'A whole small computer behind one link. Your neighbours open it, and it just works.',
  },
  frost: {
    wall: '#E9EEF1', ink: '#17242E', rail: '#17242E', clay: '#2F6F8F', clay2: '#E4572E', glaze: '#A7C4D4', live: '#FFB38A', paper: '#FFFFFF', font: 'bricolage',
    date: 'New: make a copy', headline: 'Like hers? Take a copy.', body: 'Copy any app on Pipkin and change it. Yours gets its own computer and its own link.', cta: 'See what people made', note: 'Three free, then $6',
  },
  cola: {
    wall: '#2A0A10', ink: '#FFE8E0', rail: '#F5C6AA', clay: '#E3173E', clay2: '#F7B32B', glaze: '#F5C6AA', live: '#F7B32B', font: 'gloock',
    date: 'Show and tell, Thu 6 pm', headline: 'Bring the app you made for five people.', body: 'An hour of tiny apps with tiny audiences. Live on the Pipkin stream, Thursday 28 January.', cta: 'Save a seat', note: 'Free, online, 6 pm',
  },
  plain: { date: '', cta: '', note: '', headline: 'Small apps, for the people you know.', body: 'pipkin.example' },
};

type P = z.infer<typeof schema> & BannerSize;

interface Hung {
  /** Hook position and scale in px. */
  x: number;
  k: number;
  tilt: number;
  shape: PotShape;
  clay: string;
  glaze: string;
  tag: string;
  app: 'rota' | 'bill' | 'wheel' | 'list';
}

export default function OpeningDay(p: P) {
  const { width: W, height: H } = p;
  const ratio = W / H;
  const stacked = ratio < 1.3;
  const strip = ratio > 3;
  const u = Math.min(W, H) / 100;

  const railY = H * (stacked ? 0.07 : strip ? 0.09 : 0.11);
  const railT = Math.max(7, u * (strip ? 2.6 : 2));
  const drop = railT * 2.2; // rail centre to hook contact

  // Pots are sized so the tallest one fits the space it hangs in.
  const room = (stacked ? H * 0.5 : H * (strip ? 0.97 : 0.88)) - railY - drop;
  const fit = (s: PotShape, f: number) => (room * f) / (s.drop + s.h + 30);
  const A: Omit<Hung, 'x'> = { k: fit(SHAPES.classic, 1), tilt: -2.5, shape: SHAPES.classic, clay: p.clay, glaze: p.glaze, tag: p.tagA, app: 'rota' };
  const B: Omit<Hung, 'x'> = { k: fit(SHAPES.tall, strip ? 0.84 : 0.78), tilt: 3, shape: SHAPES.tall, clay: p.clay2, glaze: p.paper, tag: p.tagB, app: 'bill' };
  const C: Omit<Hung, 'x'> = { k: fit(SHAPES.wide, strip ? 0.9 : 0.66), tilt: -4, shape: SHAPES.wide, clay: p.glaze, glaze: p.clay, tag: p.tagC, app: 'wheel' };
  const D: Omit<Hung, 'x'> = { k: fit(SHAPES.classic, 0.8), tilt: 2, shape: SHAPES.classic, clay: p.paper, glaze: p.glaze, tag: '', app: 'list' };
  const pots: Hung[] = stacked
    ? [{ ...C, k: C.k * 1.05, x: W * 0.88, tag: '' }, { ...B, x: W * 0.15 }, { ...A, x: W * 0.5 }]
    : strip
      ? [{ ...D, x: W * 0.965 }, { ...C, x: W * 0.82, tag: '' }, { ...B, x: W * 0.68 }, { ...A, x: W * 0.53 }]
      : [{ ...C, x: W * 1.02, tag: '' }, { ...B, x: W * 0.872, tag: '' }, { ...A, x: W * 0.635 }];

  const pad = stacked ? W * 0.07 : Math.max(W * 0.045, H * 0.08);
  const colW = stacked ? W - pad * 2 : W * (strip ? 0.37 : 0.405);
  const longest = Math.max(...p.headline.split(' ').map((w) => w.length));
  const lines = stacked ? 1.9 : strip ? 1.9 : 2.7;
  const head = Math.min(
    stacked ? H * 0.08 : H * (strip ? 0.2 : 0.122),
    (colW * lines) / (p.headline.length * 0.5), // fits in about `lines` lines
    colW / (longest * 0.56),
  );
  const small = Math.max(13, stacked ? W * 0.027 : strip ? H * 0.058 : H * 0.032);
  const look = (h: Hung): Look => ({ clay: h.clay, glaze: h.glaze, screen: '#2E1710', paper: p.paper, live: p.live });
  const dark = parseInt(p.wall.slice(1, 3), 16) < 130;
  const btn = dark ? p.live : p.clay;

  const app = (h: Hung) => {
    const s = screenOf(h.shape), l = look(h);
    if (h.app === 'rota' && p.screenshot) return <image href={p.screenshot} width={s.w} height={s.h} preserveAspectRatio="xMidYMid slice" />;
    if (h.app === 'rota') return <RotaApp {...s} look={l} title="Van Rota" rows={[['Thu', 'Theo'], ['Fri', 'Ana'], ['Sat', 'Mrs Obi']]} />;
    if (h.app === 'bill') return <BillApp {...s} look={l} amount={p.amount} note="each" />;
    if (h.app === 'wheel') return <WheelApp {...s} look={{ ...l, glaze: '#8FB39A', clay: p.clay }} />;
    return <ListApp {...s} look={l} title="Sunday Lunch" items={['Bread, Ana', 'Fish, Theo', 'Pudding']} />;
  };

  return (
    <div style={{ width: W, height: H, position: 'relative', overflow: 'hidden', background: p.wall, color: p.ink, fontFamily: FONTS.outfit }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <radialGradient id="od-sun" cx="0.7" cy="0.25" r="0.9">
            <stop offset="0" stopColor={shade(p.wall, dark ? 0.16 : 0.5)} />
            <stop offset="0.55" stopColor={p.wall} />
            <stop offset="1" stopColor={shade(p.wall, -0.14)} />
          </radialGradient>
          <linearGradient id="od-rail" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={shade(p.rail, 0.1)} />
            <stop offset="0.3" stopColor={shade(p.rail, 0.42)} />
            <stop offset="0.6" stopColor={p.rail} />
            <stop offset="1" stopColor={shade(p.rail, -0.35)} />
          </linearGradient>
          <filter id="od-soft" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation={u * 1.6} />
          </filter>
          <filter id="od-edge" x="-10%" y="-10%" width="120%" height="120%">
            <feGaussianBlur stdDeviation={u * 0.7} />
          </filter>
        </defs>
        <rect width={W} height={H} fill="url(#od-sun)" />
        {/* Window light falling across the plaster */}
        <g fill="#FFFFFF" opacity={dark ? 0.06 : 0.34} filter="url(#od-edge)" transform={`translate(${W * (stacked ? 0.2 : 0.46)} 0) skewX(-22)`}>
          {[0, 1, 2].map((i) => [0, 1].map((j) => <rect key={`${i}${j}`} x={i * u * 29} y={H * 0.02 + j * u * 47} width={u * 26} height={u * 44} />))}
        </g>
        {/* Shadows on the wall: rail, then each pot */}
        <rect x="0" y={railY + u * 3.4} width={W} height={railT} fill={shade(p.wall, -0.5)} opacity="0.4" filter="url(#od-edge)" />
        {pots.map((h, i) => (
          <g key={i} filter="url(#od-soft)" opacity={dark ? 0.5 : 0.34} transform={`translate(${h.x + u * 4.5} ${railY + drop + u * 5}) rotate(${h.tilt}) scale(${h.k})`}>
            <rect x={-h.shape.w / 2} y={h.shape.drop} width={h.shape.w} height={h.shape.h + 20} rx={h.shape.r} fill={shade(p.wall, -0.72)} />
            <path d={`M${-h.shape.w * 0.27},${h.shape.drop}C${-h.shape.w * 0.3},20 -60,-15 0,-15S${h.shape.w * 0.3},20 ${h.shape.w * 0.27},${h.shape.drop}`} fill="none" stroke={shade(p.wall, -0.72)} strokeWidth="30" />
          </g>
        ))}
        {/* Hooks behind, rail, pots, hook tips */}
        {pots.map((h, i) => (
          <g key={i} transform={`translate(${h.x} ${railY + drop}) scale(${h.k})`}>
            <Hook part="back" rail={drop / h.k} c={shade(p.rail, 0.12)} />
          </g>
        ))}
        <rect x="0" y={railY - railT / 2} width={W} height={railT} fill="url(#od-rail)" />
        {pots.map((h, i) => (
          <g key={i} transform={`translate(${h.x} ${railY + drop})`}>
            <g transform={`rotate(${h.tilt}) scale(${h.k})`}>
              <Pot id={`od${i}`} shape={h.shape} look={look(h)} tag={h.tag} tagTilt={h.tilt}>
                {app(h)}
              </Pot>
            </g>
            <g transform={`scale(${h.k})`}>
              <Hook part="front" rail={0} c={shade(p.rail, 0.12)} />
            </g>
          </g>
        ))}
        {/* The date hangs off the same rail */}
        {p.date && !strip && !stacked && (
          <g transform={`translate(${pad + small * 0.8} ${railY + railT * 0.2}) scale(${(small * 1.5) / 40})`}>
            <path d="M0,-12C-12,4 -10,40 2,58C12,40 10,4 0,-12" fill="none" stroke={dark ? p.ink : '#2E1710'} strokeWidth="3" />
            <Tag bare x={-36} y={61} tilt={3} text={p.date} look={{ clay: p.clay, glaze: p.glaze, screen: '#2E1710', paper: p.paper, live: p.live }} />
          </g>
        )}
      </svg>

      <div
        style={{
          position: 'absolute',
          left: pad,
          width: colW,
          ...(stacked ? { bottom: H * 0.065 } : { top: railY + (p.date && !strip ? small * 4.6 : H * 0.08), bottom: H * (strip ? 0.07 : 0.06), display: 'flex', flexDirection: 'column' as const, justifyContent: 'center' }),
        }}
      >
        <div style={{ display: 'flex', alignItems: 'baseline', gap: small * 0.9, marginBottom: small * 0.7 }}>
          {p.logo ? <img src={p.logo} alt="" style={{ height: small * 2, objectFit: 'contain' }} /> : <span style={{ fontFamily: FONTS.fraunces, fontWeight: 900, fontSize: small * 1.5, lineHeight: 1, letterSpacing: '-0.02em', color: dark ? p.live : p.clay }}>{p.brand}</span>}
          {(strip || stacked) && p.date && <span style={{ fontFamily: FONTS.caveat, fontWeight: 700, fontSize: small * 1.5, lineHeight: 1, whiteSpace: 'nowrap' }}>{p.date}</span>}
        </div>
        <div style={{ ...displayFace(p.font), fontSize: head, lineHeight: 0.98, letterSpacing: '-0.035em', textWrap: 'balance' }}>{p.headline}</div>
        {!strip && p.body && <div style={{ fontSize: small * 1.12, lineHeight: 1.42, marginTop: small * 0.9, maxWidth: '36em', fontWeight: 500 }}>{p.body}</div>}
        {(p.cta || p.note) && (
          <div style={{ display: 'flex', alignItems: 'center', gap: small, marginTop: small * (strip ? 0.9 : 1.2), whiteSpace: 'nowrap' }}>
            {p.cta && (
              <span style={{ background: btn, color: dark ? '#2E1710' : p.paper, fontWeight: 800, fontSize: small * 1.1, padding: `${small * 0.62}px ${small * 1.25}px ${small * 0.66}px`, borderRadius: small * 1.3, boxShadow: `0 ${small * 0.22}px 0 ${shade(btn, -0.34)}, 0 ${small * 0.6}px ${small}px ${hexA('#2E1710', 0.22)}` }}>{p.cta}</span>
            )}
            {p.note && <span style={{ fontWeight: 500, fontSize: small * 0.98 }}>{p.note}</span>}
          </div>
        )}
      </div>
      <Grain opacity={dark ? 0.14 : 0.22} />
    </div>
  );
}
