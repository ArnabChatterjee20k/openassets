import type { CSSProperties } from 'react';
import { z } from 'zod';
import { color, font, image, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, BannerSize } from '@/lib/types';
import { Backdrop, displayFace, hexA, rand } from '@/kit';

export const meta: AssetMeta = {
  kind: 'banner',
  name: 'Webinar Registration',
  description: 'Registration banner for a live webinar: a stepped Art Deco arch with a spotlight on a mic and a date plinth, beside the session title, date line, speaker chip and a "Save my seat" button.',
  tags: ['webinar', 'registration', 'event', 'social', 'hero'],
};

export const schema = z.object({
  eyebrow: text().default('Sala Live · No. 07'),
  headline: text('Headline (last word is highlighted)').default('The Pipeline Playbook'),
  body: textarea().default('45 minutes on turning webinar attendees into qualified pipeline — with live Q&A.'),
  dateLine: text('Date line').default('Thu 21 Jan · 11:00 ET · Free'),
  plinthTop: text('Plinth big text').default('21 JAN'),
  plinthSub: text('Plinth small text').default('11:00 ET'),
  cta: text('Button (empty to hide)').default('Save my seat'),
  speakerName: text('Speaker name (empty to hide)').default('Dana Okafor'),
  speakerRole: text('Speaker role').default('VP Marketing, Fieldnote'),
  speakerPhoto: image('Speaker photo (optional)').default(''),
  logo: image('Logo (optional)').default(''),
  font: font('Headline font').default('gloock'),
  background: color().default('#E9E3F5'),
  surface: color().default('#D6CCEC'),
  ink: color('Text').default('#231942'),
  accent: color().default('#5E4AE3'),
  light: color('Spotlight').default('#F49CBB'),
  live: color('Live dot').default('#2EC4B6'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  gala: { background: '#0D0D0F', surface: '#1C1C20', ink: '#F3EDE2', accent: '#C9A45C', light: '#E8D9B5', live: '#E3173E', eyebrow: 'Annual Summit · Members only', headline: 'An Evening of Revenue', body: 'Our CMO roundtable, streamed live from the gallery floor. Black tie optional.', speakerName: 'Amara Lindqvist', speakerRole: 'CMO, Northpass', dateLine: 'Fri 12 Feb · 18:30 GMT · London + online', plinthTop: '12 FEB', plinthSub: '18:30 GMT', cta: 'Request an invite' },
  frost: { background: '#E9EEF1', surface: '#D3DDE3', ink: '#17242E', accent: '#2F6F8F', light: '#A7C4D4', live: '#E4572E', font: 'syne', headline: 'Product Office Hours', eyebrow: 'Monthly · Live demo', body: 'See what shipped this month and ask the team anything, live.', cta: 'Add to calendar', dateLine: 'Every first Tue · 16:00 CET', plinthTop: '02 FEB', plinthSub: '16:00 CET', speakerName: 'Jonas Berg', speakerRole: 'Head of Product, Sala' },
  sorbet: { background: '#FFEDE1', surface: '#FFD3C2', ink: '#3D0E2A', accent: '#FF4F6D', light: '#FFB627', live: '#7B2CBF', headline: 'Launch Week Live', eyebrow: 'Day 3 of 5', body: 'Three new features, three demos, one hour. Replays for everyone who registers.', speakerName: 'Priya Raman', speakerRole: 'Founder, Sala', dateLine: 'Wed 10 Mar · 9:00 PT', plinthTop: '10 MAR', plinthSub: '9:00 PT', cta: 'Get the reminder' },
  minimal: { body: '', speakerName: '', cta: 'Register', eyebrow: 'Webinar' },
};

type P = z.infer<typeof schema> & BannerSize;

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 140;
};

function mixHex(a: string, b: string, t: number) {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(((pa >> s) & 255) * (1 - t) + ((pb >> s) & 255) * t);
  return `#${[16, 8, 0].map((s) => ch(s).toString(16).padStart(2, '0')).join('')}`;
}

/** The hero: a stepped arch niche with a spotlight falling on a mic that stands on a date plinth. Drawn in a 400 × 520 box. */
function Niche({ x, y, h, p, id }: { x: number; y: number; h: number; p: P; id: string }) {
  const w = (h * 400) / 520;
  const dark = isDark(p.background);
  const arch = (i: number) => {
    const r = 200 - i;
    return `M${i},520 L${i},${200 + 0} A${r},${r} 0 0 1 ${400 - i},200 L${400 - i},520 Z`;
  };
  const deep = mixHex(p.accent, '#000000', 0.45);
  return (
    <svg viewBox="0 0 400 520" style={{ position: 'absolute', left: x, top: y, width: w, height: h, overflow: 'visible' }}>
      <defs>
        <linearGradient id={`${id}-n`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={deep} />
          <stop offset="0.75" stopColor={p.accent} />
          <stop offset="1" stopColor={mixHex(p.accent, p.light, 0.35)} />
        </linearGradient>
        <linearGradient id={`${id}-beam`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.75" />
          <stop offset="1" stopColor={p.light} stopOpacity="0.15" />
        </linearGradient>
        <radialGradient id={`${id}-pool`}>
          <stop offset="0" stopColor={p.light} stopOpacity="0.95" />
          <stop offset="1" stopColor={p.light} stopOpacity="0" />
        </radialGradient>
        <filter id={`${id}-soft`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
        <clipPath id={`${id}-clip`}>
          <path d={arch(44)} />
        </clipPath>
      </defs>
      {/* offset hard shadow in ink, then the stepped frame */}
      <path d={arch(0)} transform="translate(14 14)" fill={hexA(p.ink, dark ? 0.5 : 0.9)} />
      <path d={arch(0)} fill={p.surface} stroke={p.ink} strokeWidth="3" />
      <path d={arch(22)} fill={mixHex(p.surface, p.background, 0.5)} stroke={p.ink} strokeWidth="2" />
      <path d={arch(44)} fill={`url(#${id}-n)`} stroke={p.ink} strokeWidth="3" />
      <g clipPath={`url(#${id}-clip)`}>
        {/* faint star field / dust inside the niche */}
        {Array.from({ length: 26 }, (_, i) => (
          <circle key={i} cx={60 + rand(i * 3.3) * 280} cy={70 + rand(i * 7.1) * 300} r={0.8 + rand(i * 1.7) * 1.8} fill="#ffffff" opacity={0.2 + rand(i * 5.1) * 0.5} />
        ))}
        {/* spotlight cone */}
        <polygon points="182,40 218,40 330,520 70,520" fill={`url(#${id}-beam)`} opacity="0.55" filter={`url(#${id}-soft)`} style={{ mixBlendMode: 'screen' }} />
        <ellipse cx="200" cy="440" rx="150" ry="40" fill={`url(#${id}-pool)`} opacity="0.8" />
      </g>
      {/* plinth */}
      <rect x="120" y="380" width="160" height="140" fill={p.surface} stroke={p.ink} strokeWidth="3" />
      <rect x="108" y="366" width="184" height="20" rx="3" fill={mixHex(p.surface, '#ffffff', 0.4)} stroke={p.ink} strokeWidth="3" />
      <text x="200" y="448" textAnchor="middle" fontFamily={FONTS.gloock} fontSize="44" fill={p.ink} letterSpacing="-0.5">
        {p.plinthTop}
      </text>
      <text x="200" y="484" textAnchor="middle" fontFamily={FONTS.spacemono} fontSize="17" fill={p.ink} letterSpacing="3.5">
        {p.plinthSub.toUpperCase()}
      </text>
      {/* mic on a short stand */}
      <rect x="196" y="300" width="8" height="66" fill={p.ink} />
      <ellipse cx="200" cy="364" rx="34" ry="7" fill={p.ink} />
      <path d="M168,262 Q168,300 200,300 Q232,300 232,262" fill="none" stroke={p.ink} strokeWidth="6" strokeLinecap="round" />
      <rect x="178" y="190" width="44" height="92" rx="22" fill={mixHex(p.surface, '#ffffff', 0.55)} stroke={p.ink} strokeWidth="3" />
      {[214, 230, 246].map((yy) => (
        <line key={yy} x1="184" y1={yy} x2="216" y2={yy} stroke={hexA(p.ink, 0.35)} strokeWidth="2.5" strokeLinecap="round" />
      ))}
      <rect x="176" y="256" width="48" height="12" rx="4" fill={p.light} stroke={p.ink} strokeWidth="2.5" />
      <ellipse cx="190" cy="208" rx="4" ry="9" fill="#ffffff" opacity="0.8" />
      {/* the one pop: a LIVE tag hung on the arch */}
      <g transform="translate(14 96) rotate(-8)">
        <rect x="-4" y="-2" width="96" height="36" rx="18" fill={p.ink} />
        <circle cx="18" cy="16" r="7" fill={p.live} />
        <circle cx="18" cy="16" r="12" fill={p.live} opacity="0.3" />
        <text x="34" y="22" fontFamily={FONTS.spacemono} fontWeight="700" fontSize="16" fill={p.background} letterSpacing="2">
          LIVE
        </text>
      </g>
    </svg>
  );
}

function Speaker({ p, size, style }: { p: P; size: number; style: CSSProperties }) {
  if (!p.speakerName) return null;
  const dark = isDark(p.background);
  const initials = p.speakerName
    .split(' ')
    .map((s) => s[0])
    .join('')
    .slice(0, 2);
  return (
    <div
      style={{
        position: 'absolute',
        display: 'flex',
        alignItems: 'center',
        gap: size * 0.7,
        padding: `${size * 0.55}px ${size * 1.1}px ${size * 0.55}px ${size * 0.55}px`,
        borderRadius: 999,
        background: dark ? hexA('#ffffff', 0.08) : hexA('#ffffff', 0.78),
        border: `2px solid ${p.ink}`,
        boxShadow: `${size * 0.35}px ${size * 0.35}px 0 ${p.ink}`,
        whiteSpace: 'nowrap',
        ...style,
      }}
    >
      <div style={{ width: size * 2.6, height: size * 2.6, borderRadius: '50%', overflow: 'hidden', background: p.light, border: `2px solid ${p.ink}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONTS.gloock, fontSize: size * 1.1, color: p.ink, flexShrink: 0 }}>
        {p.speakerPhoto ? <img src={p.speakerPhoto} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : initials}
      </div>
      <div style={{ lineHeight: 1.2 }}>
        <div style={{ fontFamily: FONTS.syne, fontWeight: 800, fontSize: size * 1.05, color: p.ink }}>{p.speakerName}</div>
        <div style={{ fontFamily: FONTS.spacemono, fontSize: size * 0.72, letterSpacing: '0.06em', color: hexA(p.ink, 0.75) }}>{p.speakerRole}</div>
      </div>
    </div>
  );
}

export default function WebinarRegistration(p: P) {
  const { width: W, height: H } = p;
  const stacked = W / H < 1.3;
  const strip = W / H > 3;
  const dark = isDark(p.background);

  // Hero niche size and position.
  const nicheH = stacked ? H * 0.44 :strip ? H * 0.86 : H * 0.8;
  const nicheW = (nicheH * 400) / 520;
  const pad = stacked ? W * 0.08 : Math.max(W * 0.06, H * 0.1);
  const nicheX = stacked ? (W - nicheW) / 2 : W - pad - nicheW - (strip ? W * 0.02 : nicheW * 0.12);
  const nicheY = stacked ? H * 0.06 : H - nicheH;

  const colW = stacked ? W - pad * 2 : nicheX - pad * 1.6;
  const head = stacked ? Math.min(W * 0.082, colW * 0.11) : strip ? Math.min(H * 0.19, colW * 0.075) : Math.min(H * 0.12, colW * 0.115);
  const small = Math.max(head * (strip ? 0.3 : 0.28), 13);

  const words = p.headline.trim().split(' ');
  const last = words.length > 1 ? words.pop() : '';
  const lead = words.join(' ');

  return (
    <div style={{ width: W, height: H, position: 'relative', overflow: 'hidden', color: p.ink, fontFamily: FONTS.syne }}>
      <Backdrop
        base={p.background}
        grid={{ opacity: dark ? 0.08 : 0.16, size: Math.round(Math.min(W, H) / 22), color: dark ? '255,255,255' : '35,25,66' }}
        lift={dark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.55)'}
        glows={[
          { x: nicheX + nicheW / 2, y: nicheY + nicheH * 0.6, size: nicheH * 2, color: hexA(p.light, dark ? 0.35 : 0.55), opacity: 0.9 },
          { x: stacked ? W * 0.5 : W * 0.12, y: stacked ? H : 0, size: Math.max(W, H) * 0.7, color: hexA(p.accent, dark ? 0.25 : 0.18), opacity: 0.8 },
        ]}
        grain={dark ? 0.06 : 0.04}
        vignette={dark ? 0.5 : 0.06}
      />
      {/* a floor line the niche stands on */}
      {!stacked && <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: Math.max(3, H * 0.006), background: p.ink, opacity: 0.85 }} />}

      <Niche x={nicheX} y={nicheY} h={nicheH} p={p} id="wr" />

      {!strip && (
        <Speaker
          p={p}
          size={small * 0.95}
          style={stacked ? { right: pad * 0.4, top: nicheY + nicheH * 0.1 } : { right: pad * 0.4, top: nicheY + nicheH * 0.16 }}
        />
      )}

      <div
        style={{
          position: 'absolute',
          left: pad,
          width: colW,
          ...(stacked
            ? { top: nicheY + nicheH + H * 0.05, textAlign: 'center' as const, display: 'flex', flexDirection: 'column' as const, alignItems: 'center' }
            : { top: 0, bottom: 0, display: 'flex', flexDirection: 'column' as const, justifyContent: 'center' }),
        }}
      >
        {p.logo && <img src={p.logo} alt="" style={{ height: small * 2, marginBottom: small, objectFit: 'contain', alignSelf: stacked ? 'center' : 'flex-start' }} />}
        <div style={{ display: 'flex', alignItems: 'center', gap: small * 0.6, fontFamily: FONTS.spacemono, fontWeight: 700, fontSize: small * 0.78, letterSpacing: '0.26em', textTransform: 'uppercase', color: dark ? p.accent : p.ink }}>
          <span style={{ width: small * 1.6, height: 2, background: dark ? p.accent : p.ink }} />
          {p.eyebrow}
        </div>
        <div style={{ ...displayFace(p.font), fontSize: head, lineHeight: 0.98, letterSpacing: '-0.02em', marginTop: small * 0.7, color: p.ink }}>
          {lead} {last && <span style={{ color: p.accent }}>{last}</span>}
        </div>
        {!strip && p.body && <div style={{ fontSize: small * 1.0, lineHeight: 1.45, marginTop: small * 0.8, maxWidth: colW * 0.92, color: hexA(p.ink, 0.82) }}>{p.body}</div>}
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: stacked ? 'center' : 'flex-start', gap: small * 1.1, marginTop: small * (strip ? 0.7 : 1.3) }}>
          {p.cta && (
            <span
              style={{
                padding: `${small * 0.65}px ${small * 1.3}px`,
                borderRadius: 999,
                fontWeight: 800,
                fontSize: small * 0.92,
                color: isDark(p.accent) ? '#FBF8FF' : p.ink,
                background: p.accent,
                border: `2px solid ${p.ink}`,
                boxShadow: `${small * 0.3}px ${small * 0.3}px 0 ${p.ink}`,
                whiteSpace: 'nowrap',
              }}
            >
              {p.cta} →
            </span>
          )}
          <span style={{ fontFamily: FONTS.spacemono, fontSize: small * 0.78, letterSpacing: '0.12em', textTransform: 'uppercase', color: p.ink, whiteSpace: 'nowrap' }}>{p.dateLine}</span>
        </div>
      </div>
    </div>
  );
}
