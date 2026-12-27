import { z } from 'zod';
import { color, font, image, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, BannerSize } from '@/lib/types';
import { Grain, displayFace, rand } from '@/kit';
import { Halftone, Jelly, Lid, Plate, burst, type DishColors } from './dish';

export const meta: AssetMeta = {
  kind: 'banner',
  name: 'Grand Opening Banner',
  description: 'A day-glo fight-poster bill for a restaurant opening: split-fountain ink, headline type as big as the sheet allows, and a lid flying off a wobbling jelly.',
  tags: ['restaurant', 'grand opening', 'poster', 'social', 'local business'],
};

export const schema = z.object({
  venue: text('Restaurant').default('Big Spoon'),
  line1: text('Headline line 1').default('Grand'),
  line2: text('Headline line 2').default('Opening'),
  date: text('Date').default('Fri 22 Jan'),
  time: text('Time').default('Doors 6 PM'),
  address: text('Address').default('218 Alder Street'),
  link: text('Booking link').default('bigspoon.example'),
  offerTop: text('Offer: big (empty to hide)').default('Free jelly'),
  offerSub: text('Offer: small').default('First 100 guests'),
  font: font('Headline font').default('anton'),
  paper: color('Paper').default('#FDF3F8'),
  ink: color('Ink').default('#3A1F4A'),
  fountain1: color('Fountain: top').default('#FF6BAE'),
  fountain2: color('Fountain: middle').default('#B7A8FF'),
  fountain3: color('Fountain: bottom').default('#7FE3D8'),
  tag: color('Offer burst').default('#FFF3A6'),
  jelly: color('Jelly').default('#FF3D93'),
  lid: color('Lid').default('#B9ADFF'),
  trim: color('Plate trim').default('#4FD1C5'),
  logo: image('Logo (replaces the name)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  citrus: { venue: 'Pip & Pith', line1: 'Now', line2: 'Open', date: 'Sat 6 Feb', time: 'Brunch 9 AM', address: '40 Canal Row', link: 'pipandpith.example', offerTop: 'Free juice', offerSub: 'All opening day', paper: '#FFF8E1', ink: '#1C2B1A', fountain1: '#FF7A00', fountain2: '#FFC62E', fountain3: '#8BD450', tag: '#FFFFFF', jelly: '#FF5A1F', lid: '#FFD27A', trim: '#2BB24C' },
  cherry: { venue: 'Lucille\'s Diner', line1: 'We\'re', line2: 'Back', date: 'Thu 4 Mar', time: 'From 7 AM', address: '9 Station Road', link: 'lucilles.example', offerTop: 'Pie on us', offerSub: 'Until it runs out', font: 'bebas', paper: '#FFE8E0', ink: '#2A0A10', fountain1: '#F2334F', fountain2: '#FF8A5C', fountain3: '#FFCF6B', tag: '#FFE8E0', jelly: '#D3122F', lid: '#F5C6AA', trim: '#F7B32B' },
  matcha: { venue: 'Kettle House', line1: 'Second', line2: 'Helping', date: 'Sun 14 Mar', time: 'Doors 11 AM', address: '71 Mill Lane', link: 'kettlehouse.example', offerTop: 'Tea for two', offerSub: 'Opening weekend', font: 'archivo', paper: '#EEF1E6', ink: '#1E2A1A', fountain1: '#9CC25A', fountain2: '#D9DE8A', fountain3: '#F2C14E', tag: '#FFFFFF', jelly: '#5F9A2E', lid: '#DCE3CC', trim: '#E85D3F' },
  'late-night': { venue: 'Big Spoon', line1: 'After', line2: 'Hours', date: 'Every Friday', time: '10 PM to 2 AM', offerTop: 'Half price', offerSub: 'After midnight', paper: '#1A0B2B', ink: '#1A0B2B', fountain1: '#FF2E88', fountain2: '#B026FF', fountain3: '#3FB8FF', tag: '#FFD600', jelly: '#FF5CAB', lid: '#D9C2FF', trim: '#FFD600' },
  'no-offer': { offerTop: '', offerSub: '' },
};

type P = z.infer<typeof schema> & BannerSize;

/** Rough set width of a headline line in ems, for fitting it to a column. */
const EM: Partial<Record<P['font'], number>> = { anton: 0.455, bebas: 0.41, archivo: 0.74, shoulders: 0.44 };

export default function GrandOpening(p: P) {
  const { width: W, height: H } = p;
  const strip = W / H > 3;
  const stacked = W / H < 1.3;
  const S = Math.min(W, H);
  const edge = S * (strip ? 0.05 : 0.036); // unprinted paper margin
  const iw = W - edge * 2;
  const ih = H - edge * 2;
  const pad = S * (strip ? 0.06 : 0.045);
  const barH = strip ? ih * 0.23 : stacked ? ih * 0.115 : ih * 0.145;
  const headH = strip ? 0 : S * 0.075;
  const c: DishColors = { jelly: p.jelly, lid: p.lid, lining: p.fountain1, plate: '#FFF9FC', trim: p.trim, cherry: '#D9143A' };

  const em = EM[p.font] ?? 0.62;
  const track = -0.012;
  const lines = strip ? [`${p.line1} ${p.line2}`.trim()] : [p.line1, p.line2].filter(Boolean);
  const longest = Math.max(...lines.map((l) => l.length), 1);
  const colW = strip ? iw * 0.7 : stacked ? iw - pad * 2 : iw * 0.57;
  const roomH = strip ? (ih - barH) * 1.04 : stacked ? ih * 0.37 : ih - barH - headH - pad * 1.7;
  const lead = p.font === 'archivo' ? 0.9 : 1.02;
  const size = Math.min(roomH / (lines.length * lead), colW / (longest * em));

  // Dish: stands on the bar at the right, always clear of the top edge.
  const k = strip ? (ih - barH) / 610 : stacked ? (iw * 0.63) / 700 : Math.min((iw * 0.46) / 700, (ih - barH) / 806);
  const dx = strip ? iw - 390 * k : stacked ? iw - 362 * k : iw - 366 * k;
  const dy = ih - barH - 78 * k;
  const mono = { fontFamily: FONTS.mono, fontWeight: 700 as const, letterSpacing: '0.02em', textTransform: 'uppercase' as const };
  const small = strip ? ih * 0.078 : stacked ? S * 0.03 : S * 0.037;
  const tagR = strip ? ih * 0.25 : stacked ? iw * 0.155 : Math.min(ih * 0.185, iw * 0.105);
  const tagX = strip ? dx - 375 * k : stacked ? pad + tagR * 1.05 : dx - 285 * k;
  const tagY = strip ? tagR * 1.25 : stacked ? dy - 130 * k : pad * 0.8 + headH + tagR * 1.12;
  const tagSize = (tagR * 1.42) / Math.max(4, ...p.offerTop.split(' ').map((w) => w.length)) / 0.47;

  return (
    <div style={{ position: 'relative', width: W, height: H, overflow: 'hidden', background: p.paper, color: p.ink }}>
      <div style={{ position: 'absolute', left: edge, top: edge, width: iw, height: ih, overflow: 'hidden', background: `linear-gradient(${strip ? 100 : 176}deg, ${p.fountain1} 0%, ${p.fountain1} 14%, ${p.fountain2} 56%, ${p.fountain3} 94%)` }}>
        <svg width={iw} height={ih} viewBox={`0 0 ${iw} ${ih}`} style={{ position: 'absolute', inset: 0 }}>
          {/* The inks meet in a halftone, and light fans out from under the lid. */}
          <g opacity="0.5">
            {Array.from({ length: 14 }, (_, i) => {
              const a = (i / 14) * Math.PI * 2 + 0.1;
              const L = Math.hypot(iw, ih);
              return <path key={i} d={`M${dx} ${dy - 200 * k}L${dx + Math.cos(a) * L} ${dy - 200 * k + Math.sin(a) * L}L${dx + Math.cos(a + 0.2) * L} ${dy - 200 * k + Math.sin(a + 0.2) * L}Z`} fill={p.paper} opacity="0.32" />;
            })}
          </g>
          <g opacity="0.55">
            <Halftone w={iw} h={ih} step={S * 0.021} color={p.fountain1} from={1.02} to={0.2} max={0.6} />
          </g>
          <circle cx={dx} cy={dy - 210 * k} r={420 * k} fill={p.paper} opacity="0.4" />
        </svg>

        {/* Top line of the bill */}
        {!strip && (
          <div style={{ position: 'absolute', left: pad, right: pad, top: pad * 0.8, height: headH, display: 'flex', alignItems: 'center', gap: small * 0.9, borderBottom: `${Math.max(2, S * 0.005)}px solid ${p.ink}`, paddingBottom: pad * 0.32 }}>
            {p.logo ? <img src={p.logo} alt="" style={{ height: headH * 0.85, objectFit: 'contain' }} /> : <div style={{ ...displayFace(p.font), fontSize: headH * 0.86, lineHeight: 1, textTransform: 'uppercase', whiteSpace: 'nowrap' }}>{p.venue}</div>}
            <div style={{ width: small * 0.5, height: small * 0.5, borderRadius: '50%', background: p.ink }} />
            <div style={{ ...mono, fontSize: small, whiteSpace: 'nowrap' }}>{p.address}</div>
          </div>
        )}

        {/* Headline */}
        <div
          style={{
            position: 'absolute',
            left: pad,
            top: strip ? 0 : pad * 0.8 + headH + pad * 0.62,
            height: strip ? ih - barH : roomH,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: stacked ? 'flex-start' : 'center',
            ...displayFace(p.font),
            fontSize: size,
            lineHeight: lead,
            letterSpacing: `${track}em`,
            textTransform: 'uppercase',
            whiteSpace: 'nowrap',
          }}
        >
          {lines.map((l) => (
            <div key={l}>{l}</div>
          ))}
        </div>

        {/* Dish */}
        <svg width={iw} height={ih} viewBox={`0 0 ${iw} ${ih}`} style={{ position: 'absolute', inset: 0 }}>
          <g transform={`translate(${dx} ${dy}) scale(${k})`}>
            <Plate c={c} id="go-p" shadow={p.ink} />
            <Jelly c={c} id="go-j" lean={-26} squash={1.02} />
            {/* Drops thrown off by the lid */}
            {!stacked && Array.from({ length: 9 }, (_, i) => {
              const a = -2.75 + (i / 8) * 1.75;
              const r = 330 + rand(i * 3.3) * 90;
              return <circle key={i} cx={Math.cos(a) * r - 30} cy={-150 + Math.sin(a) * r * 0.86} r={7 + rand(i * 7.1) * 11} fill={i % 3 === 0 ? p.trim : i % 3 === 1 ? p.jelly : p.paper} />;
            })}
            <g transform={`translate(${strip ? 186 : 140} ${strip ? -322 : -432}) rotate(${strip ? 36 : 27}) scale(${strip ? 0.66 : 0.86})`}>
              <Lid c={c} id="go-l" view={0.72} />
            </g>
          </g>
          {p.offerTop && (
            <g transform={`translate(${tagX} ${tagY}) rotate(-11)`}>
              <polygon points={burst(tagR, tagR * 0.8, 15)} fill={p.ink} transform={`translate(${tagR * 0.05} ${tagR * 0.07})`} />
              <polygon points={burst(tagR, tagR * 0.8, 15)} fill={p.tag} />
            </g>
          )}
        </svg>
        {p.offerTop && (
          <div style={{ position: 'absolute', left: tagX - tagR, top: tagY - tagR, width: tagR * 2, height: tagR * 2, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', rotate: '-11deg', textAlign: 'center' }}>
            <div style={{ ...displayFace('anton'), fontSize: Math.min(tagSize, tagR * (strip ? 0.6 : p.offerTop.split(' ').length > 2 ? 0.44 : 0.52)), lineHeight: 1.02, textTransform: 'uppercase', width: tagR * 1.5 }}>
              {p.offerTop.split(' ').length > 2 ? p.offerTop : p.offerTop.split(' ').map((w) => <div key={w}>{w}</div>)}
            </div>
            {!strip && <div style={{ ...mono, letterSpacing: 0, fontSize: tagR * 0.15, lineHeight: 1.12, marginTop: tagR * 0.03, maxWidth: tagR * 1.2 }}>{p.offerSub}</div>}
          </div>
        )}

        {/* The bill's black bar */}
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: barH, background: p.ink, color: p.fountain1, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: `0 ${pad}px`, gap: pad }}>
          <div style={{ ...displayFace(p.font), fontSize: Math.min(barH * 0.62, iw * 0.052), lineHeight: 1, textTransform: 'uppercase', whiteSpace: 'nowrap', display: 'flex', gap: '0.5em' }}>
            <span style={{ color: p.fountain1 }}>{p.date}</span>
            <span style={{ color: p.fountain3 }}>{p.time}</span>
          </div>
          <div style={{ ...mono, fontSize: strip ? small * 0.98 : small, color: p.tag, whiteSpace: 'nowrap' }}>{strip ? `${p.address} / ${p.link}` : p.link}</div>
        </div>
      </div>
      <Grain opacity={0.28} />
    </div>
  );
}
