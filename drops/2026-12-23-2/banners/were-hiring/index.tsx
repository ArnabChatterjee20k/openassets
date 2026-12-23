import { z } from 'zod';
import { color, font, image, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, BannerSize } from '@/lib/types';
import { Backdrop, displayFace, hexA, rand } from '@/kit';

export const meta: AssetMeta = {
  kind: 'banner',
  name: "We're Hiring",
  description: 'Recruiting banner: a sculpted serif "We’re hiring." beside a big citrus-slice seal with rim text and stacked role tickets with hard ink shadows.',
  tags: ['hiring', 'careers', 'recruiting', 'social', 'jobs'],
};

export const schema = z.object({
  eyebrow: text().default('Pomelo careers · Spring 2027'),
  line1: text('Headline line 1').default('We’re'),
  line2: text('Headline line 2 (accent)').default('hiring.'),
  body: text('Supporting line').default('24 roles, one very good team. Lisbon or remote.'),
  cta: text('Button (empty to hide)').default('See open roles'),
  url: text('URL').default('pomelo.work/careers'),
  seal: text('Seal rim text').default('NOW HIRING · 24 ROLES · '),
  role1: text('Role 1').default('Senior iOS Engineer'),
  meta1: text('Role 1 details').default('Engineering · €78–95k'),
  role2: text('Role 2').default('Product Designer'),
  meta2: text('Role 2 details').default('Design Studio · €62–76k'),
  role3: text('Role 3').default('Customer Success Lead'),
  meta3: text('Role 3 details').default('Lisbon / Remote · €55–68k'),
  font: font('Headline font').default('gloock'),
  background: color().default('#FFF8E1'),
  surface: color('Tickets').default('#FFE9A8'),
  ink: color('Ink').default('#1C2B1A'),
  accent: color('Citrus').default('#FF7A00'),
  accent2: color('Leaf').default('#2BB24C'),
  pop: color('Pop').default('#FF3D7F'),
  logo: image('Logo (optional)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'mid-century': { background: '#F4E9D8', surface: '#E6D3B3', ink: '#2E2A24', accent: '#D96C3D', accent2: '#2C7873', pop: '#E9B44C' },
  memphis: { background: '#FFF6E9', surface: '#FFE3D3', ink: '#1A1A2E', accent: '#FF6F91', accent2: '#00B3A4', pop: '#FFC93C', font: 'syne', line2: 'hiring!' },
  'ink-gold': { background: '#0D0D0F', surface: '#1C1C20', ink: '#F3EDE2', accent: '#C9A45C', accent2: '#6E6A62', pop: '#E8D9B5', line1: 'Join the', line2: 'team.' },
  engineering: { eyebrow: 'Pomelo engineering · 9 roles', line1: 'Ship with', line2: 'us.', seal: 'ENGINEERING · 9 OPEN ROLES · ', role2: 'Staff Backend Engineer', meta2: 'Platform · €95–115k', role3: 'Android Engineer', meta3: 'Mobile Guild · €70–88k' },
};

type P = z.infer<typeof schema> & BannerSize;

/** The citrus seal: rind ring carrying rim text, pith ring, fruit segments. */
function Seal({ cx, cy, r, p, rot = -14, id }: { cx: number; cy: number; r: number; p: P; rot?: number; id: string }) {
  const seg = 10;
  const rimW = r * 0.2;
  const inner = r - rimW - r * 0.05;
  const textR = r - rimW / 2;
  const fs = rimW * 0.5;
  // Repeat the rim text until it fills the circumference.
  const circ = 2 * Math.PI * textR;
  const unit = Math.max(1, p.seal.length) * fs * 0.66;
  const rim = p.seal.repeat(Math.max(1, Math.round(circ / unit)));
  const sh = r * 0.05;
  return (
    <svg style={{ position: 'absolute', left: cx - r - sh * 2, top: cy - r - sh * 2, overflow: 'visible' }} width={(r + sh * 2) * 2} height={(r + sh * 2) * 2}>
      <defs>
        <path id={`${id}-rim`} d={`M ${r + sh * 2 - textR} ${r + sh * 2} a ${textR} ${textR} 0 1 1 ${textR * 2} 0 a ${textR} ${textR} 0 1 1 ${-textR * 2} 0`} />
      </defs>
      <g transform={`rotate(${rot} ${r + sh * 2} ${r + sh * 2})`}>
        <circle cx={r + sh * 2 + sh} cy={r + sh * 2 + sh} r={r} fill={p.ink} />
        <circle cx={r + sh * 2} cy={r + sh * 2} r={r} fill={p.accent} stroke={p.ink} strokeWidth={Math.max(2, r * 0.012)} />
        <circle cx={r + sh * 2} cy={r + sh * 2} r={r - rimW} fill={p.background} />
        {Array.from({ length: seg }, (_, i) => {
          const a0 = (i / seg) * Math.PI * 2 + 0.05;
          const a1 = ((i + 1) / seg) * Math.PI * 2 - 0.05;
          const c = r + sh * 2;
          const g = r * 0.045; // gap from centre
          const pt = (a: number, rr: number) => `${c + Math.cos(a) * rr} ${c + Math.sin(a) * rr}`;
          const mid = (a0 + a1) / 2;
          return (
            <path
              key={i}
              d={`M ${c + Math.cos(mid) * g} ${c + Math.sin(mid) * g} L ${pt(a0, inner)} A ${inner} ${inner} 0 0 1 ${pt(a1, inner)} Z`}
              fill={p.accent}
              stroke={p.background}
              strokeWidth={r * 0.035}
              strokeLinejoin="round"
            />
          );
        })}
        {/* juice highlights on a few segments */}
        {Array.from({ length: seg }, (_, i) => {
          const a = ((i + 0.5) / seg) * Math.PI * 2;
          const c = r + sh * 2;
          return <ellipse key={i} cx={c + Math.cos(a) * inner * 0.62} cy={c + Math.sin(a) * inner * 0.62} rx={inner * 0.05} ry={inner * 0.12} transform={`rotate(${(a * 180) / Math.PI + 90} ${c + Math.cos(a) * inner * 0.62} ${c + Math.sin(a) * inner * 0.62})`} fill={hexA('#FFFFFF', 0.35)} />;
        })}
        <circle cx={r + sh * 2} cy={r + sh * 2} r={r * 0.07} fill={p.background} />
        <text fontFamily={FONTS.spacemono} fontWeight={700} fontSize={fs} fill={p.background} dominantBaseline="central">
          <textPath href={`#${id}-rim`} textLength={circ * 0.985} lengthAdjust="spacing">
            {rim}
          </textPath>
        </text>
      </g>
    </svg>
  );
}

function Leaf({ x, y, s, rot, p }: { x: number; y: number; s: number; rot: number; p: P }) {
  return (
    <svg style={{ position: 'absolute', left: x - s, top: y - s, overflow: 'visible' }} width={s * 2} height={s * 2} viewBox="-1 -1 2 2">
      <g transform={`rotate(${rot})`}>
        <path d="M -0.95 0 C -0.5 -0.62 0.45 -0.6 0.95 0 C 0.45 0.6 -0.5 0.62 -0.95 0 Z" fill={p.ink} transform="translate(0.06 0.06)" />
        <path d="M -0.95 0 C -0.5 -0.62 0.45 -0.6 0.95 0 C 0.45 0.6 -0.5 0.62 -0.95 0 Z" fill={p.accent2} stroke={p.ink} strokeWidth={0.04} />
        <path d="M -0.8 0 Q 0 -0.06 0.8 0" stroke={p.ink} strokeWidth={0.04} fill="none" opacity={0.6} />
      </g>
    </svg>
  );
}

/** A role ticket with a hard ink offset shadow. Anchored by its right edge so long titles can't overflow. */
function Ticket({ right, left, top, w, s, title, sub, rot, p, isNew }: { right?: number; left?: number; top: number; w: number; s: number; title: string; sub: string; rot: number; p: P; isNew?: boolean }) {
  if (!title) return null;
  return (
    <div
      style={{
        position: 'absolute',
        right,
        left,
        top,
        width: w,
        rotate: `${rot}deg`,
        padding: `${s * 0.75}px ${s * 0.95}px`,
        background: p.surface,
        border: `${Math.max(2, s * 0.09)}px solid ${p.ink}`,
        borderRadius: s * 0.5,
        boxShadow: `${s * 0.32}px ${s * 0.32}px 0 ${p.ink}`,
        color: p.ink,
        boxSizing: 'border-box',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: s * 0.4, fontFamily: FONTS.spacemono, fontSize: s * 0.56, letterSpacing: '0.12em', textTransform: 'uppercase', whiteSpace: 'nowrap', overflow: 'hidden' }}>
        <span style={{ width: s * 0.42, height: s * 0.42, borderRadius: '50%', background: p.accent2, flex: 'none', border: `${Math.max(1, s * 0.05)}px solid ${p.ink}` }} />
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{sub}</span>
        {isNew && <span style={{ marginLeft: 'auto', padding: `${s * 0.08}px ${s * 0.3}px`, borderRadius: 99, background: p.pop, color: '#FFF8F0', fontWeight: 700, flex: 'none' }}>New</span>}
      </div>
      <div style={{ fontFamily: FONTS.syne, fontWeight: 700, fontSize: s, lineHeight: 1.1, marginTop: s * 0.3, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', letterSpacing: '-0.01em' }}>{title}</div>
    </div>
  );
}

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 140;
};

export default function WereHiring(p: P) {
  const { width: W, height: H } = p;
  const square = W / H < 1.3;
  const strip = W / H > 3;
  const dark = isDark(p.background);

  const pad = square ? W * 0.08 : strip ? H * 0.14 : Math.max(W * 0.06, H * 0.1);
  const colW = square ? W - pad * 2 : strip ? W * 0.4 : W * 0.44;
  const longest = Math.max(p.line1.length, p.line2.length, 4);
  // Wide faces (Syne, Unbounded…) need a smaller size per character than Gloock.
  const perChar = p.font === 'gloock' || p.font === 'instrument' || p.font === 'bodoni' ? 1.7 : 1.3;
  const head = Math.min(square ? W * 0.14 : strip ? H * 0.27 : H * 0.2, (colW / longest) * perChar);
  const small = Math.max(square ? W * 0.022 : strip ? H * 0.06 : H * 0.032, 14);

  // Hero placement per layout.
  const seal = square
    ? { cx: W * 0.84, cy: H * 0.9, r: W * 0.27 }
    : strip
      ? { cx: W - pad - H * 0.4, cy: H * 0.5, r: H * 0.4 }
      : { cx: W * 0.78, cy: H * 0.37, r: Math.min(H * 0.27, W * 0.15) };
  const tk = square ? W * 0.03 : strip ? H * 0.075 : Math.min(H * 0.04, W * 0.023);
  // Tickets never reach into the copy column.
  const tw = square || strip ? tk * 17.5 : Math.min(tk * 17.5, W - pad * 2 - colW - W * 0.06);
  const gap = tk * 3.6;

  const tickets = square
    ? [
        { left: pad, top: H * 0.6, rot: -2.5, t: p.role1, s: p.meta1, isNew: true },
        { left: pad + W * 0.05, top: H * 0.6 + gap, rot: 1.5, t: p.role2, s: p.meta2 },
        { left: pad - W * 0.01, top: H * 0.6 + gap * 2, rot: -1, t: p.role3, s: p.meta3 },
      ]
    : strip
      ? [{ right: W - (seal.cx - seal.r - H * 0.06), top: H * 0.5 - tk * 1.5, rot: -2.5, t: p.role1, s: p.meta1, isNew: true }]
      : [
          { right: pad + W * 0.04, top: seal.cy + seal.r * 0.3, rot: -3, t: p.role1, s: p.meta1, isNew: true },
          { right: pad - W * 0.005, top: seal.cy + seal.r * 0.3 + gap, rot: 2, t: p.role2, s: p.meta2 },
          { right: pad + W * 0.025, top: seal.cy + seal.r * 0.3 + gap * 2, rot: -1.2, t: p.role3, s: p.meta3 },
        ];

  const dots = Array.from({ length: 14 }, (_, i) => ({
    x: (square ? 0.45 : strip ? 0.42 : 0.5) * W + rand(i * 4.1) * W * (square ? 0.5 : 0.48),
    y: rand(i * 7.3 + 2) * H,
    s: (0.3 + rand(i * 2.7) * 0.7) * small * 0.7,
    c: [p.accent, p.accent2, p.pop][i % 3],
  }));

  return (
    <div style={{ width: W, height: H, position: 'relative', overflow: 'hidden', color: p.ink, fontFamily: FONTS.syne }}>
      <Backdrop
        base={p.background}
        grid={{ opacity: dark ? 0.08 : 0.13, size: Math.round(Math.min(W, H) / 24), color: dark ? '255,255,255' : '28,43,26', fade: 0.9 }}
        lift={dark ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.7)'}
        glows={[]}
        grain={dark ? 0.06 : 0.04}
        vignette={dark ? 0.5 : 0.06}
      />
      {/* sun disc behind the seal: second paper layer */}
      <div style={{ position: 'absolute', left: seal.cx - seal.r * 1.42, top: seal.cy - seal.r * 1.42, width: seal.r * 2.84, height: seal.r * 2.84, borderRadius: '50%', background: p.surface, opacity: dark ? 0.6 : 0.9 }} />
      {dots.map((d, i) => (
        <div key={i} style={{ position: 'absolute', left: d.x, top: d.y, width: d.s, height: d.s, borderRadius: i % 4 === 0 ? 2 : '50%', background: d.c, rotate: `${i * 23}deg`, opacity: 0.85 }} />
      ))}
      <Leaf x={seal.cx - seal.r * 0.78} y={seal.cy - seal.r * 0.92} s={seal.r * 0.34} rot={-140} p={p} />
      <Leaf x={seal.cx - seal.r * 0.38} y={seal.cy - seal.r * 1.08} s={seal.r * 0.26} rot={-100} p={p} />
      <Seal cx={seal.cx} cy={seal.cy} r={seal.r} p={p} id={`seal-${W}x${H}`} />
      {/* pop spark */}
      <svg style={{ position: 'absolute', left: seal.cx + seal.r * 0.72, top: seal.cy - seal.r * 1.05, overflow: 'visible' }} width={seal.r * 0.3} height={seal.r * 0.3} viewBox="-1 -1 2 2">
        <path d="M0 -1 C0.1 -0.2 0.2 -0.1 1 0 C0.2 0.1 0.1 0.2 0 1 C-0.1 0.2 -0.2 0.1 -1 0 C-0.2 -0.1 -0.1 -0.2 0 -1 Z" fill={p.pop} stroke={p.ink} strokeWidth={0.06} />
      </svg>
      {tickets.map((t, i) => (
        <Ticket key={i} right={'right' in t ? t.right : undefined} left={'left' in t ? t.left : undefined} top={t.top} w={tw} s={tk} title={t.t} sub={t.s} rot={t.rot} p={p} isNew={t.isNew} />
      ))}

      {/* copy column */}
      <div
        style={{
          position: 'absolute',
          left: pad,
          width: colW,
          ...(square ? { top: pad } : { top: 0, bottom: 0, display: 'flex', flexDirection: 'column' as const, justifyContent: 'center' }),
        }}
      >
        {p.logo && <img src={p.logo} alt="" style={{ height: small * 2.2, marginBottom: small, objectFit: 'contain', alignSelf: 'flex-start' }} />}
        <div style={{ fontFamily: FONTS.spacemono, fontSize: small * 0.82, letterSpacing: '0.24em', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: small * 0.5 }}>
          <span style={{ width: small * 0.55, height: small * 0.55, borderRadius: '50%', background: p.accent2, border: `2px solid ${p.ink}` }} />
          {p.eyebrow}
        </div>
        <div style={{ ...displayFace(p.font), fontSize: head, lineHeight: 0.92, letterSpacing: '-0.03em', marginTop: small * 0.7 }}>
          <div>{p.line1}</div>
          <div style={{ color: p.accent, textShadow: `${head * 0.04}px ${head * 0.04}px 0 ${p.ink}` }}>{p.line2}</div>
        </div>
        {!strip && p.body && <div style={{ fontSize: small * 1.15, lineHeight: 1.35, marginTop: small * 0.9, maxWidth: colW * 0.92, fontWeight: 400 }}>{p.body}</div>}
        {p.cta && (
          <div style={{ display: 'flex', alignItems: 'center', gap: small * 0.9, marginTop: small * (strip ? 0.8 : 1.3), flexWrap: 'wrap' }}>
            <span
              style={{
                padding: `${small * 0.6}px ${small * 1.2}px`,
                borderRadius: 999,
                fontWeight: 800,
                fontSize: small * 0.95,
                color: p.background,
                background: p.ink,
                boxShadow: `${small * 0.22}px ${small * 0.22}px 0 ${p.accent}`,
                whiteSpace: 'nowrap',
              }}
            >
              {p.cta} →
            </span>
            {p.url && <span style={{ fontFamily: FONTS.spacemono, fontSize: small * 0.8, letterSpacing: '0.04em', whiteSpace: 'nowrap' }}>{p.url}</span>}
          </div>
        )}
      </div>
    </div>
  );
}
