import type { CSSProperties } from 'react';
import { z } from 'zod';
import { color, font, image, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, BannerSize } from '@/lib/types';
import { Backdrop, displayFace, hexA, rand } from '@/kit';

export const meta: AssetMeta = {
  kind: 'banner',
  name: 'Holiday Offer',
  description:
    'Offer banner for a personalised Santa video: a neon-marquee sign with chasing bulbs that puts the child’s name in lights, a video scrub bar and an airmail stamp, beside a bold headline and a price CTA.',
  tags: ['banner', 'offer', 'christmas', 'santa', 'marquee', 'social'],
};

export const schema = z.object({
  eyebrow: text().default('Ready in 10 minutes'),
  headline: text().default('Santa knows their name'),
  body: textarea().default('A personal video from Santa that says your child’s name, their age and the kind thing they did this year.'),
  cta: text('Button (empty to hide)').default('Make their video · $9.99'),
  chip: text('Chip (empty to hide)').default('Free 15-sec preview'),
  starring: text('Marquee label').default('Starring'),
  childName: text('Child’s name').default('Maya'),
  runtime: text('Video time').default('0:42 / 1:30'),
  photo: image('Child photo for the stamp (optional)').default(''),
  logo: image('Logo (optional)').default(''),
  font: font('Headline font').default('bungee'),
  background: color().default('#FFEDE1'),
  surface: color('Sky glow').default('#FFD3C2'),
  ink: color('Text').default('#3D0E2A'),
  accent: color().default('#FF4F6D'),
  accent2: color('Marquee').default('#7B2CBF'),
  pop: color('Bulbs').default('#FFB627'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'cherry-night': { background: '#2A0A10', surface: '#4A1220', ink: '#FFE8E0', accent: '#FF3D5E', accent2: '#5C0F22', pop: '#F7B32B', headline: 'Their name. In lights.' },
  candy: { font: 'fredoka', background: '#FDF3F8', surface: '#F7DDEB', ink: '#3A1F4A', accent: '#FF7EB6', accent2: '#8A7BFF', pop: '#FFD54F', childName: 'Leo' },
  frost: { font: 'shoulders', background: '#E9EEF1', surface: '#D3DDE3', ink: '#17242E', accent: '#E4572E', accent2: '#2F6F8F', pop: '#FFD27F', headline: 'Santa knows their name', childName: 'Theodore' },
  'last-call': { eyebrow: 'Order by Dec 22', headline: 'Last call for Santa', cta: 'Book Santa · $9.99', chip: 'Delivered Dec 24', body: 'Order by midnight Dec 22 and Santa’s video lands in your inbox on Christmas Eve.' },
};

type P = z.infer<typeof schema> & BannerSize;

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 140;
};

/** Bulb positions around a rectangle's border, evenly spaced. */
function bulbRing(w: number, h: number, inset: number, gap: number) {
  const out: [number, number][] = [];
  const iw = w - inset * 2, ih = h - inset * 2;
  const nx = Math.max(2, Math.round(iw / gap)), ny = Math.max(2, Math.round(ih / gap));
  for (let i = 0; i < nx; i++) out.push([inset + (iw * i) / nx, inset]);
  for (let i = 0; i < ny; i++) out.push([w - inset, inset + (ih * i) / ny]);
  for (let i = 0; i < nx; i++) out.push([w - inset - (iw * i) / nx, h - inset]);
  for (let i = 0; i < ny; i++) out.push([inset, h - inset - (ih * i) / ny]);
  return out;
}

function Marquee({ x, y, w, h, p }: { x: number; y: number; w: number; h: number; p: P }) {
  const r = h * 0.1;
  const bulb = h * 0.032;
  const bulbs = bulbRing(w, h, h * 0.055, h * 0.085);
  const name = p.childName.toUpperCase();
  const nameSize = Math.min(h * 0.32, (w * 0.8) / Math.max(3, name.length * 0.82));
  const label = Math.max(12, Math.round(h * 0.075));
  const stamp = h * 0.36;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h }}>
      {/* hard offset shadow in ink, like a painted sign on a wall */}
      <div style={{ position: 'absolute', left: h * 0.04, top: h * 0.05, width: w, height: h, borderRadius: r, background: p.ink, opacity: 0.9 }} />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: r,
          background: `linear-gradient(160deg, ${p.accent2} 0%, ${hexA(p.ink, 1)} 140%)`,
          boxShadow: `0 0 ${h * 0.5}px ${hexA(p.accent, 0.35)}, inset 0 ${h * 0.01}px 0 ${hexA('#FFFFFF', 0.25)}`,
          overflow: 'hidden',
        }}
      >
        {/* inner panel */}
        <div style={{ position: 'absolute', left: h * 0.11, top: h * 0.11, right: h * 0.11, bottom: h * 0.11, borderRadius: r * 0.6, background: hexA('#000000', 0.18), border: `${Math.max(1, h * 0.006)}px solid ${hexA(p.pop, 0.35)}` }} />
      </div>
      {/* bulbs: alternate lit/dim so the chase reads in a still */}
      <svg width={w} height={h} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
        <defs>
          <radialGradient id="ho-bulb">
            <stop offset="0" stopColor="#FFFDF2" />
            <stop offset="0.45" stopColor={p.pop} />
            <stop offset="1" stopColor={p.pop} stopOpacity="0" />
          </radialGradient>
        </defs>
        {bulbs.map(([bx, by], i) => {
          const lit = i % 3 !== 0;
          return (
            <g key={i}>
              {lit && <circle cx={bx} cy={by} r={bulb * 2.6} fill="url(#ho-bulb)" opacity={0.55} />}
              <circle cx={bx} cy={by} r={bulb} fill={lit ? '#FFF6D8' : hexA(p.pop, 0.45)} stroke={hexA(p.ink, 0.5)} strokeWidth={bulb * 0.25} />
            </g>
          );
        })}
      </svg>
      {/* STARRING / NAME */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: h * 0.16, textAlign: 'center', fontFamily: FONTS.vt323, fontSize: label, letterSpacing: '0.4em', color: p.pop, textTransform: 'uppercase', paddingLeft: '0.4em' }}>
        ★ {p.starring} ★
      </div>
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: h * 0.27,
          height: h * 0.36,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: FONTS.bungee,
          fontSize: nameSize,
          lineHeight: 1,
          color: '#FFF4F0',
          letterSpacing: '0.02em',
          textShadow: `0 0 ${nameSize * 0.08}px ${p.accent}, 0 0 ${nameSize * 0.3}px ${p.accent}, 0 0 ${nameSize * 0.7}px ${hexA(p.accent, 0.7)}`,
          WebkitTextStroke: `${Math.max(1, nameSize * 0.02)}px ${p.accent}`,
          whiteSpace: 'nowrap',
        }}
      >
        {name}
      </div>
      {/* video scrub bar */}
      <div style={{ position: 'absolute', left: h * 0.2, right: h * 0.2, top: h * 0.7, height: h * 0.12, display: 'flex', alignItems: 'center', gap: h * 0.05 }}>
        <div style={{ width: h * 0.12, height: h * 0.12, borderRadius: '50%', background: p.accent, display: 'grid', placeItems: 'center', flex: 'none', boxShadow: `0 0 ${h * 0.06}px ${p.accent}` }}>
          <div style={{ width: 0, height: 0, borderTop: `${h * 0.03}px solid transparent`, borderBottom: `${h * 0.03}px solid transparent`, borderLeft: `${h * 0.045}px solid #FFF4F0`, marginLeft: h * 0.012 }} />
        </div>
        <div style={{ flex: 1, height: h * 0.022, borderRadius: 99, background: hexA('#FFFFFF', 0.22), position: 'relative' }}>
          <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: '46%', borderRadius: 99, background: p.accent }} />
          <div style={{ position: 'absolute', left: '46%', top: '50%', width: h * 0.05, height: h * 0.05, borderRadius: '50%', background: '#FFF4F0', translate: '-50% -50%' }} />
        </div>
        <div style={{ fontFamily: FONTS.vt323, fontSize: Math.max(11, Math.round(h * 0.065)), color: hexA('#FFFFFF', 0.85), flex: 'none' }}>{p.runtime}</div>
      </div>
      {/* airmail stamp, tilted over the top-right corner */}
      <div
        style={{
          position: 'absolute',
          right: -stamp * 0.32,
          top: -stamp * 0.38,
          width: stamp * 0.82,
          height: stamp,
          rotate: '9deg',
          background: '#FFF8F2',
          padding: stamp * 0.07,
          // perforated edge: a grid of holes, unioned with a solid inner rect so only the rim is punched
          WebkitMaskImage: `radial-gradient(circle at ${stamp * 0.045}px ${stamp * 0.045}px, transparent ${stamp * 0.03}px, black ${stamp * 0.032}px), linear-gradient(black, black)`,
          WebkitMaskSize: `${stamp * 0.09}px ${stamp * 0.09}px, calc(100% - ${stamp * 0.09}px) calc(100% - ${stamp * 0.09}px)`,
          WebkitMaskPosition: `-${stamp * 0.045}px -${stamp * 0.045}px, center`,
          WebkitMaskRepeat: 'repeat, no-repeat',
          filter: `drop-shadow(0 ${stamp * 0.04}px ${stamp * 0.06}px ${hexA(p.ink, 0.35)})`,
        }}
      >
        <div style={{ width: '100%', height: '100%', background: p.photo ? `${p.accent2}` : `linear-gradient(170deg, ${p.accent} 0%, ${p.accent2} 100%)`, position: 'relative', overflow: 'hidden', display: 'grid', placeItems: 'center' }}>
          {p.photo ? (
            <img src={p.photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          ) : (
            <svg viewBox="0 0 24 24" width={stamp * 0.42} height={stamp * 0.42}>
              <path d="M12 2.5l2.7 6.1 6.6.6-5 4.4 1.5 6.5L12 16.7 6.2 20.1l1.5-6.5-5-4.4 6.6-.6z" fill={p.pop} />
            </svg>
          )}
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: stamp * 0.04, textAlign: 'center', fontFamily: FONTS.vt323, fontSize: Math.max(9, Math.round(stamp * 0.11)), color: '#FFF4F0', letterSpacing: '0.1em' }}>N. POLE 99¢</div>
        </div>
      </div>
    </div>
  );
}

export default function HolidayOffer(p: P) {
  const { width: W, height: H } = p;
  const stacked = W / H < 1.3;
  const strip = W / H > 3;
  const dark = isDark(p.background);

  // Marquee geometry per layout.
  let mw: number, mh: number, mx: number, my: number;
  if (stacked) {
    mw = W * 0.6;
    mh = mw * 0.6;
    mx = (W - mw) / 2;
    my = H * 0.09;
  } else if (strip) {
    mh = H * 0.56;
    mw = mh * 1.65;
    mx = W - mw - H * 0.38;
    my = (H - mh) / 2 + H * 0.04;
  } else {
    mw = Math.min(W * 0.38, H * 0.9);
    mh = mw * 0.64;
    mx = W - mw - W * 0.07;
    my = (H - mh) / 2;
  }

  const pad = stacked ? W * 0.08 : strip ? H * 0.16 : W * 0.06;
  const colW = stacked ? W - pad * 2 : mx - pad - (strip ? H * 0.2 : W * 0.05);
  const head = stacked ? Math.min(W * 0.072, colW * 0.12) : strip ? Math.min(H * 0.15, colW * 0.07) : Math.min(H * 0.12, colW * 0.118);
  const small = Math.max(13, stacked ? W * 0.024 : strip ? H * 0.06 : H * 0.034);
  const label = Math.max(13, Math.round(small * 1.15));

  const words = p.headline.trim().split(/\s+/);
  const lead = words.slice(0, -1).join(' ');
  const last = words[words.length - 1] ?? '';
  const stripeH = Math.max(8, Math.min(W, H) * (strip ? 0.05 : 0.028));

  // A few soft snow flecks drifting across the sky.
  const flakes = Array.from({ length: 34 }, (_, i) => ({ x: rand(i * 3.3) * W, y: rand(i * 7.1 + 2) * H, s: (0.4 + rand(i * 1.7) * 0.9) * Math.min(W, H) * 0.008 }));

  const textCol: CSSProperties = stacked
    ? { position: 'absolute', left: pad, width: colW, top: my + mh + H * 0.055, textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }
    : { position: 'absolute', left: pad, width: colW, top: 0, bottom: stripeH, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'flex-start' };

  return (
    <div style={{ width: W, height: H, position: 'relative', overflow: 'hidden', color: p.ink, fontFamily: FONTS.outfit }}>
      <Backdrop
        base={p.background}
        grid={{ opacity: dark ? 0.06 : 0.1, size: Math.round(Math.min(W, H) / 24), color: dark ? '255,255,255' : '61,14,42' }}
        lift={dark ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.55)'}
        glows={[
          { x: mx + mw / 2, y: my + mh / 2, size: Math.max(mw, mh) * 2.4, color: hexA(p.accent, dark ? 0.4 : 0.3), opacity: 0.9 },
          { x: stacked ? W * 0.1 : W * 0.12, y: H * 1.05, size: Math.max(W, H) * 0.9, color: hexA(p.accent2, dark ? 0.35 : 0.18), opacity: 0.8 },
          { x: W * 0.95, y: -H * 0.1, size: Math.max(W, H) * 0.6, color: hexA(p.pop, 0.25), opacity: 0.7 },
        ]}
        grain={dark ? 0.06 : 0.04}
        vignette={dark ? 0.5 : 0.06}
      >
        {/* warm sunset sky band behind everything */}
        <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(180deg, transparent 30%, ${hexA(p.surface, 0.85)} 100%)` }} />
        {flakes.map((f, i) => (
          <div key={i} style={{ position: 'absolute', left: f.x, top: f.y, width: f.s * 2, height: f.s * 2, borderRadius: '50%', background: dark ? hexA('#FFFFFF', 0.5) : hexA('#FFFFFF', 0.9), boxShadow: dark ? undefined : `0 0 0 ${Math.max(1, f.s * 0.3)}px ${hexA(p.accent2, 0.08)}` }} />
        ))}
      </Backdrop>

      <Marquee x={mx} y={my} w={mw} h={mh} p={p} />

      <div style={textCol}>
        {p.logo && <img src={p.logo} alt="" style={{ height: small * 2, marginBottom: small * 0.8, objectFit: 'contain' }} />}
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: label * 0.45,
            padding: `${label * 0.15}px ${label * 0.7}px`,
            borderRadius: 999,
            background: p.ink,
            color: dark ? p.background : '#FFF4F0',
            fontFamily: FONTS.vt323,
            fontSize: label,
            letterSpacing: '0.18em',
            textTransform: 'uppercase',
          }}
        >
          <span style={{ width: label * 0.4, height: label * 0.4, borderRadius: '50%', background: p.pop, boxShadow: `0 0 ${label * 0.6}px ${p.pop}` }} />
          {p.eyebrow}
        </span>
        <div
          style={{
            ...displayFace(p.font),
            fontSize: head,
            lineHeight: 0.98,
            letterSpacing: p.font === 'bungee' ? '-0.01em' : '-0.02em',
            textTransform: 'uppercase',
            marginTop: small * 0.8,
            color: p.ink,
            textWrap: 'balance',
          }}
        >
          {lead && <>{lead} </>}
          <span style={{ color: p.accent, textShadow: `${head * 0.05}px ${head * 0.05}px 0 ${p.ink}` }}>{last}</span>
        </div>
        {!strip && p.body && <div style={{ fontSize: small * 1.05, lineHeight: 1.45, marginTop: small * 0.8, maxWidth: colW * (stacked ? 1 : 0.9), color: hexA(p.ink, 0.85) }}>{p.body}</div>}
        {(p.cta || p.chip) && (
          <div style={{ display: 'flex', alignItems: 'center', gap: small * 0.9, marginTop: small * (strip ? 0.7 : 1.3), flexWrap: 'wrap', justifyContent: stacked ? 'center' : 'flex-start' }}>
            {p.cta && (
              <span
                style={{
                  padding: `${small * 0.6}px ${small * 1.2}px`,
                  borderRadius: 999,
                  fontWeight: 800,
                  fontSize: small * 0.98,
                  color: '#FFF4F0',
                  background: p.accent,
                  border: `${Math.max(2, small * 0.12)}px solid ${p.ink}`,
                  boxShadow: `${small * 0.25}px ${small * 0.25}px 0 ${p.ink}`,
                  whiteSpace: 'nowrap',
                }}
              >
                {p.cta}
              </span>
            )}
            {p.chip && !strip && (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: small * 0.4, fontFamily: FONTS.vt323, fontSize: label, letterSpacing: '0.08em', color: p.ink, whiteSpace: 'nowrap' }}>
                <span style={{ color: p.accent }}>▶</span> {p.chip}
              </span>
            )}
          </div>
        )}
      </div>

      {/* airmail stripe along the bottom edge */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: stripeH,
          background: `repeating-linear-gradient(-45deg, ${p.accent} 0 ${stripeH * 0.9}px, #FFF8F2 ${stripeH * 0.9}px ${stripeH * 1.3}px, ${p.accent2} ${stripeH * 1.3}px ${stripeH * 2.2}px, #FFF8F2 ${stripeH * 2.2}px ${stripeH * 2.6}px)`,
        }}
      />
    </div>
  );
}
