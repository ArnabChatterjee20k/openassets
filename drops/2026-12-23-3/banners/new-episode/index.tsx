import { z } from 'zod';
import { color, font, image, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, BannerSize } from '@/lib/types';
import { Backdrop, displayFace, hexA, mix, rand, shade } from '@/kit';

export const meta: AssetMeta = {
  kind: 'banner',
  name: 'New Episode Banner',
  description: 'Episode cover banner: a nightclub cloakroom rail with one lit hanger wearing headphones and a giant numbered ticket whose barcode is the waveform. Headline, guest and play button beside it.',
  tags: ['podcast', 'new episode', 'cover', 'headphones', 'ticket', 'social'],
};

export const schema = z.object({
  show: text('Show name').default('Coat Check'),
  eyebrow: text('Eyebrow').default('New podcast · Out Thursday'),
  headline: text('Headline').default('What the bouncer heard.'),
  highlight: text('Highlighted word').default('bouncer'),
  body: textarea('Description').default('Ines Okafor has worked the door at Vanta for eleven years. She remembers every coat, and most of the secrets.'),
  cta: text('Button (empty to hide)').default('Play episode 1'),
  length: text('Length').default('48 min'),
  number: text('Ticket number').default('001'),
  photo: image('Guest photo on the ticket (optional)').default(''),
  font: font('Headline font').default('dela'),
  background: color('Room').default('#12001F'),
  surface: color('Coats').default('#3A0A5C'),
  accent: color('Light 1').default('#B026FF'),
  accent2: color('Light 2').default('#FF2E88'),
  ticket: color('Ticket').default('#FFD600'),
  textColor: color('Text').default('#FBEFFF'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  acid: {
    background: '#0B0B0B', surface: '#2B2B2B', accent: '#7DFF3A', accent2: '#FF00E5', ticket: '#C6FF00', textColor: '#F0FFE0',
    headline: 'The night bus never judges.', highlight: 'never', number: '004', length: '36 min', cta: 'Play episode 4', eyebrow: 'Every Thursday, 11 PM',
    body: 'Marlon drives the N29 from last orders to first light. We rode the whole route with a microphone.',
  },
  riso: {
    background: '#F4EFE6', surface: '#8FB8D8', accent: '#0078BF', accent2: '#FF48B0', ticket: '#FFE800', textColor: '#1F2A6B', font: 'syne',
    headline: 'Lost property, found stories.', highlight: 'found', number: '007', length: '52 min', cta: 'Listen now', eyebrow: 'Episode 7 is out',
    body: 'One left shoe, a wedding speech and a live lobster. What people leave behind when the lights come up.',
  },
  'cherry-cola': {
    background: '#2A0A10', surface: '#5E1524', accent: '#E3173E', accent2: '#F5836A', ticket: '#F7B32B', textColor: '#FFE8E0', font: 'shrikhand',
    show: 'Second Shift', headline: 'Dinner after midnight.', highlight: 'midnight', number: '012', length: '41 min', cta: 'Play episode 12', eyebrow: 'New this week',
    body: 'Chefs, nurses and bakers on the best meal of a working night.',
  },
  'season-teaser': { headline: 'Every coat has a story.', highlight: 'story', eyebrow: 'Season 1 · Trailer', number: '000', length: '2 min', cta: 'Hear the trailer', body: 'A new show recorded in the cloakroom of a working nightclub.' },
};

type P = z.infer<typeof schema> & BannerSize;

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 140;
};

/** One coat seen side-on, hanging from the rail at (x, 0). */
function Coat({ x, i, p, dim }: { x: number; i: number; p: P; dim: number }) {
  const dark = isDark(p.background);
  const h = 400 + rand(i * 3.1) * 90;
  const w = 74 + rand(i * 5.7) * 22;
  const base = shade(p.surface, (rand(i * 7.3) - 0.55) * 0.45);
  const fill = dark ? shade(base, -dim * 0.55) : shade(base, dim * 0.35);
  const line = dark ? hexA(p.background, 0.55) : hexA(p.textColor, 0.35);
  const rim = i % 2 ? p.accent2 : p.accent;
  const kind = i % 4;
  const hw = w / 2;
  return (
    <g transform={`translate(${x} 0) rotate(${(rand(i * 9.9) - 0.5) * 3})`}>
      <path d="M0,52 L0,26 Q16,22 14,8 Q10,-8 -4,-6" fill="none" stroke={dark ? '#CBB6DC' : p.textColor} strokeWidth={5} strokeLinecap="round" opacity={0.75} />
      <path d={`M${-hw * 0.35},56 Q0,40 ${hw * 0.35},56 Q${hw},72 ${hw},112 L${hw + 8},${h} Q0,${h + 16} ${-hw - 8},${h} L${-hw},112 Q${-hw},72 ${-hw * 0.35},56 Z`} fill={fill} stroke={line} strokeWidth={2.5} strokeLinejoin="round" />
      {/* light catching the edge nearest the hero */}
      <path d={`M${hw * 0.35},57 Q${hw},72 ${hw},112 L${hw + 7},${h - 4}`} fill="none" stroke={rim} strokeWidth={5} strokeLinecap="round" opacity={(1 - dim) * (dark ? 0.85 : 0.5)} />
      {/* sleeve */}
      <path d={`M${-hw * 0.5},96 Q0,78 ${hw * 0.5},96 L${hw * 0.46},${h * 0.7} Q0,${h * 0.7 + 12} ${-hw * 0.46},${h * 0.7} Z`} fill={shade(fill, dark ? 0.07 : -0.06)} stroke={line} strokeWidth={2.5} />
      {kind === 0 && [0.34, 0.45, 0.56, 0.67].map((k) => <path key={k} d={`M${-hw * 0.5},${h * k} Q0,${h * k + 14} ${hw * 0.5},${h * k}`} fill="none" stroke={line} strokeWidth={3} />)}
      {kind === 1 && <rect x={-hw * 0.5} y={h * 0.62} width={hw} height={13} fill={hexA(rim, 0.7 * (1 - dim))} />}
      {kind === 2 && <path d={`M${-hw * 0.62},64 q6,-20 18,-10 q8,-18 20,-4 q14,-10 18,8 q14,8 2,20 q-10,14 -24,8 q-16,8 -24,-4 q-16,-2 -10,-18 Z`} fill={shade(fill, dark ? 0.22 : -0.14)} stroke={line} strokeWidth={2.5} />}
      {kind === 3 && [0.3, 0.42, 0.54].map((k) => <circle key={k} cx={hw * 0.72} cy={h * k} r={4.5} fill={hexA(rim, 0.9 * (1 - dim))} />)}
    </g>
  );
}

const TICKET = 'M-62,0 H62 L108,46 V196 A17,17 0 0 0 108,230 V356 H-108 V230 A17,17 0 0 0 -108,196 V46 Z';

/** The hero: one lit hanger wearing headphones, with the episode's ticket tied on. The rail is y = 0. */
function Hero({ p }: { p: P }) {
  const dark = isDark(p.background);
  const print = dark ? p.background : p.textColor;
  const metal = dark ? '#F6E8FF' : p.textColor;
  const len = Math.max(3, p.number.length);
  return (
    <g>
      {/* hanger */}
      <path d="M0,86 V48 Q30,38 26,8 Q20,-22 -10,-14" fill="none" stroke={metal} strokeWidth={9} strokeLinecap="round" />
      <path d="M0,74 C-60,96 -150,136 -186,160 Q-206,178 -184,190 Q-172,194 -160,188 C-110,160 -50,136 0,132 C50,136 110,160 160,188 Q172,194 184,190 Q206,178 186,160 C150,136 60,96 0,74 Z" fill="url(#ne-wood)" stroke={print} strokeWidth={4} strokeLinejoin="round" />
      <path d="M-120,104 C-80,88 -30,78 0,82" fill="none" stroke="#FFFFFF" strokeOpacity={0.55} strokeWidth={5} strokeLinecap="round" />

      {/* headphones slung over the shoulders */}
      <path d="M-138,214 C-142,70 -80,30 0,30 C80,30 142,70 138,214" fill="none" stroke={print} strokeWidth={42} strokeLinecap="round" />
      <path d="M-138,214 C-142,70 -80,30 0,30 C80,30 142,70 138,214" fill="none" stroke="url(#ne-band)" strokeWidth={33} strokeLinecap="round" />
      <path d="M-124,120 C-108,66 -60,44 -8,42" fill="none" stroke="#FFFFFF" strokeOpacity={0.5} strokeWidth={6} strokeLinecap="round" />
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(${s * 146} 258) scale(${s} 1) rotate(-5)`}>
          <rect x={-46} y={-62} width={38} height={124} rx={19} fill={print} />
          <rect x={-42} y={-57} width={30} height={114} rx={15} fill={shade(p.accent2, -0.55)} />
          <path d="M-14,-70 H12 Q46,-62 46,0 Q46,62 12,70 H-14 Z" fill="url(#ne-cup)" stroke={print} strokeWidth={5} strokeLinejoin="round" />
          <path d="M14,-44 Q28,-34 29,0" fill="none" stroke="#FFFFFF" strokeOpacity={0.65} strokeWidth={6} strokeLinecap="round" />
          <circle cx={10} cy={8} r={15} fill="none" stroke={print} strokeOpacity={0.55} strokeWidth={5} />
        </g>
      ))}

      {/* ticket on its string, in front of everything */}
      <path d="M2,132 C-14,160 16,176 6,214" fill="none" stroke={metal} strokeWidth={4} />
      <g transform="translate(6 196) rotate(5)">
        <path d={TICKET} transform="translate(12 14)" fill={dark ? '#05000A' : p.textColor} opacity={dark ? 0.55 : 0.9} />
        <mask id="ne-hole">
          <path d={TICKET} fill="#fff" />
          <circle cx={0} cy={26} r={11} fill="#000" />
        </mask>
        <g mask="url(#ne-hole)">
          <rect x={-120} y={-4} width={240} height={370} fill={p.ticket} />
          <path d="M-120,-4 H-30 L-90,366 H-120 Z" fill="#FFFFFF" opacity={0.16} />
        </g>
        <circle cx={0} cy={26} r={11} fill="none" stroke={print} strokeWidth={4} />
        <text x={0} y={62} textAnchor="middle" fontFamily={FONTS.chakra} fontWeight={700} fontSize={p.show.length > 14 ? 13 : 17} letterSpacing="0.16em" fill={print}>
          {p.show.toUpperCase()}
        </text>
        {p.photo && (
          <>
            <clipPath id="ne-photo">
              <rect x={-88} y={74} width={176} height={82} rx={4} />
            </clipPath>
            <image href={p.photo} x={-88} y={74} width={176} height={82} preserveAspectRatio="xMidYMid slice" clipPath="url(#ne-photo)" />
          </>
        )}
        <text x={0} y={p.photo ? 196 : 146} textAnchor="middle" fontFamily={FONTS.dela} fontSize={(p.photo ? 42 : 76) * Math.min(1, 3 / len)} letterSpacing="-0.02em" fill={print}>
          {p.number}
        </text>
        {!p.photo && (
          <text x={0} y={184} textAnchor="middle" fontFamily={FONTS.chakra} fontWeight={700} fontSize={19} letterSpacing="0.12em" fill={print}>
            {p.length.toUpperCase()}
          </text>
        )}
        <line x1={-84} x2={84} y1={213} y2={213} stroke={print} strokeWidth={4} strokeDasharray="10 9" />
        {/* the barcode is the episode's waveform */}
        {Array.from({ length: 19 }, (_, i) => {
          const env = Math.sin(((i + 1) / 20) * Math.PI);
          const h = 14 + env * (22 + rand(i * 4.7 + 2) * 58);
          return <rect key={i} x={-85 + i * 9.2} y={286 - h / 2} width={i % 3 === 1 ? 6 : 4} height={h} fill={print} />;
        })}
      </g>
    </g>
  );
}

export default function NewEpisodeBanner(p: P) {
  const { width: W, height: H } = p;
  const dark = isDark(p.background);
  const stacked = W / H < 1.3;
  const strip = W / H > 3;
  const pad = stacked ? W * 0.075 : Math.max(W * 0.05, H * 0.1);

  // Hero geometry: the drawing is 560 units tall from the rail down.
  const railY = stacked ? H * 0.055 : strip ? H * 0.06 : H * 0.085;
  const k = stacked ? (H * 0.455) / 560 : (H * (strip ? 0.9 : 0.83)) / 560;
  const cx = stacked ? W / 2 : strip ? W * 0.76 : W * 0.755;

  const colW = stacked ? W - pad * 2 : cx - 215 * k - pad - (strip ? 40 : 0) * k;
  // Dela is wide: size from the longest word so it always fits the column.
  const words = p.headline.split(' ');
  const longest = Math.max(...words.map((w) => w.length));
  const wide = p.font === 'dela' || p.font === 'unbounded' || p.font === 'syne' ? 0.74 : 0.62;
  const head = Math.min(stacked ? H * 0.084 : H * (strip ? 0.2 : 0.148), colW / (longest * wide), stacked ? 999 : (colW * (strip ? 2.0 : 2.9)) / (p.headline.length * wide));
  const small = stacked ? H * 0.021 : Math.max(H * (strip ? 0.05 : 0.031), 13);

  // Coats fill the rail outwards from the hero.
  const gap = 215;
  const step = 66;
  const right = Math.ceil((W - cx) / k / step) + 1;
  const left = stacked ? right : Math.max(1, Math.floor(((strip ? 0.16 : 0.13) * W) / k / step));
  const coats = [
    ...Array.from({ length: Math.max(0, right - 2) }, (_, i) => ({ x: gap + i * step, i: i + 1, dim: Math.min(0.85, i * 0.2) })),
    ...Array.from({ length: left }, (_, i) => ({ x: -gap - i * step, i: i + 21, dim: Math.min(0.9, 0.1 + i * (stacked ? 0.2 : 0.3)) })),
  ].sort((a, b) => Math.abs(b.x) - Math.abs(a.x));
  const beam = (x: number, a: number, w: number, c: string, o: number) => {
    const tip = cx + x * k;
    const drift = Math.tan((a * Math.PI) / 180) * H * 1.2;
    return <polygon points={`${tip - 6 * k},${-20} ${tip + 6 * k},${-20} ${tip + drift + w * k},${H * 1.2} ${tip + drift - w * k},${H * 1.2}`} fill={c} opacity={o} />;
  };

  return (
    <div style={{ width: W, height: H, position: 'relative', overflow: 'hidden', color: p.textColor, fontFamily: FONTS.familjen }}>
      <Backdrop
        base={p.background}
        grid={false}
        lift={dark ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.5)'}
        glows={
          dark
            ? [
                { x: cx, y: railY + 260 * k, size: 1150 * k, color: hexA(p.accent, 0.75), opacity: 0.75 },
                { x: cx + 160 * k, y: H, size: 900 * k, color: hexA(p.accent2, 0.6), opacity: 0.6 },
                { x: 0, y: H, size: W * 0.6, color: hexA(p.accent, 0.35), opacity: 0.6 },
              ]
            : []
        }
        grain={0}
        vignette={0}
      />
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <linearGradient id="ne-wood" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={shade(p.accent, 0.55)} />
            <stop offset="1" stopColor={p.accent} />
          </linearGradient>
          <linearGradient id="ne-band" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor={shade(p.accent2, -0.12)} />
            <stop offset="0.5" stopColor={shade(p.accent2, 0.3)} />
            <stop offset="1" stopColor={shade(p.accent2, -0.2)} />
          </linearGradient>
          <linearGradient id="ne-cup" x1="0" y1="0" x2="0.4" y2="1">
            <stop offset="0" stopColor={shade(p.accent2, 0.35)} />
            <stop offset="0.6" stopColor={p.accent2} />
            <stop offset="1" stopColor={shade(p.accent2, -0.3)} />
          </linearGradient>
          <linearGradient id="ne-rail" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={dark ? '#F3E3FF' : shade(p.textColor, 0.35)} />
            <stop offset="0.45" stopColor={dark ? '#8C62B0' : p.textColor} />
            <stop offset="1" stopColor={dark ? '#2A0B40' : p.textColor} />
          </linearGradient>
          <linearGradient id="ne-fade" x1="0" x2="1" y1="0" y2="0">
            {stacked ? (
              <stop offset="0" stopColor="#fff" />
            ) : (
              <>
                <stop offset={(cx - 215 * k - W * (strip ? 0.17 : 0.13)) / W} stopColor="#000" />
                <stop offset={(cx - 200 * k) / W} stopColor="#fff" />
              </>
            )}
          </linearGradient>
          <mask id="ne-mask">
            <rect width={W} height={H} fill="url(#ne-fade)" />
          </mask>
          <filter id="ne-soft" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation={16 * k} />
          </filter>
        </defs>
        {!dark && <circle cx={cx} cy={railY + 290 * k} r={300 * k} fill={p.accent2} style={{ mixBlendMode: 'multiply' }} />}
        {dark && (
          <g filter="url(#ne-soft)" style={{ mixBlendMode: 'screen' }}>
            {beam(-90, 12, 150, p.accent, 0.5)}
            {beam(120, -14, 170, p.accent2, 0.42)}
            {beam(330, -4, 90, p.accent, 0.4)}
          </g>
        )}
        <g mask="url(#ne-mask)">
          <rect x={0} y={railY - 9 * k} width={W} height={18 * k} fill="url(#ne-rail)" />
          <g transform={`translate(${cx} ${railY}) scale(${k})`}>
            {coats.map((c) => (
              <Coat key={c.i} x={c.x} i={c.i} dim={c.dim} p={p} />
            ))}
          </g>
        </g>
        {/* mirror-ball spots */}
        {Array.from({ length: 26 }, (_, i) => {
          const x = rand(i * 2.9 + 4) * W;
          const y = rand(i * 6.1 + 1) * H;
          const r = (3 + rand(i * 8.3) * 7) * k;
          return <ellipse key={i} cx={x} cy={y} rx={r * 1.5} ry={r} transform={`rotate(-20 ${x} ${y})`} fill={i % 3 ? p.accent : p.accent2} opacity={(dark ? 0.35 : 0.22) * (0.4 + rand(i * 3.3) * 0.6)} />;
        })}
        {/* the lit hanger, glowing off the dark coats */}
        {dark && <ellipse cx={cx} cy={railY + 280 * k} rx={190 * k} ry={230 * k} fill={p.accent} opacity={0.5} filter="url(#ne-soft)" />}
        <g transform={`translate(${cx} ${railY}) scale(${k})`}>
          <Hero p={p} />
        </g>
        {stacked && <rect x={0} y={H * 0.5} width={W} height={H * 0.5} fill="url(#ne-floor)" />}
        <defs>
          <linearGradient id="ne-floor" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor={p.background} stopOpacity="0" />
            <stop offset="0.28" stopColor={p.background} stopOpacity="0.92" />
            <stop offset="1" stopColor={p.background} />
          </linearGradient>
        </defs>
      </svg>

      <div
        style={{
          position: 'absolute',
          left: pad,
          width: colW,
          ...(stacked ? { bottom: pad } : { top: 0, bottom: 0, display: 'flex', flexDirection: 'column' as const, justifyContent: 'center' }),
        }}
      >
        <div style={{ fontFamily: FONTS.chakra, fontWeight: 700, fontSize: small, letterSpacing: '0.16em', textTransform: 'uppercase', color: dark ? mixHex(p.accent2, p.textColor, 0.25) : p.textColor, display: 'flex', alignItems: 'center', gap: small * 0.7, whiteSpace: 'nowrap' }}>
          <span style={{ width: small * 0.62, height: small * 0.62, borderRadius: '50%', background: p.accent2, boxShadow: dark ? `0 0 ${small}px ${p.accent2}` : undefined, flex: 'none' }} />
          {p.eyebrow}
        </div>
        <div style={{ ...displayFace(p.font), fontSize: head, lineHeight: 1.04, letterSpacing: '-0.02em', marginTop: small * 0.8, textWrap: 'balance' }}>
          {words.map((w, i) => {
            const hot = p.highlight && w.toLowerCase().replace(/[^\p{L}\p{N}']/gu, '') === p.highlight.trim().toLowerCase();
            return (
              <span key={i} style={hot ? { color: p.accent2, textShadow: dark ? `${head * 0.05}px ${head * 0.05}px 0 ${shade(p.accent, -0.35)}` : undefined } : undefined}>
                {w}{' '}
              </span>
            );
          })}
        </div>
        {!strip && p.body && <div style={{ fontSize: small * 1.22, lineHeight: 1.42, opacity: 0.86, marginTop: small * 0.9, maxWidth: small * 30, textWrap: 'balance' }}>{p.body}</div>}
        {(p.cta || strip) && (
          <div style={{ display: 'flex', alignItems: 'center', gap: small * 1.1, marginTop: small * (strip ? 1 : 1.5) }}>
            {p.cta && (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: small * 0.7, padding: `${small * 0.72}px ${small * 1.4}px ${small * 0.72}px ${small * 1.1}px`, background: dark ? p.textColor : p.textColor, color: dark ? p.background : p.background, fontWeight: 700, fontSize: small * 1.1, whiteSpace: 'nowrap', borderRadius: small * 0.35, boxShadow: `${small * 0.35}px ${small * 0.35}px 0 ${p.accent2}` }}>
                <svg width={small * 0.95} height={small * 1.05} viewBox="0 0 18 20">
                  <path d="M2,1.5 L17,10 L2,18.5 Z" fill="currentColor" stroke="currentColor" strokeWidth={2} strokeLinejoin="round" />
                </svg>
                {p.cta}
              </span>
            )}
            {/* mini player: waveform + length */}
            <svg width={small * 7} height={small * 1.9} viewBox="0 0 140 38" style={{ flex: 'none' }}>
              {Array.from({ length: 20 }, (_, i) => {
                const h = mix(8, 36, rand(i * 3.7 + 9) * Math.sin(((i + 1) / 21) * Math.PI) ** 0.5);
                return <rect key={i} x={i * 7} y={19 - h / 2} width={4} height={h} rx={2} fill={i < 6 ? p.accent2 : p.textColor} opacity={i < 6 ? 1 : 0.45} />;
              })}
            </svg>
            <span style={{ fontFamily: FONTS.chakra, fontWeight: 700, fontSize: small * 0.95, letterSpacing: '0.06em', whiteSpace: 'nowrap', opacity: 0.85 }}>{p.length}</span>
          </div>
        )}
      </div>
      {/* grain and vignette over the art, under nothing */}
      <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', background: dark ? 'radial-gradient(ellipse 90% 90% at 50% 50%, transparent 55%, rgba(4,0,10,0.55) 100%)' : undefined }} />
    </div>
  );
}

function mixHex(a: string, b: string, t: number) {
  const ch = (h: string, s: number) => parseInt(h.slice(s, s + 2), 16);
  return `#${[1, 3, 5].map((s) => Math.round(mix(ch(a, s), ch(b, s), t)).toString(16).padStart(2, '0')).join('')}`;
}
