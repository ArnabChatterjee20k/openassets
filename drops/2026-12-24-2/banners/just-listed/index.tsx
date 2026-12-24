import { z } from 'zod';
import { color, font, image, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, BannerSize } from '@/lib/types';
import { Grain, displayFace, hexA, rand, shade } from '@/kit';
import { DuskHouse, arch, type HouseColors } from './house';

export const meta: AssetMeta = {
  kind: 'banner',
  name: 'Just Listed Banner',
  description: 'New-listing post: the street number set as big as the house, price and facts beside it, and the front door open at dusk. Works for sold, price-drop and open-house posts too.',
  tags: ['real estate', 'just listed', 'listing', 'property', 'open house', 'social'],
};

export const schema = z.object({
  status: text('Hanging sign').default('Just listed'),
  number: text('Street number').default('1420'),
  street: text('Street').default('Juniper Row'),
  price: text('Price (empty to hide)').default('$685,000'),
  facts: text('Facts').default('3 bd / 2 ba / 1,840 sq ft'),
  body: textarea('Body').default('Spanish Revival, 1928. New roof, original tile, and a front door that catches the last light.'),
  cta: text('Button (empty to hide)').default('Book a viewing'),
  agent: text('Agency').default('Latchlight Homes'),
  photo: image('Listing photo (replaces the house)').default(''),
  font: font('Number font').default('bungee'),
  background: color('Sky').default('#2B1B2E'),
  surface: color('Shadowed walls').default('#6A3F5C'),
  horizon: color('Horizon').default('#C2446F'),
  textColor: color('Text and plaster').default('#FFE9D6'),
  accent: color('Roof').default('#FF8E5E'),
  accent2: color('Door and sign').default('#E5487A'),
  light: color('Window light').default('#FFD27F'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  sold: { status: 'Sold', body: 'Eleven days on the market, four offers, one very happy family. Yours could be next.', cta: 'Value my home', price: '$702,500', background: '#2A0A10', surface: '#6B2230', horizon: '#A8243B', textColor: '#FFE8E0', accent: '#F5A47C', accent2: '#E3173E', light: '#F7B32B' },
  'price-improved': { status: 'New price', number: '88', street: 'Harbour Steps', price: '$549,000', facts: '2 bd / 2 ba / 1,120 sq ft', body: 'Down $30,000 this week. Harbour light in every room and a berth at the end of the path.', background: '#021B26', surface: '#14525F', horizon: '#1B7FA6', textColor: '#E6FFFA', accent: '#FF7A59', accent2: '#0FA08A', light: '#FFE08A' },
  'open-house': { status: 'Open house', price: 'Sat Jan 9', facts: '4:30 to 7 pm / no booking needed', body: 'Come at dusk, when the lamps are on. Tea in the kitchen, keys on the hook.', cta: 'Add to calendar', background: '#14281F', surface: '#41624E', horizon: '#A9824A', textColor: '#FFF3E0', accent: '#EE8A5E', accent2: '#C9463D', light: '#FFD98C' },
  'private-sale': { status: 'Private sale', number: '7', street: 'Orchard Mews', price: 'POA', facts: '5 bd / 4 ba / 4,200 sq ft', font: 'gloock', body: 'Shown by appointment only. Ask us for the brochure.', cta: 'Request brochure', background: '#0D0D0F', surface: '#3A352C', horizon: '#5C4A28', textColor: '#F3EDE2', accent: '#C9A45C', accent2: '#7A6233', light: '#F2DDA4' },
};

type P = z.infer<typeof schema> & BannerSize;

/** Low hills with a few lit windows, on the house's stage. */
function Hills({ p }: { p: P }) {
  const far = shade(p.horizon, -0.42);
  const near = shade(p.surface, -0.42);
  return (
    <g>
      <path d="M-3000 540C-2600 460 -2200 500 -1800 470S-1000 520 -640 450S-120 400 120 460S640 380 900 440S1500 500 1900 450S2700 500 3000 460V620H-3000Z" fill={far} />
      <path d="M-3000 580C-2500 520 -2000 570 -1500 540S-800 560 -480 510S0 540 300 530S900 500 1200 540S2200 520 3000 560V640H-3000Z" fill={near} />
      {Array.from({ length: 46 }, (_, i) => {
        const x = -1500 + rand(i * 2.7) * 3200;
        const y = 566 + rand(i * 6.1) * 30;
        return <rect key={i} x={x.toFixed(0)} y={y.toFixed(0)} width="6" height="7" fill={p.light} opacity={(0.35 + rand(i) * 0.6).toFixed(2)} />;
      })}
    </g>
  );
}

/** The status hangs from the top edge like a yard sign. */
function HangingSign({ p, size, drop }: { p: P; size: number; drop: number }) {
  if (!p.status) return null;
  const chain = { position: 'absolute' as const, top: -drop, width: Math.max(2, size * 0.09), height: drop + 2, background: p.textColor, opacity: 0.8 };
  return (
    <div style={{ position: 'relative', alignSelf: 'flex-start', marginTop: drop }}>
      <span style={{ ...chain, left: size * 0.7 }} />
      <span style={{ ...chain, right: size * 0.7 }} />
      <div style={{ ...displayFace(p.font === 'bungee' ? 'bungee' : p.font), fontSize: size, lineHeight: 1, textTransform: 'uppercase', whiteSpace: 'nowrap', padding: `${size * 0.42}px ${size * 0.72}px`, color: '#FFF6EC', background: p.accent2, borderRadius: size * 0.18, boxShadow: `inset 0 0 0 ${size * 0.09}px ${hexA('#FFF6EC', 0.28)}, 0 ${size * 0.3}px ${size * 0.9}px ${hexA('#000000', 0.35)}` }}>{p.status}</div>
    </div>
  );
}

export default function JustListedBanner(p: P) {
  const { width: W, height: H } = p;
  const stacked = W / H < 1.3;
  const strip = W / H > 3;
  const u = stacked ? W / 1080 : strip ? H / 396 : Math.min(W / 1200, H / 630);

  // House stage: 1000 units wide, ground at 610.
  const k = stacked ? W / 1010 : strip ? (H * 0.98) / 560 : Math.min((W * 0.62) / 1000, (H * 0.8) / 560);
  const ground = stacked ? H * 0.56 : strip ? H * 0.94 : H * 0.85;
  const artX = stacked ? (W - 1000 * k) / 2 : W - 1000 * k - (strip ? 40 * u : W * 0.004);
  const artY = ground - 610 * k;
  const pad = stacked ? 64 * u : strip ? 56 * u : 58 * u;

  // The street number fills its column whatever its length.
  const digits = Math.max(2.6, p.number.length * (p.font === 'bungee' ? 0.7 : 0.6));
  const numCol = stacked ? 480 * u : strip ? 390 * u : artX - pad + 26 * k;
  const num = Math.min(numCol / digits, (stacked ? 230 : strip ? 190 : 216) * u);
  const streetW = stacked ? 420 * u : strip ? 400 * u : numCol;
  const streetSize = Math.min((stacked ? 60 : strip ? 48 : 52) * u, streetW / (p.street.length * (p.font === 'bungee' ? 0.7 : 0.56)));
  const house: HouseColors = { background: p.background, surface: p.surface, plaster: p.textColor, roof: p.accent, bloom: p.accent2, light: p.light };

  const number = (
    <div style={{ ...displayFace(p.font), fontSize: num, lineHeight: 0.86, letterSpacing: '-0.03em', color: p.textColor, whiteSpace: 'nowrap', textShadow: `${num * 0.035}px ${num * 0.035}px 0 ${p.accent2}` }}>{p.number}</div>
  );
  const street = <div style={{ ...displayFace(p.font), fontSize: streetSize, lineHeight: 1, color: p.accent, whiteSpace: 'nowrap', textTransform: p.font === 'bungee' ? 'uppercase' : 'none' }}>{p.street}</div>;
  const price = p.price && <div style={{ fontFamily: FONTS.outfit, fontWeight: 800, fontSize: (stacked ? 62 : strip ? 54 : 50) * u, lineHeight: 1, letterSpacing: '-0.03em' }}>{p.price}</div>;
  const facts = <div style={{ fontFamily: FONTS.vt323, fontSize: (stacked ? 40 : strip ? 32 : 31) * u, lineHeight: 1, color: p.light, whiteSpace: 'nowrap' }}>{p.facts}</div>;
  const cta = p.cta && (
    <span style={{ display: 'inline-block', fontFamily: FONTS.outfit, fontWeight: 800, fontSize: (stacked ? 32 : 22) * u, lineHeight: 1, padding: `${(stacked ? 24 : 16) * u}px ${(stacked ? 38 : 26) * u}px`, color: p.background, background: p.light, borderRadius: `${(stacked ? 40 : 28) * u}px ${(stacked ? 40 : 28) * u}px ${6 * u}px ${6 * u}px`, whiteSpace: 'nowrap', boxShadow: `0 0 ${40 * u}px ${hexA(p.light, 0.35)}` }}>{p.cta}</span>
  );

  // A photo sits in the doorway shape instead of the drawing.
  const ph = stacked ? { w: W * 0.78, h: ground * 0.86 } : { w: Math.min(W * 0.4, H * 0.95), h: H * (strip ? 0.86 : 0.8) };
  const phX = stacked ? W / 2 : W - ph.w / 2 - W * 0.05;

  return (
    <div style={{ width: W, height: H, position: 'relative', overflow: 'hidden', background: p.background, color: p.textColor, fontFamily: FONTS.outfit }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: W, height: ground + 4, background: `linear-gradient(180deg, ${p.background} 0%, ${shade(p.background, 0.06)} 34%, ${p.horizon} 86%, ${p.accent} 112%)` }} />
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
        {Array.from({ length: 54 }, (_, i) => (
          <circle key={i} cx={rand(i * 3.1) * W} cy={rand(i * 7.3) * ground * 0.52} r={(0.7 + rand(i) * 1.3) * u} fill={p.textColor} opacity={0.25 + rand(i * 2) * 0.55} />
        ))}
        <g transform={`translate(${artX} ${artY}) scale(${k})`}>
          <Hills p={p} />
          {p.photo ? <rect x="-3000" y="610" width="6000" height="900" fill={shade(p.background, -0.35)} /> : <DuskHouse c={house} id="jl" />}
        </g>
        {p.photo && (
          <>
            <clipPath id="jl-photo"><path d={arch(phX, ground, ph.w, ph.h)} /></clipPath>
            <path d={arch(phX, ground + 8 * u, ph.w + 28 * u, ph.h + 22 * u)} fill={p.accent} />
            <image href={p.photo} x={phX - ph.w / 2} y={ground - ph.h} width={ph.w} height={ph.h} preserveAspectRatio="xMidYMid slice" clipPath="url(#jl-photo)" />
          </>
        )}
      </svg>
      {/* Quiet the ground and sky behind the copy */}
      <div style={{ position: 'absolute', inset: 0, background: stacked ? `linear-gradient(180deg, transparent 54%, ${hexA(shade(p.background, -0.3), 0.72)} 66%)` : `linear-gradient(90deg, ${hexA(p.background, 0.72)} 0%, ${hexA(p.background, 0.5)} 28%, transparent 48%)` }} />
      <Grain opacity={0.22} />

      {stacked ? (
        <>
          <div style={{ position: 'absolute', left: pad, top: 0, display: 'flex' }}>
            <HangingSign p={p} size={38 * u} drop={48 * u} />
          </div>
          <div style={{ position: 'absolute', left: pad, right: pad, top: ground + 70 * u, display: 'flex', alignItems: 'center', gap: 44 * u }}>
            {number}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 * u }}>
              {street}
              {price}
              {facts}
            </div>
          </div>
          <div style={{ position: 'absolute', left: pad, right: pad, bottom: 62 * u, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 40 * u }}>
            <div style={{ fontWeight: 500, fontSize: 28 * u, lineHeight: 1.36, maxWidth: 560 * u }}>
              {p.body}
              <div style={{ marginTop: 10 * u, fontWeight: 800, color: p.accent }}>{p.agent}</div>
            </div>
            {cta}
          </div>
        </>
      ) : strip ? (
        <div style={{ position: 'absolute', left: pad, top: 0, bottom: 0, display: 'flex', alignItems: 'stretch', gap: 40 * u }}>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <HangingSign p={p} size={26 * u} drop={44 * u} />
            <div style={{ marginTop: 50 * u }}>{number}</div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 17 * u, paddingTop: 12 * u }}>
            {street}
            {price}
            {facts}
            {p.cta && <div style={{ marginTop: 8 * u }}>{cta}</div>}
          </div>
        </div>
      ) : (
        <div style={{ position: 'absolute', left: pad, top: 0, width: numCol, height: H, display: 'flex', flexDirection: 'column' }}>
          <HangingSign p={p} size={25 * u} drop={38 * u} />
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', paddingBottom: 14 * u }}>
            {number}
            <div style={{ marginTop: 16 * u }}>{street}</div>
            <div style={{ marginTop: 26 * u }}>{price}</div>
            <div style={{ marginTop: 10 * u }}>{facts}</div>
            {p.body && <div style={{ fontWeight: 500, fontSize: 20.5 * u, lineHeight: 1.4, marginTop: 16 * u, maxWidth: 372 * u, opacity: 0.92 }}>{p.body}</div>}
            <div style={{ marginTop: 24 * u, display: 'flex', alignItems: 'center', gap: 20 * u, whiteSpace: 'nowrap' }}>
              {cta}
              <span style={{ fontWeight: 500, fontSize: 19 * u, opacity: 0.88 }}>{p.agent}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
