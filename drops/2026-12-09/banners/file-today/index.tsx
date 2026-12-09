import { z } from 'zod';
import { color, font, image, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, BannerSize } from '@/lib/types';
import { Backdrop, displayFace, hexA } from '@/kit';

export const meta: AssetMeta = {
  kind: 'banner',
  name: 'File Today Banner',
  description: 'Launch banner for same-day incorporation: a stack of certificate sheets hit by an acid "filed" seal with magenta overprint, beside a bold headline, chips and CTA.',
  tags: ['hero', 'social', 'incorporation', 'llc', 'c-corp', 'launch'],
};

export const schema = z.object({
  eyebrow: text().default('same-day formation · de c-corp + llc'),
  headline: text().default('Your company, filed by Friday.'),
  body: textarea().default('Pick an entity, e-sign once. Stampwell files with the state, gets your EIN and opens your bank account.'),
  cta: text('Button (empty to hide)').default('Start my company · $0'),
  chip1: text('Chip 1').default('ein in 3 days'),
  chip2: text('Chip 2').default('$0 state fee'),
  company: text('Company on the certificate').default('Acme Robotics, Inc.'),
  fileNo: text('File number').default('de file no. 7741902'),
  sealText: text('Seal ring text').default('stampwell · filed · delaware · '),
  font: font('Headline font').default('syne'),
  background: color().default('#0B0B0B'),
  paper: color('Certificate paper').default('#F0FFE0'),
  accent: color('Stamp ink').default('#C6FF00'),
  accent2: color('Overprint').default('#FF00E5'),
  textColor: color('Text').default('#F0FFE0'),
  logo: image('Logo (optional)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  llc: { headline: 'Your LLC, live in 24 hours.', company: 'Field Notes Studio LLC', fileNo: 'wy file no. 2026-001184', sealText: 'stampwell · filed · wyoming · ', chip2: 'registered agent incl.' },
  riso: { background: '#F4EFE6', paper: '#FFFFFF', textColor: '#1F2A6B', accent: '#FF48B0', accent2: '#0078BF' },
  swiss: { font: 'archivo', background: '#F5F5F0', paper: '#FFFFFF', textColor: '#0A0A0A', accent: '#E3000F', accent2: '#0A0A0A', headline: 'Incorporate today.' },
  notary: { font: 'instrument', background: '#0D0D0F', paper: '#F3EDE2', textColor: '#F3EDE2', accent: '#C9A45C', accent2: '#E3173E', headline: 'Make it official.', cta: '' },
};

type P = z.infer<typeof schema> & BannerSize;

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 140;
};

/** The seal impression: ring text, double rings, a tick and FILED, with rough ink edges. */
function Seal({ size, ink, label, id, rough = true }: { size: number; ink: string; label: string; id: string; rough?: boolean }) {
  const ring = `${label}${label}`.slice(0, 64);
  return (
    <svg viewBox="0 0 200 200" width={size} height={size} style={{ overflow: 'visible', display: 'block' }}>
      <defs>
        <path id={`${id}-arc`} d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" />
        <filter id={`${id}-ink`} x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={4} result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale={rough ? 3 : 0} />
          <feComponentTransfer>
            <feFuncA type="discrete" tableValues="0 1 1 1 1 1 0.8 1" />
          </feComponentTransfer>
        </filter>
      </defs>
      <g filter={`url(#${id}-ink)`} fill="none" stroke={ink}>
        <circle cx={100} cy={100} r={95} strokeWidth={6} />
        <circle cx={100} cy={100} r={62} strokeWidth={3} />
        <text fill={ink} stroke="none" style={{ fontFamily: FONTS.majormono, fontSize: 17, letterSpacing: 2.2 }}>
          <textPath href={`#${id}-arc`}>{ring}</textPath>
        </text>
        <path d="M70 96 l20 20 l42 -44" strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />
        <text x={100} y={146} textAnchor="middle" fill={ink} stroke="none" style={{ fontFamily: FONTS.syne, fontWeight: 800, fontSize: 21, letterSpacing: 3 }}>
          FILED
        </text>
      </g>
    </svg>
  );
}

/** Stack of certificate sheets with the seal slammed on the front one. cw = sheet width. */
function Certificate({ cx, cy, cw, p, dark }: { cx: number; cy: number; cw: number; p: P; dark: boolean }) {
  const ch = cw * 0.72;
  const u = cw / 100; // sheet units
  const sheet = (rot: number, dx: number, dy: number, bg: string, op: number, k: number) => (
    <div key={k} style={{ position: 'absolute', left: cx - cw / 2 + dx, top: cy - ch / 2 + dy, width: cw, height: ch, background: bg, opacity: op, rotate: `${rot}deg`, borderRadius: u * 0.6, boxShadow: `0 ${u * 2}px ${u * 6}px rgba(0,0,0,${dark ? 0.55 : 0.18})` }} />
  );
  const inkText = '#1A1A1A';
  return (
    <>
      {/* glow pool + overprint block behind the stack */}
      <div style={{ position: 'absolute', left: cx - cw * 0.48 + u * 6, top: cy - ch * 0.5 + u * 5, width: cw * 0.96, height: ch, background: p.accent2, opacity: dark ? 0.85 : 0.9, rotate: '6deg', mixBlendMode: dark ? 'screen' : 'multiply', borderRadius: u * 0.6 }} />
      {sheet(-7, -u * 3, u * 2, hexA(p.paper, 1), 0.35, 1)}
      {sheet(-3.5, -u * 1.5, u * 1, hexA(p.paper, 1), 0.6, 2)}
      {/* front sheet */}
      <div style={{ position: 'absolute', left: cx - cw / 2, top: cy - ch / 2, width: cw, height: ch, background: p.paper, borderRadius: u * 0.6, boxShadow: `0 ${u * 3}px ${u * 8}px rgba(0,0,0,${dark ? 0.6 : 0.2})`, overflow: 'hidden', color: inkText }}>
        {/* guilloché-style border: two rules + a dotted band */}
        <div style={{ position: 'absolute', inset: u * 3, border: `${Math.max(1, u * 0.35)}px solid ${inkText}`, borderRadius: u * 0.4 }} />
        <div style={{ position: 'absolute', inset: u * 4.4, border: `${Math.max(1, u * 0.9)}px dotted ${hexA(inkText, 0.55)}`, borderRadius: u * 0.3 }} />
        <div style={{ position: 'absolute', inset: u * 5.8, border: `${Math.max(1, u * 0.2)}px solid ${hexA(inkText, 0.6)}` }} />
        <div style={{ position: 'absolute', left: u * 10, right: u * 10, top: u * 10, textAlign: 'center' }}>
          <div style={{ fontFamily: FONTS.majormono, fontSize: u * 2.6, letterSpacing: '0.2em' }}>state of delaware</div>
          <div style={{ fontFamily: FONTS.syne, fontWeight: 800, fontSize: u * 5.4, letterSpacing: '-0.02em', lineHeight: 1.05, marginTop: u * 2 }}>Certificate of Incorporation</div>
          <div style={{ fontFamily: FONTS.bricolage, fontSize: u * 2.6, marginTop: u * 3, opacity: 0.75 }}>This certifies that</div>
          <div style={{ fontFamily: FONTS.bricolage, fontWeight: 800, fontSize: u * (p.company.length > 26 ? 3.2 : p.company.length > 20 ? 3.9 : 5), marginTop: u * 0.8, whiteSpace: 'nowrap' }}>{p.company}</div>
          <div style={{ fontFamily: FONTS.bricolage, fontSize: u * 2.6, marginTop: u * 0.8, opacity: 0.75 }}>is duly incorporated and in good standing.</div>
        </div>
        {/* signature line + file number */}
        <div style={{ position: 'absolute', left: u * 11, bottom: u * 11, width: u * 32 }}>
          <svg viewBox="0 0 100 30" width="100%" style={{ display: 'block' }}>
            <path d="M4 22 C 12 4, 18 4, 18 18 S 28 26, 34 12 S 44 6, 46 18 S 58 24, 64 14 S 80 10, 96 16" fill="none" stroke={inkText} strokeWidth={1.6} strokeLinecap="round" />
          </svg>
          <div style={{ borderTop: `${Math.max(1, u * 0.25)}px solid ${inkText}`, fontFamily: FONTS.majormono, fontSize: u * 2, letterSpacing: '0.12em', paddingTop: u * 0.8 }}>secretary of state</div>
        </div>
        <div style={{ position: 'absolute', left: u * 11, bottom: u * 7.4, fontFamily: FONTS.majormono, fontSize: u * 1.8, letterSpacing: '0.1em', opacity: 0.6 }}>{p.fileNo}</div>
      </div>
      {/* the seal: magenta misregistered under acid, rotated, overlapping the sheet corner */}
      <div style={{ position: 'absolute', left: cx + cw * 0.12 + u * 1.4, top: cy + ch * 0.02 + u * 1.2, rotate: '-14deg', mixBlendMode: dark ? 'screen' : 'multiply', opacity: 0.9 }}>
        <Seal size={cw * 0.42} ink={p.accent2} label={p.sealText} id="ft-seal-b" />
      </div>
      <div style={{ position: 'absolute', left: cx + cw * 0.12, top: cy + ch * 0.02, rotate: '-14deg', filter: `drop-shadow(0 0 ${u * 2}px ${hexA(p.accent, dark ? 0.55 : 0)})` }}>
        <Seal size={cw * 0.42} ink={dark ? p.accent : p.accent} label={p.sealText} id="ft-seal-a" />
      </div>
    </>
  );
}

function Chip({ x, right, y, size, label, p, dark }: { x?: number; right?: number; y: number; size: number; label: string; p: P; dark: boolean }) {
  if (!label) return null;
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
        fontFamily: FONTS.majormono,
        fontSize: size,
        letterSpacing: '0.06em',
        whiteSpace: 'nowrap',
        color: dark ? p.textColor : p.textColor,
        background: dark ? 'rgba(26,26,26,0.85)' : 'rgba(255,255,255,0.85)',
        border: `${Math.max(1, size * 0.08)}px solid ${dark ? hexA(p.textColor, 0.25) : hexA(p.textColor, 0.8)}`,
        boxShadow: `${size * 0.3}px ${size * 0.3}px 0 ${p.accent2}`,
      }}
    >
      <span style={{ width: size * 0.5, height: size * 0.5, borderRadius: '50%', background: dark ? p.accent : p.accent2 }} />
      {label}
    </div>
  );
}

export default function FileToday(p: P) {
  const { width: W, height: H } = p;
  const stacked = W / H < 1.3;
  const strip = W / H > 3;
  const dark = isDark(p.background);

  const pad = stacked ? W * 0.08 : Math.max(W * 0.05, H * 0.1);
  const colW = stacked ? W - pad * 2 : W * (strip ? 0.52 : 0.47);
  const head = Math.min(stacked ? W * 0.07 : H * (strip ? 0.17 : 0.1), colW * (strip ? 0.075 : 0.125));
  const small = Math.max(head * 0.3, 13);

  // Certificate width from the space available on the visual side.
  const cw = stacked ? Math.min(W * 0.54, H * 0.5) : strip ? Math.min(H * 1.05, W * 0.3) : Math.min(W * 0.4, H * 0.95);
  const cx = stacked ? W / 2 - cw * 0.04 : W - pad - cw * 0.55;
  const cy = stacked ? H * 0.29 : H * 0.5;
  const ch = cw * 0.72;
  const headColor = dark ? p.textColor : p.textColor;

  return (
    <div style={{ width: W, height: H, position: 'relative', overflow: 'hidden', color: p.textColor, fontFamily: FONTS.bricolage }}>
      <Backdrop
        base={p.background}
        grid={{ opacity: dark ? 0.08 : 0.14, size: Math.round(Math.min(W, H) / 24), color: dark ? '240,255,224' : '20,20,20' }}
        lift={dark ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.5)'}
        glows={[
          { x: cx, y: cy, size: cw * 2.2, color: hexA(p.accent, dark ? 0.32 : 0.2), opacity: 0.9 },
          { x: stacked ? W * 0.1 : W * 0.08, y: H * 1.05, size: Math.max(W, H) * 0.7, color: hexA(p.accent2, dark ? 0.28 : 0.14), opacity: 0.8 },
        ]}
        grain={dark ? 0.07 : 0.04}
        vignette={dark ? 0.55 : 0.08}
      >
        <Certificate cx={cx} cy={cy} cw={cw} p={p} dark={dark} />
        {!strip && <Chip right={W - (cx + cw * 0.5)} y={cy - ch * 0.5 - small * 2.9} size={small * 0.9} label={p.chip1} p={p} dark={dark} />}
        {!stacked && <Chip x={cx - cw * 0.58} y={cy + ch * (strip ? 0.18 : 0.36)} size={small * 0.9} label={strip ? p.chip1 : p.chip2} p={p} dark={dark} />}

        <div
          style={{
            position: 'absolute',
            left: pad,
            width: colW,
            ...(stacked ? { top: cy + ch * 0.5 + H * 0.055, textAlign: 'center' as const } : { top: 0, bottom: 0, display: 'flex', flexDirection: 'column' as const, justifyContent: 'center' }),
          }}
        >
          {p.logo && <img src={p.logo} alt="" style={{ height: small * 2.2, marginBottom: small, objectFit: 'contain', alignSelf: stacked ? 'center' : 'flex-start' }} />}
          <div style={{ fontFamily: FONTS.majormono, fontSize: small * 0.78, lineHeight: 1.5, letterSpacing: '0.16em', color: dark ? p.accent : p.textColor, display: 'flex', alignItems: 'center', gap: small * 0.5, justifyContent: stacked ? 'center' : 'flex-start' }}>
            <span style={{ flex: 'none', width: small * 0.5, height: small * 0.5, background: p.accent2, borderRadius: '50%' }} />
            <span>{p.eyebrow}</span>
          </div>
          <div
            style={{
              ...displayFace(p.font),
              fontSize: head,
              lineHeight: 0.98,
              letterSpacing: p.font === 'instrument' ? '-0.01em' : '-0.035em',
              marginTop: small * 0.8,
              color: headColor,
              textWrap: 'balance',
            }}
          >
            {p.headline}
          </div>
          {!strip && <div style={{ fontSize: small * 1.1, lineHeight: 1.42, opacity: 0.8, marginTop: small * 0.8, maxWidth: colW * 0.88, marginInline: stacked ? 'auto' : undefined }}>{p.body}</div>}
          {p.cta && (
            <div style={{ display: 'flex', justifyContent: stacked ? 'center' : 'flex-start', marginTop: small * (strip ? 0.8 : 1.3) }}>
              <span
                style={{
                  padding: `${small * 0.6}px ${small * 1.2}px`,
                  fontWeight: 800,
                  fontSize: small * 0.95,
                  color: dark ? p.background : '#FFFFFF',
                  background: dark ? p.accent : p.textColor,
                  boxShadow: `${small * 0.3}px ${small * 0.3}px 0 ${p.accent2}`,
                  whiteSpace: 'nowrap',
                }}
              >
                {p.cta} →
              </span>
            </div>
          )}
        </div>
      </Backdrop>
    </div>
  );
}
