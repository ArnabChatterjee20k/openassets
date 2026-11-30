import type { ReactNode } from 'react';
import { BellSlashIcon, CoffeeIcon, ReceiptIcon, UserIcon } from '@phosphor-icons/react/ssr';
import { z } from 'zod';
import { color, font, image, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, BannerSize } from '@/lib/types';
import { Backdrop, displayFace, hexA, rand } from '@/kit';

export const meta: AssetMeta = {
  kind: 'banner',
  name: 'Auto-Sort Launch',
  description:
    'Launch banner for Kempt Auto-Sort: a Memphis tumble of envelopes curls through a squiggle arrow into four tidy HUD lanes (Humans, Receipts, Newsletters, Pitches) beside a bold headline.',
  tags: ['launch', 'hero', 'social', 'email', 'memphis', 'product'],
};

export const schema = z.object({
  eyebrow: text().default('new · auto-sort 2.0'),
  headline: text().default('Mail that sorts itself.'),
  highlight: text('Highlighted words').default('sorts itself'),
  body: textarea().default('Receipts file themselves, newsletters wait for your 8 am digest and cold pitches stay muted. Open Kempt to an inbox that is already tidy.'),
  cta: text('Button (empty to hide)').default('Get Kempt free'),
  lane1: text('Lane 1').default('Humans'),
  lane1Note: text('Lane 1 rule').default('pinned to top'),
  lane1Count: text('Lane 1 count').default('3'),
  lane2: text('Lane 2').default('Receipts'),
  lane2Note: text('Lane 2 rule').default('filed'),
  lane2Count: text('Lane 2 count').default('14'),
  lane3: text('Lane 3').default('Newsletters'),
  lane3Note: text('Lane 3 rule').default('8:00 digest'),
  lane3Count: text('Lane 3 count').default('8'),
  lane4: text('Lane 4').default('Pitches'),
  lane4Note: text('Lane 4 rule').default('muted'),
  lane4Count: text('Lane 4 count').default('27'),
  badge: text('Badge (empty to hide)').default('0'),
  font: font('Headline font').default('chakra'),
  background: color().default('#FFF6E9'),
  surface: color('Cards').default('#FFE3D3'),
  ink: color('Ink').default('#1A1A2E'),
  accent: color().default('#FF6F91'),
  accent2: color('Second color').default('#00B3A4'),
  pop: color('Pop').default('#FFC93C'),
  logo: image('Logo (optional)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  riso: { background: '#F4EFE6', surface: '#EAE2D3', ink: '#1F2A6B', accent: '#FF48B0', accent2: '#0078BF', pop: '#FFE800' },
  bauhaus: { font: 'archivo', background: '#F2EBDD', surface: '#E4D9C4', ink: '#111111', accent: '#D9381E', accent2: '#1D4E9E', pop: '#F2B90F', headline: 'Inbox, kempt.', highlight: 'kempt' },
  acid: { background: '#0B0B0B', surface: '#1A1A1A', ink: '#F0FFE0', accent: '#C6FF00', accent2: '#FF00E5', pop: '#00F0FF', eyebrow: 'beta · now open', cta: 'Join the beta' },
  candy: { font: 'fredoka', background: '#FDF3F8', surface: '#F7DDEB', ink: '#3A1F4A', accent: '#FF7EB6', accent2: '#8A7BFF', pop: '#4FD1C5', headline: 'Your inbox, tidied while you sleep.', highlight: 'tidied' },
  minimal: { eyebrow: 'kempt mail', cta: '', badge: '' },
};

type P = z.infer<typeof schema> & BannerSize;

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 120;
};

/** A tilted envelope chip: the "mess" before Kempt sorts it. */
function Envelope({ x, y, w, rot, fill, p }: { x: number; y: number; w: number; rot: number; fill: string; p: P }) {
  const h = w * 0.66;
  const bw = Math.max(1.5, w * 0.045);
  return (
    <div
      style={{
        position: 'absolute',
        left: x - w / 2,
        top: y - h / 2,
        width: w,
        height: h,
        rotate: `${rot}deg`,
        background: fill,
        border: `${bw}px solid ${p.ink}`,
        borderRadius: w * 0.08,
        boxShadow: `${w * 0.06}px ${w * 0.06}px 0 ${p.ink}`,
      }}
    >
      <svg viewBox="0 0 100 66" width="100%" height="100%" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0 }}>
        <path d="M2 4 L50 38 L98 4" fill="none" stroke={p.ink} strokeWidth={bw * (100 / w)} strokeLinejoin="round" />
      </svg>
    </div>
  );
}

/** One sorted lane: coloured tab with a glyph, label + rule, count on the right. */
function Lane({ x, y, w, h, label, note, count, tint, glyph, p }: { x: number; y: number; w: number; h: number; label: string; note: string; count: string; tint: string; glyph: ReactNode; p: P }) {
  const bw = Math.max(1.5, h * 0.045);
  const card = isDark(p.background) ? p.surface : '#FFFDF8';
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: w,
        height: h,
        display: 'flex',
        alignItems: 'center',
        background: card,
        border: `${bw}px solid ${p.ink}`,
        borderRadius: h * 0.22,
        boxShadow: `${h * 0.1}px ${h * 0.1}px 0 ${p.ink}`,
        overflow: 'hidden',
      }}
    >
      <div style={{ width: h * 1.05, alignSelf: 'stretch', background: tint, borderRight: `${bw}px solid ${p.ink}`, display: 'grid', placeItems: 'center', flex: 'none' }}>{glyph}</div>
      <div style={{ flex: 1, minWidth: 0, paddingLeft: h * 0.28, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: h * 0.02 }}>
        <div style={{ fontFamily: FONTS.sora, fontWeight: 600, fontSize: h * 0.3, color: p.ink, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', lineHeight: 1.1 }}>{label}</div>
        <div style={{ fontFamily: FONTS.majormono, fontSize: h * 0.21, color: hexA(p.ink, 0.78), whiteSpace: 'nowrap', textTransform: 'lowercase', lineHeight: 1.1 }}>→ {note}</div>
      </div>
      <div style={{ ...displayFace('chakra'), fontSize: h * 0.5, color: p.ink, paddingRight: h * 0.3, letterSpacing: '-0.02em', flex: 'none' }}>{count}</div>
    </div>
  );
}

/** Corner brackets: the HUD frame around the sorted block. */
function Brackets({ x, y, w, h, s, c, t }: { x: number; y: number; w: number; h: number; s: number; c: string; t: number }) {
  const d = (ax: number, ay: number, sx: number, sy: number) => `M${ax} ${ay + sy * s} L${ax} ${ay} L${ax + sx * s} ${ay}`;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1} height={1}>
      <path d={[d(x, y, 1, 1), d(x + w, y, -1, 1), d(x, y + h, 1, -1), d(x + w, y + h, -1, -1)].join(' ')} fill="none" stroke={c} strokeWidth={t} strokeLinecap="square" />
    </svg>
  );
}

/** The hero visual inside a box: mess → squiggle → lanes. */
function Visual({ x, y, w, h, p }: { x: number; y: number; w: number; h: number; p: P }) {
  const chaosW = Math.min(w * 0.3, h * 0.95);
  const gap = chaosW * 0.3;
  const lx = chaosW + gap;
  const lw = w - lx - h * 0.04;
  const laneH = Math.min((h * 0.8) / 4.6, lw * 0.21);
  const step = laneH * 1.22;
  const blockH = step * 3 + laneH;
  const ly = (h - blockH) / 2;
  const env = chaosW * 0.36;
  const fills = [p.accent, p.accent2, p.pop, p.surface, p.accent, p.pop, p.accent2];
  const iconC = p.ink;
  const gs = laneH * 0.48;
  const lanes = [
    { label: p.lane1, note: p.lane1Note, count: p.lane1Count, tint: p.accent, glyph: <UserIcon size={gs} weight="fill" color={iconC} /> },
    { label: p.lane2, note: p.lane2Note, count: p.lane2Count, tint: p.pop, glyph: <ReceiptIcon size={gs} weight="fill" color={iconC} /> },
    { label: p.lane3, note: p.lane3Note, count: p.lane3Count, tint: p.accent2, glyph: <CoffeeIcon size={gs} weight="fill" color={iconC} /> },
    { label: p.lane4, note: p.lane4Note, count: p.lane4Count, tint: p.surface, glyph: <BellSlashIcon size={gs} weight="fill" color={iconC} /> },
  ];
  // Squiggle arrow: three curls that relax into a straight run toward the lanes.
  const ax0 = chaosW * 0.72;
  const ay = h * 0.5;
  const ax1 = lx - laneH * 0.35;
  const r = Math.min(gap * 0.22, h * 0.05);
  const pts: string[] = [];
  for (let i = 0; i <= 90; i++) {
    const t = i / 90;
    const a = t * Math.PI * 6;
    const rr = r * (1 - t * 0.6);
    pts.push(`${(ax0 + t * (ax1 - ax0) * 0.7 - Math.sin(a) * rr).toFixed(1)},${(ay - (1 - Math.cos(a)) * rr).toFixed(1)}`);
  }
  pts.push(`${ax1.toFixed(1)},${ay.toFixed(1)}`);
  const sw = Math.max(2, laneH * 0.07);
  const hd = laneH * 0.22;
  const badgeR = Math.min(chaosW * 0.2, h * 0.12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h }}>
      {/* the mess */}
      {Array.from({ length: 7 }, (_, i) => {
        const ex = chaosW * (0.18 + rand(i * 3.3 + 1) * 0.6);
        const ey = h * 0.5 + (rand(i * 5.1 + 2) - 0.5) * Math.min(h * 0.62, chaosW * 1.1);
        return <Envelope key={i} x={ex} y={ey} w={env * (0.7 + rand(i * 2.7) * 0.4)} rot={(rand(i * 9.2) - 0.5) * 70} fill={fills[i]} p={p} />;
      })}
      <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1} height={1}>
        <polyline points={pts.join(' ')} fill="none" stroke={p.ink} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
        <path d={`M${ax1 - hd} ${ay - hd} L${ax1} ${ay} L${ax1 - hd} ${ay + hd}`} fill="none" stroke={p.ink} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {/* the order */}
      <Brackets x={lx - laneH * 0.22} y={ly - laneH * 0.22} w={lw + laneH * 0.44} h={blockH + laneH * 0.44} s={laneH * 0.32} c={p.accent2} t={Math.max(2, laneH * 0.06)} />
      <div style={{ position: 'absolute', left: lx, top: ly - laneH * 0.22 - laneH * 0.48, fontFamily: FONTS.majormono, fontSize: laneH * 0.2, color: p.ink, letterSpacing: '0.08em', whiteSpace: 'nowrap' }}>
        auto-sort <span style={{ color: p.accent }}>●</span> live
      </div>
      {lanes.map((l, i) => (
        <Lane key={i} x={lx} y={ly + i * step} w={lw} h={laneH} {...l} p={p} />
      ))}
      {p.badge && (
        <div
          style={{
            position: 'absolute',
            left: chaosW * 0.5 - badgeR,
            top: Math.min(h - badgeR * 2.1, h * 0.5 + chaosW * 0.62),
            width: badgeR * 2,
            height: badgeR * 2,
            borderRadius: '50%',
            background: p.pop,
            border: `${Math.max(2, badgeR * 0.06)}px solid ${p.ink}`,
            boxShadow: `${badgeR * 0.1}px ${badgeR * 0.1}px 0 ${p.ink}`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            rotate: '-10deg',
            color: '#1A1A2E',
          }}
        >
          <div style={{ ...displayFace('chakra'), fontSize: badgeR * 0.95, lineHeight: 0.9 }}>{p.badge}</div>
          <div style={{ fontFamily: FONTS.majormono, fontSize: badgeR * 0.24 }}>unread</div>
        </div>
      )}
    </div>
  );
}

/** Memphis confetti in the corners, kept clear of the copy. */
function Memphis({ W, H, p, stacked }: { W: number; H: number; p: P; stacked: boolean }) {
  const m = Math.min(W, H);
  const sw = Math.max(2, m * 0.008);
  return (
    <svg style={{ position: 'absolute', inset: 0 }} width={W} height={H}>
      <circle cx={0} cy={H} r={m * 0.2} fill={p.accent} opacity={0.9} />
      <circle cx={0} cy={H} r={m * 0.2} fill="none" stroke={p.ink} strokeWidth={sw} />
      <path
        opacity={stacked ? 0 : 1}
        d={`M${W - m * 0.42} ${m * 0.07} q${m * 0.04} ${-m * 0.05} ${m * 0.08} 0 t${m * 0.08} 0 t${m * 0.08} 0 t${m * 0.08} 0`}
        fill="none"
        stroke={p.accent2}
        strokeWidth={sw * 1.6}
        strokeLinecap="round"
      />
      <polygon points={`${W - m * 0.07},${H - m * 0.05} ${W - m * 0.15},${H - m * 0.05} ${W - m * 0.11},${H - m * 0.12}`} fill="none" stroke={p.ink} strokeWidth={sw} strokeLinejoin="round" />
      <circle cx={W - m * 0.04} cy={m * 0.16} r={m * 0.018} fill={p.pop} stroke={p.ink} strokeWidth={sw * 0.7} />
      {!stacked && <rect x={W * 0.46} y={H - m * 0.06} width={m * 0.12} height={m * 0.024} fill={p.pop} stroke={p.ink} strokeWidth={sw * 0.7} transform={`rotate(-12 ${W * 0.46} ${H - m * 0.06})`} />}
      {Array.from({ length: 8 }, (_, i) => {
        const cx = rand(i * 4.4 + 9) < 0.5 ? rand(i * 2.1) * W * 0.3 + W * 0.02 : W - rand(i * 3.7) * W * 0.12 - m * 0.03;
        const cy = rand(i * 6.6) < 0.5 ? rand(i * 1.9) * m * 0.08 + m * 0.02 : H - rand(i * 7.3) * m * 0.06 - m * 0.02;
        const a = rand(i * 8.8) * 180;
        return <line key={i} x1={cx} y1={cy} x2={cx + Math.cos(a) * m * 0.025} y2={cy + Math.sin(a) * m * 0.025} stroke={i % 2 ? p.ink : p.accent2} strokeWidth={sw} strokeLinecap="round" />;
      })}
    </svg>
  );
}

export default function AutoSortLaunch(p: P) {
  const { width: W, height: H } = p;
  const stacked = W / H < 1.3;
  const strip = W / H > 3;
  const dark = isDark(p.background);
  const pad = stacked ? W * 0.07 : Math.max(W * 0.05, H * 0.1);
  const colW = stacked ? W - pad * 2 : W * (strip ? 0.36 : 0.39);
  const head = stacked ? W * 0.082 : Math.min(H * (strip ? 0.14 : 0.115), colW * 0.125);
  const small = Math.max(head * 0.3, 13);

  const vis = stacked
    ? { x: pad, y: H * 0.07, w: W - pad * 2, h: H * 0.44 }
    : { x: pad + colW + W * 0.04, y: H * 0.12, w: W - (pad + colW + W * 0.04) - pad * 0.8, h: H * 0.76 };

  // Wrap the highlighted words in a marker swipe.
  const i = p.highlight ? p.headline.indexOf(p.highlight) : -1;
  const headline =
    i < 0 ? (
      p.headline
    ) : (
      <>
        {p.headline.slice(0, i)}
        <span style={{ position: 'relative', whiteSpace: 'nowrap' }}>
          <span style={{ position: 'absolute', left: '-0.06em', right: '-0.06em', bottom: '0.06em', height: '0.42em', background: p.accent, zIndex: -1, rotate: '-1.5deg', borderRadius: '0.06em' }} />
          {p.highlight}
        </span>
        {p.headline.slice(i + p.highlight.length)}
      </>
    );

  return (
    <div style={{ width: W, height: H, position: 'relative', overflow: 'hidden', color: p.ink, fontFamily: FONTS.sora }}>
      <Backdrop
        base={p.background}
        grid={{ opacity: dark ? 0.1 : 0.14, size: Math.round(Math.min(W, H) / 22), color: dark ? '255,255,255' : '26,26,46', fade: 0.95 }}
        lift={dark ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.5)'}
        glows={[]}
        grain={dark ? 0.06 : 0.035}
        vignette={dark ? 0.45 : 0.06}
      />
      <Memphis W={W} H={H} p={p} stacked={stacked} />
      <Visual {...vis} p={p} />

      <div
        style={{
          position: 'absolute',
          left: pad,
          width: colW,
          zIndex: 0,
          isolation: 'isolate',
          ...(stacked ? { top: H * 0.57, textAlign: 'center' as const } : { top: 0, bottom: 0, display: 'flex', flexDirection: 'column' as const, justifyContent: 'center' }),
        }}
      >
        {p.logo && <img src={p.logo} alt="" style={{ height: small * 2.2, marginBottom: small, objectFit: 'contain', alignSelf: stacked ? 'center' : 'flex-start' }} />}
        <div style={{ display: 'flex', justifyContent: stacked ? 'center' : 'flex-start' }}>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: small * 0.5,
              padding: `${small * 0.3}px ${small * 0.7}px`,
              border: `${Math.max(1.5, small * 0.1)}px solid ${p.ink}`,
              borderRadius: small * 0.3,
              background: dark ? p.surface : '#FFFDF8',
              fontFamily: FONTS.majormono,
              fontSize: small * 0.82,
              letterSpacing: '0.06em',
              textTransform: 'lowercase',
              boxShadow: `${small * 0.18}px ${small * 0.18}px 0 ${p.accent2}`,
            }}
          >
            <span style={{ width: small * 0.45, height: small * 0.45, borderRadius: '50%', background: p.accent }} />
            {p.eyebrow}
          </span>
        </div>
        <div style={{ ...displayFace(p.font), fontSize: head, lineHeight: 0.98, letterSpacing: '-0.025em', marginTop: small * 0.9, color: p.ink }}>{headline}</div>
        {!strip && <div style={{ fontSize: small * 1.05, lineHeight: 1.5, color: hexA(p.ink, 0.82), marginTop: small * 0.8, maxWidth: colW * 0.94, marginInline: stacked ? 'auto' : undefined }}>{p.body}</div>}
        {p.cta && (
          <div style={{ display: 'flex', justifyContent: stacked ? 'center' : 'flex-start', marginTop: small * (strip ? 0.8 : 1.3) }}>
            <span
              style={{
                padding: `${small * 0.62}px ${small * 1.2}px`,
                borderRadius: small * 0.35,
                fontWeight: 600,
                fontSize: small * 0.95,
                color: dark ? p.background : '#FFF6E9',
                background: p.ink,
                boxShadow: `${small * 0.25}px ${small * 0.25}px 0 ${p.accent}`,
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
