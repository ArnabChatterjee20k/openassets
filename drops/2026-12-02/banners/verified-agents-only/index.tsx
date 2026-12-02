import { z } from 'zod';
import { color, font, image, text, textarea, toggle } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, BannerSize } from '@/lib/types';
import { Backdrop, displayFace, hexA } from '@/kit';

export const meta: AssetMeta = {
  kind: 'banner',
  name: 'Verified Agents Only',
  description:
    'Launch banner for Doorlist: a sculpted serif headline beside a live "door log" of AI agents being allowed, denied or sent to a human, with a violet stamp of entry pressed over the corner.',
  tags: ['launch', 'hero', 'social', 'security', 'ai agents', 'saas'],
};

export const schema = z.object({
  eyebrow: text().default('Doorlist · now generally available'),
  headline: text().default('Only verified agents get in.'),
  highlight: text('Highlighted word').default('verified'),
  body: textarea().default('Give every AI agent a signed pass, scoped keys and a spend limit, and log every move before it touches your API.'),
  cta: text('Button (empty to hide)').default('Start free'),
  url: text('URL').default('doorlist.dev'),
  sealText: text('Stamp ring text').default('VERIFIED AGENT · DOORLIST · '),
  log: toggle('Door log panel').default(true),
  font: font('Headline font').default('gloock'),
  background: color().default('#12001F'),
  surface: color('Panel').default('#24003D'),
  textColor: color('Text').default('#FBEFFF'),
  accent: color('Verified').default('#B026FF'),
  accent2: color('Denied').default('#FF2E88'),
  pop: color('Needs a human').default('#FFD600'),
  logo: image('Logo (optional)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  acid: { background: '#0B0B0B', surface: '#1A1A1A', textColor: '#F0FFE0', accent: '#C6FF00', accent2: '#FF00E5', pop: '#00F0FF', font: 'syne', headline: 'No pass, no entry.', highlight: 'pass' },
  'ink-gold': { background: '#0D0D0F', surface: '#1C1C20', textColor: '#F3EDE2', accent: '#C9A45C', accent2: '#E5487A', pop: '#E8D9B5', font: 'bodoni', headline: 'Trust, verified.', highlight: 'verified.' },
  riso: { background: '#F4EFE6', surface: '#EAE2D3', textColor: '#1F2A6B', accent: '#FF48B0', accent2: '#0078BF', pop: '#E8A800', headline: 'Your API has a door policy now.', highlight: 'door' },
  minimal: { log: false, eyebrow: 'Doorlist', body: 'The trust layer for AI agents.' },
};

type P = z.infer<typeof schema> & BannerSize;

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 140;
};

type Verdict = 'allow' | 'deny' | 'ask';
const ROWS: { agent: string; scope: string; v: Verdict; t: string }[] = [
  { agent: 'procure-bot', scope: 'payments:write $240', v: 'allow', t: '14:02:11' },
  { agent: 'scraper-x91', scope: 'users:read *', v: 'deny', t: '14:02:09' },
  { agent: 'travel-agent', scope: 'bookings $1,860', v: 'ask', t: '14:01:58' },
  { agent: 'support-bot', scope: 'tickets:reply', v: 'allow', t: '14:01:47' },
];

/** The stamp of entry: scalloped seal, ring text, check. Drawn in a 200 box. */
function Seal({ size, p, id }: { size: number; p: P; id: string }) {
  const lobes = 14;
  const path = Array.from({ length: 281 }, (_, i) => {
    const a = (i / 280) * Math.PI * 2;
    const r = 92 + 5 * Math.cos(a * lobes);
    return `${i ? 'L' : 'M'}${(100 + Math.cos(a) * r).toFixed(2)} ${(100 + Math.sin(a) * r).toFixed(2)}`;
  }).join('') + 'Z';
  return (
    <svg viewBox="0 0 200 200" width={size} height={size} style={{ overflow: 'visible', display: 'block' }}>
      <defs>
        <radialGradient id={`${id}-g`} cx="0.35" cy="0.3" r="0.9">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.45" />
          <stop offset="0.5" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
        <path id={`${id}-ring`} d="M100 100 m-66 0 a66 66 0 1 1 132 0 a66 66 0 1 1 -132 0" />
      </defs>
      <path d={path} fill={p.accent} />
      <path d={path} fill={`url(#${id}-g)`} />
      <circle cx="100" cy="100" r="78" fill="none" stroke={p.background} strokeOpacity="0.5" strokeWidth="1.5" strokeDasharray="2 4" />
      <text fontFamily={FONTS.spacemono} fontSize="13.5" fontWeight={700} letterSpacing="2.2" fill={p.background}>
        <textPath href={`#${id}-ring`}>{p.sealText.repeat(2).slice(0, 34)}</textPath>
      </text>
      <circle cx="100" cy="100" r="50" fill={p.background} />
      <path d="M78 101 L94 117 L124 85" fill="none" stroke={p.textColor} strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function DoorLog({ x, y, w, rows, p }: { x: number; y: number; w: number; rows: number; p: P }) {
  const dark = isDark(p.background);
  const f = w * 0.032; // row font size
  const rowH = f * 2.7;
  const col = { allow: p.accent, deny: p.accent2, ask: p.pop } as const;
  const label = { allow: 'ALLOW', deny: 'DENY', ask: 'ASK HUMAN' } as const;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: w,
        rotate: '-3deg',
        borderRadius: f * 1.2,
        background: dark ? `linear-gradient(160deg, ${hexA(p.surface, 0.95)}, ${hexA(p.background, 0.9)})` : hexA('#ffffff', 0.75),
        border: `1px solid ${hexA(p.textColor, dark ? 0.14 : 0.12)}`,
        boxShadow: `0 ${f * 2}px ${f * 6}px ${hexA('#000000', dark ? 0.5 : 0.12)}, 0 0 ${f * 8}px ${hexA(p.accent, dark ? 0.18 : 0.08)}, inset 0 1px 0 ${hexA('#ffffff', dark ? 0.1 : 0.8)}`,
        fontFamily: FONTS.spacemono,
        color: p.textColor,
        overflow: 'hidden',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: `${f * 1.1}px ${f * 1.4}px`, borderBottom: `1px solid ${hexA(p.textColor, 0.1)}`, fontSize: f * 0.85, letterSpacing: '0.24em' }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: f * 0.6 }}>
          <span style={{ width: f * 0.6, height: f * 0.6, borderRadius: '50%', background: p.accent2, boxShadow: `0 0 ${f}px ${p.accent2}` }} />
          DOOR LOG · LIVE
        </span>
        <span style={{ opacity: 0.6, letterSpacing: '0.08em' }}>1,284 checked today</span>
      </div>
      {ROWS.slice(0, rows).map((r, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', height: rowH, padding: `0 ${f * 1.4}px`, gap: f, borderBottom: i < rows - 1 ? `1px solid ${hexA(p.textColor, 0.06)}` : undefined, fontSize: f }}>
          {w > 700 && <span style={{ opacity: 0.45, fontSize: f * 0.78, width: f * 4.4, flexShrink: 0 }}>{r.t}</span>}
          <span style={{ width: f * 7.6, flexShrink: 0, fontWeight: 700, whiteSpace: 'nowrap' }}>{r.agent}</span>
          <span style={{ flex: 1, minWidth: 0, opacity: 0.6, fontSize: f * 0.86, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.scope}</span>
          <span
            style={{
              flexShrink: 0,
              width: f * 7.4,
              textAlign: 'center',
              padding: `${f * 0.3}px 0`,
              borderRadius: f * 0.4,
              fontSize: f * 0.78,
              fontWeight: 700,
              letterSpacing: '0.12em',
              color: r.v === 'allow' ? (dark ? p.textColor : '#ffffff') : r.v === 'deny' ? (dark ? p.textColor : '#ffffff') : '#12001F',
              background: r.v === 'ask' ? col.ask : col[r.v],
              boxShadow: dark ? `0 0 ${f * 1.2}px ${hexA(col[r.v], 0.5)}` : undefined,
            }}
          >
            {label[r.v]}
          </span>
        </div>
      ))}
    </div>
  );
}

function Headline({ textValue, highlight, p, size }: { textValue: string; highlight: string; p: P; size: number }) {
  const words = textValue.split(' ');
  const hl = highlight.trim().toLowerCase();
  return (
    <>
      {words.map((w, i) => {
        const on = hl && w.toLowerCase().replace(/[.,!?]$/, '') === hl.replace(/[.,!?]$/, '');
        return (
          <span key={i}>
            {on ? (
              <span
                style={{
                  backgroundImage: `linear-gradient(170deg, ${p.textColor} -20%, ${p.accent} 45%, ${p.accent2} 120%)`,
                  WebkitBackgroundClip: 'text',
                  backgroundClip: 'text',
                  color: 'transparent',
                  paddingBottom: size * 0.12,
                }}
              >
                {w}
              </span>
            ) : (
              w
            )}
            {i < words.length - 1 ? ' ' : ''}
          </span>
        );
      })}
    </>
  );
}

export default function VerifiedAgentsOnly(p: P) {
  const { width: W, height: H } = p;
  const dark = isDark(p.background);
  const stacked = W / H < 1.3;
  const strip = W / H > 3;
  const showLog = p.log;

  const pad = stacked ? W * 0.08 : strip ? H * 0.13 : Math.max(W * 0.06, H * 0.1);
  const colW = stacked ? W * 0.8 : W * (showLog ? 0.46 : 0.6);
  const head = stacked ? Math.min(W * 0.088, H * 0.075) : strip ? Math.min(H * 0.21, colW * 0.08) : Math.min(H * 0.125, colW / 6.4);
  const small = Math.max(head * (strip ? 0.3 : 0.24), 13);

  // Door log geometry
  const logW = stacked ? W * 0.8 : strip ? W * 0.36 : Math.min(W * 0.42, H * 1.1);
  const logRows = strip ? 2 : 4;
  const fLog = logW * 0.032;
  const logH = fLog * 3 + fLog * 2.7 * logRows;
  const logX = stacked ? (W - logW) / 2 - W * 0.02 : W - pad - logW;
  const logY = stacked ? H * 0.12 : (H - logH) / 2 + (strip ? H * 0.06 : H * 0.05);
  const sealSize = stacked ? W * 0.2 : strip ? H * 0.42 : Math.min(H * 0.28, logW * 0.3);

  return (
    <div style={{ width: W, height: H, position: 'relative', overflow: 'hidden', color: p.textColor, fontFamily: FONTS.syne }}>
      <Backdrop
        base={p.background}
        grid={{ opacity: dark ? 0.07 : 0.1, size: Math.round(Math.min(W, H) / 22), color: dark ? '251,239,255' : '31,42,107' }}
        lift={dark ? hexA(p.accent, 0.08) : 'rgba(255,255,255,0.6)'}
        glows={[
          { x: showLog ? logX + logW * 0.6 : W * 0.8, y: logY + logH * 0.3, size: Math.max(W, H) * 0.7, color: hexA(p.accent, dark ? 0.55 : 0.25), opacity: 0.9 },
          { x: stacked ? W * 0.1 : W * 0.05, y: H * 1.05, size: Math.max(W, H) * 0.75, color: hexA(p.accent2, dark ? 0.35 : 0.18), opacity: 0.8 },
        ]}
        grain={dark ? 0.06 : 0.035}
        vignette={dark ? 0.5 : 0.06}
      />

      {/* club light cones from the top edge */}
      {dark &&
        [0.62, 0.82].map((k, i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: W * k - W * 0.12,
              top: -H * 0.1,
              width: W * 0.24,
              height: H * 1.2,
              background: `linear-gradient(180deg, ${hexA(i ? p.accent2 : p.accent, 0.22)}, transparent 75%)`,
              clipPath: 'polygon(45% 0, 55% 0, 100% 100%, 0 100%)',
              rotate: `${i ? -14 : 12}deg`,
              mixBlendMode: 'screen',
              filter: `blur(${Math.min(W, H) * 0.02}px)`,
            }}
          />
        ))}

      {showLog && <DoorLog x={logX} y={logY} w={logW} rows={logRows} p={p} />}
      {showLog && (
        <div
          style={{
            position: 'absolute',
            left: logX + logW - sealSize * (stacked ? 0.78 : 0.55),
            top: logY - sealSize * (stacked || strip ? 0.5 : 0.66),
            rotate: '14deg',
            filter: `drop-shadow(0 ${sealSize * 0.05}px ${sealSize * 0.1}px ${hexA('#000000', 0.45)}) drop-shadow(0 0 ${sealSize * 0.18}px ${hexA(p.accent, 0.55)})`,
          }}
        >
          <Seal size={sealSize} p={p} id="vao-seal" />
        </div>
      )}
      {!showLog && (
        <div style={{ position: 'absolute', right: pad, top: (H - sealSize * 1.5) / 2, rotate: '14deg', filter: `drop-shadow(0 0 ${sealSize * 0.25}px ${hexA(p.accent, 0.6)})` }}>
          <Seal size={sealSize * 1.5} p={p} id="vao-seal" />
        </div>
      )}

      <div
        style={{
          position: 'absolute',
          left: stacked ? (W - colW) / 2 : pad,
          width: colW,
          ...(stacked ? { top: H * 0.52, textAlign: 'center' as const } : { top: 0, bottom: 0, display: 'flex', flexDirection: 'column' as const, justifyContent: 'center' }),
        }}
      >
        {p.logo && <img src={p.logo} alt="" style={{ height: small * 2.2, marginBottom: small, objectFit: 'contain', alignSelf: stacked ? 'center' : 'flex-start' }} />}
        <div
          style={{
            fontFamily: FONTS.spacemono,
            fontSize: small * 0.82,
            letterSpacing: '0.22em',
            whiteSpace: 'nowrap',
            textTransform: 'uppercase',
            color: dark ? p.accent : p.textColor,
            display: 'flex',
            alignItems: 'center',
            justifyContent: stacked ? 'center' : 'flex-start',
            gap: small * 0.6,
          }}
        >
          <span style={{ width: small * 1.8, height: 2, background: dark ? p.accent : p.accent2 }} />
          {p.eyebrow}
        </div>
        <div
          style={{
            ...displayFace(p.font),
            fontSize: head,
            lineHeight: 0.98,
            letterSpacing: p.font === 'syne' ? '-0.05em' : '-0.03em',
            marginTop: small * 0.8,
            color: p.textColor,
            textWrap: 'balance',
          }}
        >
          <Headline textValue={p.headline} highlight={p.highlight} p={p} size={head} />
        </div>
        {!strip && (
          <div style={{ fontSize: small * 1.05, lineHeight: 1.45, opacity: 0.8, marginTop: small * 0.9, maxWidth: colW * 0.92, marginInline: stacked ? 'auto' : undefined, fontWeight: 400 }}>
            {p.body}
          </div>
        )}
        {(p.cta || p.url) && (
          <div style={{ display: 'flex', alignItems: 'center', gap: small, justifyContent: stacked ? 'center' : 'flex-start', marginTop: small * (strip ? 0.9 : 1.4) }}>
            {p.cta && (
              <span
                style={{
                  padding: `${small * 0.65}px ${small * 1.35}px`,
                  borderRadius: 999,
                  fontWeight: 800,
                  fontSize: small,
                  color: dark ? p.background : '#ffffff',
                  background: dark ? p.textColor : p.textColor,
                  boxShadow: `0 0 0 ${Math.max(2, small * 0.18)}px ${hexA(p.accent, 0.6)}, 0 ${small * 0.5}px ${small * 2.4}px ${hexA(p.accent, 0.5)}`,
                }}
              >
                {p.cta} →
              </span>
            )}
            {p.url && <span style={{ fontFamily: FONTS.spacemono, fontSize: small * 0.85, letterSpacing: '0.08em', opacity: 0.75 }}>{p.url}</span>}
          </div>
        )}
      </div>
    </div>
  );
}
