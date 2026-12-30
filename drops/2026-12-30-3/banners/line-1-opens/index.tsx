import { z } from 'zod';
import { FONTS } from '@/lib/fonts';
import { color, font, image, text, textarea } from '@/lib/params';
import type { AssetMeta, BannerSize } from '@/lib/types';
import { FilmOverlay, displayFace, hexA, mix, rand, shade } from '@/kit';
import { Collar, Mark, Stop, Tube, at, beside, d, trace, type V } from './pipes';

export const meta: AssetMeta = {
  kind: 'banner',
  name: 'Line 1 Opens',
  description: 'Opening-day banner for a heat network: two glowing pipes cross the frame as a transit diagram, with real stops along them and a sign-sized headline.',
  tags: ['opening', 'launch', 'utility', 'heating', 'transit map', 'infrastructure', 'social'],
};

export const schema = z.object({
  brand: text('Brand').default('Hotfoot'),
  eyebrow: text('Line above the headline').default('Line 1 opens Monday 1 February'),
  line1: text('Headline, line 1').default('Heat is now'),
  line2: text('Headline, line 2').default('arriving'),
  body: textarea('Body').default('Spare heat from Dunmore Glassworks, piped to 2,140 homes. Connect free until 31 March.'),
  cta: text('Button (empty to hide)').default('Check your address'),
  stops: text('Stops, separated by commas').default('Dunmore Glassworks, Quay Street, Market Hall, Tanner Baths, Library, Elm Rise'),
  font: font('Headline font').default('shoulders'),
  background: color('Background').default('#1A0A06'),
  plate: color('Street blocks').default('#2A110A'),
  textColor: color('Text').default('#FFEDE0'),
  flow: color('Flow pipe').default('#FF4D00'),
  back: color('Return pipe').default('#FFB000'),
  disc: color('Stop marker').default('#FFF6EC'),
  logo: image('Logo (replaces the mark)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'daylight-map': { background: '#F5F1E8', plate: '#E8E1D2', textColor: '#1A0A06', flow: '#E3230F', back: '#FF9A1F', disc: '#FFFFFF' },
  blueprint: { background: '#0F3B8C', plate: '#13469F', textColor: '#EAF2FF', flow: '#FFDD00', back: '#7FB2FF', disc: '#FFFFFF', line1: 'We dig on', line2: 'your street', eyebrow: 'Quay Street, 11 to 29 January', body: 'One lane stays open. Homes on both sides can join while the trench is open.', cta: 'See the dates' },
  'free-connection': { background: '#FF4D00', plate: '#F04500', textColor: '#1A0A06', flow: '#FFEDE0', back: '#FFC233', disc: '#1A0A06', line1: 'Join free', line2: 'by 31 March', eyebrow: 'Homes on Line 1', body: 'We fit the unit, take the old boiler away and fill in the hole. After March it is £450.', cta: 'Book a visit' },
  'line-2': { background: '#12001F', plate: '#1F0633', textColor: '#FBEFFF', flow: '#FF2E88', back: '#B026FF', disc: '#FFFFFF', eyebrow: 'Line 2 public meeting, 18 February', line1: 'Where should', line2: 'it go next?', body: 'Pick a route with the engineers. Market Hall, 7 pm, soup and warm socks provided.', cta: 'Save a seat', stops: 'Market Hall, Cooper Lane, Northgate, Mill School, The Heights, Weir Park' },
};

type P = z.infer<typeof schema> & BannerSize;

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 110;
};

/** A faint street plan: uneven blocks with a few corners cut at 45 degrees. */
function Streets({ W, H, u, fill }: { W: number; H: number; u: number; fill: string }) {
  const out = [];
  let x = -u * 0.6;
  for (let i = 0; x < W; i++) {
    const w = u * (0.9 + rand(i * 3.3) * 1.2);
    let y = -u * rand(i * 5.1);
    for (let j = 0; y < H; j++) {
      const h = u * (0.7 + rand(i * 7.7 + j * 2.9) * 1.3);
      const c = rand(i * 2.1 + j * 9.4) > 0.72 ? u * 0.3 : 0;
      out.push(<path key={`${i}-${j}`} d={`M${x} ${y}H${x + w - c}L${x + w} ${y + c}V${y + h}H${x}Z`} />);
      y += h + u * 0.13;
    }
    x += w + u * 0.13;
  }
  return <g fill={fill}>{out}</g>;
}

export default function Line1Opens(p: P) {
  const { width: W, height: H } = p;
  const tall = W / H < 1.3;
  const strip = W / H > 3;
  const dark = isDark(p.background);
  const names = p.stops.split(',').map((s) => s.trim()).filter(Boolean).slice(0, 6);

  const pad = tall ? W * 0.07 : Math.max(W * 0.045, H * 0.08);
  const w = tall ? H * 0.066 : H * (strip ? 0.12 : 0.092); // pipe width
  const gap = w * 0.18;
  const low = tall ? H * 0.725 : H * (strip ? 0.8 : 0.765);
  const high = tall ? H * 0.53 : H * (strip ? 0.32 : 0.33);
  const bend = tall ? W * 0.29 : W * (strip ? 0.42 : 0.4);
  const top = bend + (low - high);
  const r = w * 1.5;

  const route = trace([[-w * 2, low], [bend, low], [top, high], [W + w * 2, high]], r);
  const flow = beside(route, -(w + gap) / 2);
  const back = beside(route, (w + gap) / 2);
  const len = (x: number) => {
    // Fraction of the route where it passes x (it only ever runs left to right).
    let lo = 0;
    let hi = 1;
    for (let i = 0; i < 24; i++) {
      const m = (lo + hi) / 2;
      if (at(route, m).x < x) lo = m;
      else hi = m;
    }
    return lo;
  };

  // Stops: three on each level run.
  const lowXs = tall ? [pad + w * 0.5] : [pad + w * 0.5, mix(pad + w * 0.5, bend - r - w * 0.2, 0.52), bend - r - w * 0.2];
  const highFrom = top + r + w * 0.2;
  const highTo = W - pad - w * (tall ? 1.1 : 0.9);
  const highXs = tall ? [highFrom, mix(highFrom, highTo, 0.5), highTo] : [highFrom, mix(highFrom, highTo, 0.5), highTo];
  const xs = [...lowXs, ...highXs];
  const shown = tall ? [names[0], names[2], names[3], names[5]] : names;

  // Each line may run until it would meet the rising pipe at its own height.
  const headW = tall ? W - pad * 2 : top - pad - w * 1.55;
  const line2W = tall ? headW : bend + (low - high) * 0.46 - pad - w;
  const head = Math.min(headW / (p.line1.length * 0.43), line2W / (p.line2.length * 0.43), tall ? H * 0.17 : H * (strip ? 0.235 : 0.215));
  const small = tall ? W * 0.029 : strip ? H * 0.062 : H * 0.038;
  const label = tall ? W * 0.0235 : strip ? H * 0.05 : H * 0.0285;
  const span = w * 2 + gap + w * 0.36;

  const brand = (
    <div style={{ display: 'flex', alignItems: 'center', gap: small * 0.55 }}>
      {p.logo ? <img src={p.logo} alt="" style={{ height: small * 1.7, objectFit: 'contain' }} /> : <Mark size={small * 1.55} flow={p.flow} back={p.back} />}
      {!p.logo && <span style={{ ...displayFace('shoulders'), fontSize: small * 1.75, lineHeight: 1, letterSpacing: '0.01em', textTransform: 'uppercase' }}>{p.brand}</span>}
    </div>
  );
  const button = p.cta && (
    <span style={{ display: 'inline-block', padding: `${small * 0.62}px ${small * 1.15}px`, borderRadius: small * 0.3, background: p.textColor, color: p.background, fontFamily: FONTS.outfit, fontWeight: 800, fontSize: small * 1.02, lineHeight: 1.1, whiteSpace: 'nowrap' }}>{p.cta}</span>
  );
  const body = <div style={{ fontFamily: FONTS.outfit, fontWeight: 500, fontSize: small * 1.05, lineHeight: 1.36, textWrap: 'pretty' }}>{p.body}</div>;

  return (
    <div style={{ width: W, height: H, position: 'relative', overflow: 'hidden', background: p.background, color: p.textColor }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <filter id="lo-bloom" x="-20%" y="-60%" width="140%" height="220%">
            <feGaussianBlur stdDeviation={w * 0.9} />
          </filter>
          <filter id="lo-soft" x="-20%" y="-60%" width="140%" height="220%">
            <feGaussianBlur stdDeviation={w * 0.22} />
          </filter>
        </defs>
        <Streets W={W} H={H} u={Math.min(W, H) * (strip ? 0.3 : 0.2)} fill={p.plate} />
        {/* The heat in the ground round the pipes, then their shadow, then the pipes. */}
        {dark && <path d={d(route)} fill="none" stroke={p.flow} strokeWidth={w * 3.4} opacity={0.42} filter="url(#lo-bloom)" />}
        <path d={d(route)} fill="none" stroke="#000000" strokeWidth={w * 2.3} opacity={dark ? 0.5 : 0.22} transform={`translate(${w * 0.16} ${w * 0.34})`} filter="url(#lo-soft)" />
        <Tube line={back} w={w} color={p.back} />
        <Tube line={flow} w={w} color={p.flow} />
        {[len(mix(bend, top, 0.36)), len(mix(bend, top, 0.64))].map((u) => (
          <g key={u}>
            <Collar line={back} u={u} w={w} color={p.back} />
            <Collar line={flow} u={u} w={w} color={p.flow} />
          </g>
        ))}
        {/* Heat on the move: short bright dashes inside the flow pipe. */}
        <g fill="none" stroke={shade(p.flow, 0.82)} strokeLinecap="round" strokeWidth={w * 0.13} opacity="0.95" transform={`translate(${-w * 0.03} ${w * 0.1})`}>
          {Array.from({ length: 9 }, (_, i) => {
            const u = (i + 0.35) / 9;
            if (xs.some((x) => Math.abs(len(x) - u) < 0.018)) return null;
            const a = at(flow, u);
            const l = w * (0.35 + rand(i * 4.7) * 0.6);
            return <line key={i} x1={a.x} y1={a.y} x2={a.x - Math.cos(a.a) * l} y2={a.y - Math.sin(a.a) * l} />;
          })}
        </g>
        {xs.map((x, i) => (
          <Stop key={i} line={route} u={len(x)} span={span} w={w * 0.62} fill={p.disc} ink={isDark(p.disc) ? p.textColor : '#1A0A06'} />
        ))}
      </svg>

      {/* Stop names: under the low run, over the high run. */}
      {!strip &&
        xs.map((x, i) => {
          const isLow = i < lowXs.length;
          const last = i === xs.length - 1;
          const first = i === 0;
          // Square: the low stop is named above the pipe, the high ones below it. Wide: the other way round.
          const under = isLow !== tall;
          const y = (isLow ? low : high) + (under ? 1 : -1) * (span / 2 + label * 0.6);
          const words = shown[i] ?? '';
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: first ? pad : x,
                top: y,
                translate: `${first ? 0 : last && tall ? -70 : -50}% ${under ? 0 : -100}%`,
                fontFamily: FONTS.outfit,
                fontWeight: 800,
                fontSize: label,
                lineHeight: 1.08,
                textAlign: first ? 'left' : 'center',
                whiteSpace: 'pre',
              }}
            >
              {words.replace(' ', '\n')}
            </div>
          );
        })}

      {/* Headline block */}
      <div style={{ position: 'absolute', left: pad, top: tall ? pad : strip ? H * 0.09 : H * 0.085, width: headW }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: small * 0.9 }}>
          {brand}
          <span style={{ width: 2, height: small * 1.5, background: hexA(p.textColor, 0.35) }} />
          <span style={{ fontFamily: FONTS.outfit, fontWeight: 500, fontSize: small, whiteSpace: 'nowrap' }}>{p.eyebrow}</span>
        </div>
        <div style={{ ...displayFace(p.font), fontSize: head, lineHeight: 0.86, letterSpacing: '-0.012em', textTransform: 'uppercase', whiteSpace: 'nowrap', marginTop: small * (strip ? 0.55 : 1) }}>
          <div>{p.line1}</div>
          <div>{p.line2}</div>
        </div>
      </div>

      {tall ? (
        <div style={{ position: 'absolute', left: pad, right: pad, bottom: pad * 0.85, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: pad * 0.6 }}>
          <div style={{ flex: 1 }}>{body}</div>
          {button}
        </div>
      ) : (
        <div style={{ position: 'absolute', right: pad, width: W - pad - (bend + (low - high) * (strip ? 0.72 : 0.6) + w * 1.7), top: high + span / 2 + small * (strip ? 1.4 : 1.7) }}>
          {!strip && body}
          <div style={{ marginTop: strip ? 0 : small * 1.1, textAlign: strip ? 'right' : 'left' }}>{button}</div>
        </div>
      )}
      <FilmOverlay grain={dark ? 0.1 : 0.05} vignette={dark ? 0.22 : 0} />
    </div>
  );
}
