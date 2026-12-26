import type { ReactNode } from 'react';
import { z } from 'zod';
import { color, font, image, num, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, BannerSize } from '@/lib/types';
import { FilmOverlay, displayFace, hexA, mix, rand } from '@/kit';
import { WaxText } from './wax-text';

export const meta: AssetMeta = {
  kind: 'banner',
  name: 'Store Feature',
  description: 'App-store feature art and social header for a game: a candle thief lights a stone vault beside an open chest, with a melting headline, a pre-order button and the release date.',
  tags: ['game', 'app store', 'pre-order', 'launch', 'candle', 'treasure', 'hero', 'social'],
};

export const schema = z.object({
  title: text('Game name').default('Tallow'),
  headline: textarea('Headline (one line per row)').default('YOU ARE\nMELTING.'),
  body: textarea().default('You are the candle. Rob 40 dark vaults before your 90 seconds burn out.'),
  cta: text('Button (empty to hide)').default('Pre-order for $4.99'),
  note: text('Release note').default('Out 21 Jan 2027 on iOS and Android'),
  font: font('Headline font').default('climate'),
  drips: num(0, 1, 0.05, 'Wax drips').default(0.8),
  reach: num(0.5, 1.4, 0.05, 'Light reach').default(1),
  background: color('Dark').default('#0D0D0F'),
  stone: color('Lit stone').default('#A8702F'),
  accent: color('Gold').default('#D9AE5F'),
  wax: color('Wax and text').default('#F3EDE2'),
  flame: color('Flame').default('#F0A33C'),
  logo: image('Logo (replaces the name)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'daily-vault': { headline: 'NEW VAULT.\nEVERY DAY.', body: 'A fresh room at 09:00. Everyone gets the same map and the same 90 seconds.', cta: 'Play today’s vault', note: 'Free update 1.1, live now', background: '#021B26', stone: '#1B7FA6', accent: '#F2C879', wax: '#E6FFFA', flame: '#2EF2C4', reach: 1.1 },
  'launch-week': { headline: 'OUT NOW.\nBURN FAST.', cta: 'Get it for $3.99', note: 'Launch week price, ends 28 January', background: '#1A0A06', stone: '#C8401A', accent: '#FFB000', wax: '#FFEDE0', flame: '#FF7A2E' },
  'moss-ruins': { headline: 'DEEPER\nTHAN GOLD', body: 'The Moss Ruins: ten new vaults, two new traps and one very hungry moth.', cta: 'Open the ruins', note: 'Expansion, 18 March 2027', background: '#0E1A14', stone: '#5E8F4A', accent: '#E8C15A', wax: '#EAF2DC', flame: '#FFC34D', font: 'dela' },
  'press-quiet': { headline: 'You are\nthe candle.', cta: '', note: 'Press kit: tallow.example/press', font: 'instrument', drips: 0, reach: 0.75, stone: '#8A6A42' },
};

type P = z.infer<typeof schema> & BannerSize;

/** Blend two hex colours. */
function blend(a: string, b: string, t: number) {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(mix((pa >> s) & 255, (pb >> s) & 255, t)).toString(16).padStart(2, '0');
  return `#${ch(16)}${ch(8)}${ch(0)}`;
}

const RINGS = 9;

/**
 * The vault: arches nested like cut paper, each one step darker than the last, with
 * mortar joints. Units: 1000 is about the height of the picture, origin on the floor.
 */
function Vault({ p }: { p: P }) {
  const tone = (i: number) => blend(p.stone, p.background, Math.min(1, ((i + 0.35) / (6.6 * p.reach)) ** 0.62));
  const r = (i: number) => 232 + i * 92 + i * i * 13;
  const spring = -400; // height where the arches start to curve
  return (
    <g>
      {Array.from({ length: RINGS }, (_, k) => {
        const i = RINGS - 1 - k;
        const R = r(i);
        const inner = i ? r(i - 1) : 0;
        const base = tone(i);
        const joint = blend(base, p.background, 0.42);
        const n = 11 + i * 2;
        return (
          <g key={i}>
            <path d={`M${-R},40 V${spring} A${R},${R} 0 0 1 ${R},${spring} V40 Z`} fill={base} />
            {i > 0 && (
              <g stroke={joint} strokeWidth={5} strokeLinecap="round">
                {Array.from({ length: n + 1 }, (_, j) => {
                  const a = Math.PI + (j / n) * Math.PI;
                  return <line key={j} x1={Math.cos(a) * (inner + 8)} y1={spring + Math.sin(a) * (inner + 8)} x2={Math.cos(a) * (R - 6)} y2={spring + Math.sin(a) * (R - 6)} />;
                })}
                {[1, -1].map((s) => [0.28, 0.62, 0.92].map((v, j) => <line key={`${s}${j}`} x1={s * (inner + 8)} y1={mix(spring, 40, v - rand(i * 3 + j) * 0.12)} x2={s * (R - 6)} y2={mix(spring, 40, v - rand(i * 3 + j) * 0.12)} />))}
              </g>
            )}
            {/* The edge that catches the light */}
            {i > 0 && <path d={`M${-inner - 4},40 V${spring} A${inner + 4},${inner + 4} 0 0 1 ${inner + 4},${spring} V40`} fill="none" stroke={blend(base, p.flame, 0.45 * Math.max(0, 1 - i / 6))} strokeWidth={5} />}
          </g>
        );
      })}
      {/* Back wall of the niche, brightest behind the flame */}
      <circle cx={-34} cy={-330} r={200} fill={blend(p.stone, p.flame, 0.4)} clipPath="url(#sf-niche)" />
      <circle cx={-34} cy={-330} r={128} fill={blend(p.flame, p.stone, 0.22)} clipPath="url(#sf-niche)" />
    </g>
  );
}

function Coin({ x, y, r, p, tilt = 0.42, lit = 1 }: { x: number; y: number; r: number; p: P; tilt?: number; lit?: number }) {
  const face = blend(p.background, p.accent, 0.35 + lit * 0.65);
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M${-r},0 V${r * 0.26} A${r},${r * tilt} 0 0 0 ${r},${r * 0.26} V0 Z`} fill={blend(face, p.background, 0.42)} />
      <ellipse rx={r} ry={r * tilt} fill={face} />
      <ellipse rx={r * 0.68} ry={r * tilt * 0.68} fill="none" stroke={blend(face, p.background, 0.3)} strokeWidth={r * 0.09} />
      <path d={`M${-r * 0.86},${-r * tilt * 0.32} A${r},${r * tilt} 0 0 1 ${-r * 0.1},${-r * tilt * 0.96}`} fill="none" stroke={blend(face, p.wax, 0.7 * lit)} strokeWidth={r * 0.1} strokeLinecap="round" />
    </g>
  );
}

/** Open chest, lit from the left by the candle. */
function Chest({ p }: { p: P }) {
  const wood = blend(p.background, p.stone, 0.34);
  const dark = blend(p.background, p.stone, 0.1);
  const strap = (x: number, y: number, w: number, h: number, lit: number) => <rect x={x} y={y} width={w} height={h} rx={5} fill={blend(p.background, p.accent, lit)} />;
  return (
    <g>
      {/* Lid, thrown back */}
      <path d="M-168,-196 C-176,-330 -120,-372 0,-374 C120,-372 176,-330 168,-196 Z" fill="url(#sf-wood)" />
      <path d="M-142,-196 C-148,-310 -104,-346 0,-348 C104,-346 148,-310 142,-196 Z" fill={blend(dark, p.flame, 0.13)} />
      <path d="M-168,-196 C-176,-330 -120,-372 0,-374 C120,-372 176,-330 168,-196" fill="none" stroke="url(#sf-trim)" strokeWidth={15} />
      {/* Heap */}
      {[[-96, -214, 44, 1], [98, -210, 42, 0.45], [-34, -240, 46, 1], [44, -236, 45, 0.7], [4, -266, 42, 0.95], [-70, -200, 40, 0.9], [68, -196, 40, 0.5], [0, -204, 46, 0.8]].map(([x, y, r, l], i) => (
        <Coin key={i} x={x} y={y} r={r} lit={l} p={p} />
      ))}
      {/* Box */}
      <path d="M-178,-190 H178 L166,0 H-166 Z" fill="url(#sf-wood)" />
      <path d="M-172,-96 H172" stroke={dark} strokeWidth={5} />
      <rect x={-186} y={-200} width={372} height={26} rx={8} fill="url(#sf-trim)" />
      <rect x={-176} y={-18} width={352} height={22} rx={8} fill="url(#sf-trim)" />
      {strap(-126, -178, 34, 164, 0.86)}
      {strap(92, -178, 34, 164, 0.34)}
      {[-150, -44].map((y) => (
        <g key={y} fill={blend(p.accent, p.background, 0.45)}>
          <circle cx={-109} cy={y} r={7} />
          <circle cx={109} cy={y} r={7} />
        </g>
      ))}
      <rect x={-38} y={-186} width={76} height={86} rx={12} fill={blend(p.background, p.accent, 0.78)} />
      <circle cx={0} cy={-152} r={12} fill={dark} />
      <path d="M-5,-150 L-9,-118 H9 L5,-150 Z" fill={dark} />
      <rect x={-184} y={-200} width={22} height={196} fill={p.flame} opacity={0.22} />
      <path d="M-178,-190 L-166,0" stroke={blend(p.flame, p.wax, 0.35)} strokeWidth={6} strokeLinecap="round" opacity={0.85} />
      <path d={`M60,-200 L178,-190 L166,0 H60 Z`} fill={wood} opacity={0.001} />
    </g>
  );
}

/** Stub, the candle: origin at the middle of the saucer. */
function Stub({ p }: { p: P }) {
  const H = 214;
  const shadow = blend(p.wax, p.stone, 0.62);
  return (
    <g>
      {/* Saucer */}
      <circle cx={148} cy={-10} r={24} fill="none" stroke={blend(p.accent, p.background, 0.25)} strokeWidth={13} />
      <ellipse cy={10} rx={150} ry={34} fill={blend(p.accent, p.background, 0.5)} />
      <ellipse rx={150} ry={32} fill={p.accent} />
      <ellipse cy={3} rx={112} ry={21} fill={blend(p.accent, p.background, 0.42)} />
      {/* Loot sack over the shoulder */}
      <path d="M-104,-176 C-124,-196 -152,-194 -168,-184 C-158,-172 -150,-162 -150,-150 C-218,-120 -232,-44 -194,-20 C-156,2 -104,-4 -84,-40 L-96,-150 Z" fill={blend(p.stone, p.background, 0.34)} />
      <path d="M-168,-184 C-158,-172 -150,-162 -150,-150 C-218,-120 -232,-44 -194,-20 C-206,-60 -186,-116 -134,-146 C-138,-162 -150,-178 -168,-184 Z" fill={blend(p.stone, p.background, 0.62)} />
      <path d="M-154,-152 C-138,-160 -118,-160 -104,-152" fill="none" stroke={p.accent} strokeWidth={11} strokeLinecap="round" />
      <circle cx={-146} cy={-78} r={27} fill={p.accent} />
      <circle cx={-146} cy={-78} r={17} fill="none" stroke={blend(p.accent, p.background, 0.35)} strokeWidth={5} />
      {/* Body: glows where the flame shines through the wax */}
      <path d={`M-88,${-H + 16} C-90,-140 -90,-70 -90,-14 C-60,14 60,14 90,-14 C90,-70 90,-140 88,${-H + 22} C60,${-H - 6} -60,${-H - 10} -88,${-H + 16} Z`} fill="url(#sf-wax)" />
      <path d="M44,8 C66,4 82,-4 90,-14 C90,-70 90,-140 88,-192 C76,-198 66,-202 56,-204 C64,-140 62,-60 44,8 Z" fill={shadow} opacity={0.5} />
      {/* Slumped hood of wet wax with drips */}
      <path
        d={`M-92,${-H + 20} C-98,${-H - 8} -60,${-H - 22} 0,${-H - 20} C64,${-H - 20} 98,${-H - 6} 92,${-H + 24} C92,${-H + 60} 90,${-H + 72} 82,${-H + 72} C72,${-H + 72} 74,${-H + 44} 62,${-H + 40} C48,${-H + 36} 52,${-H + 58} 40,${-H + 58} C28,${-H + 58} 32,${-H + 34} 16,${-H + 32} C0,${-H + 30} 2,${-H + 48} -12,${-H + 48} C-26,${-H + 48} -22,${-H + 34} -36,${-H + 36} C-52,${-H + 38} -46,${-H + 118} -62,${-H + 118} C-78,${-H + 118} -72,${-H + 56} -82,${-H + 52} C-90,${-H + 48} -92,${-H + 34} -92,${-H + 20} Z`}
        fill={blend(p.wax, p.flame, 0.16)}
      />
      <ellipse cy={-H - 4} rx={62} ry={11} fill={blend(p.flame, p.wax, 0.45)} />
      {/* Arms */}
      <path d="M-84,-112 C-108,-112 -118,-128 -122,-144" fill="none" stroke={p.wax} strokeWidth={21} strokeLinecap="round" />
      <path d="M86,-104 C116,-100 132,-118 142,-146" fill="none" stroke={blend(p.wax, shadow, 0.3)} strokeWidth={21} strokeLinecap="round" />
      {/* Face */}
      <ellipse cx={-28} cy={-104} rx={10} ry={15} fill={p.background} />
      <ellipse cx={36} cy={-104} rx={10} ry={15} fill={p.background} />
      <circle cx={-25} cy={-110} r={4} fill={p.wax} />
      <circle cx={39} cy={-110} r={4} fill={p.wax} />
      <path d="M-10,-78 C-4,-68 12,-68 18,-78" fill="none" stroke={p.background} strokeWidth={7} strokeLinecap="round" />
      <ellipse cx={-50} cy={-82} rx={13} ry={8} fill={p.flame} opacity={0.5} />
      <ellipse cx={58} cy={-82} rx={13} ry={8} fill={p.flame} opacity={0.5} />
      {/* Wick and flame */}
      <path d={`M0,${-H - 4} C2,${-H - 18} -2,${-H - 26} 2,${-H - 36}`} stroke={p.background} strokeWidth={8} strokeLinecap="round" fill="none" />
      <g transform={`translate(0 ${-H - 18})`}>
        <path d="M2,-168 C22,-128 52,-96 48,-50 C46,-14 26,4 0,4 C-28,4 -48,-14 -48,-48 C-48,-84 -10,-104 2,-168 Z" fill={p.flame} />
        <path d="M2,-118 C16,-90 34,-70 32,-40 C30,-14 16,0 0,0 C-18,0 -32,-14 -32,-38 C-32,-64 -6,-78 2,-118 Z" fill={blend(p.flame, p.wax, 0.55)} />
        <path d="M1,-70 C10,-54 18,-44 17,-26 C16,-10 9,-3 0,-3 C-10,-3 -17,-12 -17,-26 C-17,-42 -4,-48 1,-70 Z" fill={blend(p.wax, '#FFFFFF', 0.5)} />
      </g>
    </g>
  );
}

function Scene({ p, cx, floor, k }: { p: P; cx: number; floor: number; k: number }) {
  const { width: W, height: H } = p;
  const lit = blend(p.stone, p.flame, 0.25);
  const step = (i: number) => blend(lit, p.background, Math.min(1, ((i + 0.6) / (5.4 * p.reach)) ** 0.6));
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0 }}>
      <defs>
        <clipPath id="sf-niche">
          <path d="M-232,40 V-400 A232,232 0 0 1 232,-400 V40 Z" />
        </clipPath>
        <clipPath id="sf-floor">
          <rect x={0} y={floor} width={W} height={H} />
        </clipPath>
        <linearGradient id="sf-wood" x1="0" x2="1">
          <stop offset="0" stopColor={blend(p.background, p.stone, 0.72)} />
          <stop offset="0.5" stopColor={blend(p.background, p.stone, 0.36)} />
          <stop offset="1" stopColor={blend(p.background, p.stone, 0.14)} />
        </linearGradient>
        <linearGradient id="sf-trim" x1="0" x2="1">
          <stop offset="0" stopColor={blend(p.accent, p.wax, 0.45)} />
          <stop offset="0.4" stopColor={p.accent} />
          <stop offset="1" stopColor={blend(p.accent, p.background, 0.72)} />
        </linearGradient>
        <linearGradient id="sf-wax" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={blend(p.wax, p.flame, 0.5)} />
          <stop offset="0.36" stopColor={p.wax} />
          <stop offset="1" stopColor={blend(p.wax, p.stone, 0.5)} />
        </linearGradient>
        <radialGradient id="sf-halo">
          <stop offset="0" stopColor={p.flame} stopOpacity={0.85} />
          <stop offset="0.35" stopColor={p.flame} stopOpacity={0.24} />
          <stop offset="1" stopColor={p.flame} stopOpacity={0} />
        </radialGradient>
        <filter id="sf-soft" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={9} />
        </filter>
      </defs>
      <g transform={`translate(${cx} ${floor}) scale(${k})`}>
        <Vault p={p} />
      </g>
      {/* Floor: the same light, laid flat */}
      <g clipPath="url(#sf-floor)">
        <rect x={0} y={floor} width={W} height={H - floor} fill={p.background} />
        <g transform={`translate(${cx} ${floor}) scale(${k})`}>
          {[5, 4, 3, 2, 1, 0].map((i) => (
            <ellipse key={i} cx={-20} cy={0} rx={330 + i * 150 + i * i * 14} ry={70 + i * 46} fill={step(i)} />
          ))}
          {/* Shadows run away from the flame */}
          <path d="M60,40 L420,40 L760,190 L330,190 Z" fill={p.background} opacity={0.55} filter="url(#sf-soft)" />
          <path d="M-190,40 L-330,170 L10,190 L20,60 Z" fill={p.background} opacity={0.35} filter="url(#sf-soft)" />
        </g>
      </g>
      <g transform={`translate(${cx} ${floor}) scale(${k})`}>
        <g transform="translate(212 34) scale(0.98)">
          <Chest p={p} />
        </g>
        <g transform="translate(-34 58)">
          <circle cy={-300} r={330} fill="url(#sf-halo)" style={{ mixBlendMode: 'screen' }} />
          <Stub p={p} />
        </g>
        {/* Dropped coins */}
        <Coin x={150} y={74} r={30} p={p} lit={0.9} />
        <Coin x={214} y={92} r={27} p={p} lit={0.55} />
        <Coin x={-262} y={66} r={28} p={p} lit={0.8} />
        <Coin x={-330} y={84} r={22} p={p} lit={0.45} />
        {/* Sparks */}
        {Array.from({ length: 14 }, (_, i) => (
          <circle key={i} cx={-34 + (rand(i * 2.7) - 0.5) * 420} cy={-330 - rand(i * 5.1) * 330} r={2.5 + rand(i * 1.7) * 4} fill={blend(p.flame, p.wax, rand(i))} opacity={0.35 + rand(i * 9.1) * 0.6} />
        ))}
      </g>
    </svg>
  );
}

/** Average advance per character, in em, so long headlines shrink to fit. */
const ADVANCE: Record<string, number> = { climate: 0.83, dela: 0.8, unbounded: 0.84, rubikmono: 0.84, bungee: 0.74, monoton: 0.86, archivo: 0.72, instrument: 0.42, anton: 0.46, bebas: 0.42, shoulders: 0.44, bodoni: 0.52, pressstart: 1.02 };

export default function StoreFeature(p: P) {
  const { width: W, height: H } = p;
  const strip = W / H > 3;
  const stacked = W / H < 1.3;
  const pad = stacked ? W * 0.075 : Math.max(W * 0.05, H * 0.08);
  const colW = stacked ? W - pad * 2 : W * (strip ? 0.5 : 0.5);
  const lines = p.headline.split('\n').filter(Boolean).slice(0, 3);
  const longest = Math.max(1, ...lines.map((l) => l.length));
  const head = Math.min(colW / (longest * (ADVANCE[p.font] ?? 0.62)), H * (strip ? 0.24 : stacked ? 0.102 : 0.2));
  const small = stacked ? W * 0.03 : strip ? H * 0.062 : Math.min(H * 0.042, W * 0.022);
  const lead = p.font === 'climate' || p.font === 'dela' ? 0.98 : 0.95;

  const k = stacked ? H * 0.00063 : strip ? H * 0.00128 : H * 0.00112;
  const cx = stacked ? W * 0.5 : strip ? W * 0.79 : W * 0.755;
  const floor = stacked ? H * 0.372 : strip ? H * 0.87 : H * 0.83;
  const align = 'flex-start';

  const row = (children: ReactNode, mt: number) => <div style={{ marginTop: mt }}>{children}</div>;

  return (
    <div style={{ width: W, height: H, position: 'relative', overflow: 'hidden', background: p.background, color: p.wax, fontFamily: FONTS.familjen }}>
      <Scene p={p} cx={cx} floor={floor} k={k} />
      {/* Keep the copy side in the dark */}
      <div style={{ position: 'absolute', inset: 0, background: stacked ? `linear-gradient(180deg, transparent 42%, ${hexA(p.background, 0.94)} 51%)` : `linear-gradient(90deg, ${hexA(p.background, 0.94)} 0%, ${hexA(p.background, 0.8)} 38%, transparent 62%)` }} />

      <div
        style={{
          position: 'absolute',
          left: pad,
          width: colW,
          display: 'flex',
          flexDirection: 'column',
          alignItems: align,
          ...(stacked ? { bottom: pad * 0.72 } : { top: 0, bottom: 0, justifyContent: 'center' }),
        }}
      >
        {p.logo ? (
          <img src={p.logo} alt="" style={{ height: small * 2.6, objectFit: 'contain' }} />
        ) : (
          p.title && (
            <div style={{ display: 'flex', alignItems: 'center', gap: small * 0.45, fontWeight: 700, fontSize: small * 1.35, lineHeight: 1 }}>
              <svg viewBox="-50 -170 100 176" style={{ height: small * 1.5 }}>
                <path d="M2,-168 C22,-128 52,-96 48,-50 C46,-14 26,4 0,4 C-28,4 -48,-14 -48,-48 C-48,-84 -10,-104 2,-168 Z" fill={p.flame} />
                <path d="M1,-80 C10,-60 20,-46 19,-28 C18,-10 9,-3 0,-3 C-10,-3 -19,-12 -19,-28 C-19,-44 -4,-52 1,-80 Z" fill={p.wax} />
              </svg>
              {p.title}
            </div>
          )
        )}
        {row(
          <div style={{ ...displayFace(p.font), fontSize: head, lineHeight: lead, letterSpacing: p.font === 'climate' ? '-0.015em' : '-0.02em' }}>
            {lines.map((l, i) => (
              <WaxText key={i} text={l} size={head} lineHeight={lead} color={p.wax} amount={i === lines.length - 1 ? p.drips : 0} seed={5 + i} />
            ))}
          </div>,
          small * (strip ? 0.55 : 0.9),
        )}
        {!strip && p.body && row(<div style={{ fontSize: small * 1.22, lineHeight: 1.38, maxWidth: colW * (stacked ? 0.92 : 0.86), textWrap: 'balance', opacity: 0.88 }}>{p.body}</div>, small * (0.9 + p.drips * 1.1))}
        {(p.cta || p.note) &&
          row(
            <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', columnGap: small * 1, rowGap: small * 0.7 }}>
              {p.cta && <span style={{ padding: `${small * 0.62}px ${small * 1.1}px`, borderRadius: small * 0.5, background: p.accent, color: p.background, fontWeight: 700, fontSize: small * 1.1, lineHeight: 1.1, whiteSpace: 'nowrap' }}>{p.cta}</span>}
              {p.note && <span style={{ fontFamily: FONTS.spacemono, fontSize: small * 0.86, lineHeight: 1.3, color: blend(p.wax, p.accent, 0.5) }}>{p.note}</span>}
            </div>,
            small * (strip ? 0.7 + p.drips * 1.2 : 1.3),
          )}
      </div>
      <FilmOverlay grain={0.06} vignette={0.3} />
    </div>
  );
}
