import { z } from 'zod';
import { color, font, image, num, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, BannerSize } from '@/lib/types';
import { Grain, displayFace } from '@/kit';
import { Tondo, type Inks } from './tondo';

export const meta: AssetMeta = {
  kind: 'banner',
  name: 'Mint Opens',
  description: 'Mint announcement: one huge round artwork runs off the edge with smaller ones rolling around it, beside the collection headline, date, price and allowlist button.',
  tags: ['mint', 'nft', 'web3', 'crypto', 'drop', 'announcement', 'bauhaus'],
};

export const schema = z.object({
  brand: text('Brand').default('Tondo One'),
  headline: text().default('1,919 round ones.'),
  body: text().default('Every piece is composed onchain from four quarters. No two match.'),
  dateLabel: text('Date label').default('Mint opens'),
  date: text().default('Thu 14 Jan, 19:00 CET'),
  priceLabel: text('Price label').default('Price'),
  price: text().default('0.04 ETH'),
  cta: text('Button (empty to hide)').default('Join the allowlist'),
  font: font('Headline font').default('shrikhand'),
  seed: num(1, 99, 1, 'Artwork').default(23),
  background: color().default('#F2EBDD'),
  surface: color('Board').default('#E4D9C4'),
  ink: color('Ink').default('#111111'),
  accent: color('Red').default('#D9381E'),
  accent2: color('Blue').default('#1D4E9E'),
  pop: color('Yellow').default('#F2B90F'),
  art: image('Your artwork (optional)').default(''),
  logo: image('Logo (optional)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'red-wall': { background: '#D9381E', surface: '#C02E17', ink: '#111111', accent: '#F2EBDD', headline: 'The wallet that reads first.', body: 'Tondo tells you what you are signing, in plain words, before you sign it.', brand: 'Tondo Wallet', dateLabel: 'Out now', date: 'iOS, Android, Chrome', priceLabel: 'Costs', price: 'Nothing', cta: 'Get Tondo', seed: 41 },
  riso: { font: 'syne', background: '#F4EFE6', surface: '#E3DAEE', ink: '#1F2A6B', accent: '#FF48B0', accent2: '#0078BF', pop: '#FFE800', seed: 8 },
  'mid-century': { font: 'fraunces', background: '#F4E9D8', surface: '#E6D3B3', ink: '#2E2A24', accent: '#D96C3D', accent2: '#2C7873', pop: '#E9B44C', headline: 'Allowlist closes Sunday.', body: 'Add your address by midnight and mint an hour before everyone else.', dateLabel: 'Closes', date: 'Sun 10 Jan, 23:59 CET', priceLabel: 'Spots left', price: '212', cta: 'Add my address', seed: 57 },
  'cherry-cola': { background: '#2A0A10', surface: '#3F1019', ink: '#FFE8E0', accent: '#E3173E', accent2: '#F5C6AA', pop: '#F7B32B', brand: 'Second Side', headline: '500 lost B-sides.', body: 'Unreleased takes from the Halle Neun sessions, pressed one by one.', date: 'Fri 5 Feb, 20:00 CET', price: '0.02 ETH', cta: 'Set a reminder', seed: 72 },
};

type P = z.infer<typeof schema> & BannerSize;

const luma = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114;
};
/** Rough advance width per character, in em, for fitting the headline. */
const ADVANCE: Record<string, number> = { shrikhand: 0.6, syne: 0.74, fraunces: 0.6, unbounded: 0.8, anton: 0.46, bebas: 0.42, instrument: 0.45 };

/** Best split of the headline into `n` lines: the one whose longest line is shortest. */
function lines(s: string, n: number): string[] {
  const words = s.split(' ').filter(Boolean);
  if (n <= 1 || words.length <= 1) return [words.join(' ')];
  let best = [words.join(' ')];
  for (let i = 1; i < words.length; i++) {
    const cand = [words.slice(0, i).join(' '), ...lines(words.slice(i).join(' '), n - 1)];
    if (Math.max(...cand.map((l) => l.length)) < Math.max(...best.map((l) => l.length))) best = cand;
  }
  return best;
}

export default function MintOpens(p: P) {
  const { width: W, height: H } = p;
  const stacked = W / H < 1.3;
  const strip = W / H > 3;
  const dark = luma(p.ink) > 140;
  const hot = luma(p.accent) > 200; // cream used as the accent on the red wall
  const inks: Inks = { ink: dark ? '#14060A' : p.ink, paper: dark ? p.ink : hot ? p.accent : '#FBF6EA', red: hot ? '#7E1B0D' : p.accent, blue: p.accent2, yellow: p.pop };

  const pad = stacked ? W * 0.075 : strip ? W * 0.045 : W * 0.06;
  const R = stacked ? W * 0.37 : strip ? H * 0.66 : H * 0.5;
  const cx = stacked ? W * 0.67 : strip ? W - R * 0.86 : W - R * 0.8;
  const cy = stacked ? H * 0.235 : strip ? H * 0.5 : H * 0.44;
  const colW = stacked ? W - pad * 2 : cx - R - pad - W * (strip ? 0.09 : 0.02);

  // Satellites touch the big one, like coins rolling around it.
  const gap = R * 0.035;
  const around = (deg: number, r: number) => ({ x: cx + Math.cos((deg * Math.PI) / 180) * (R + r + gap), y: cy + Math.sin((deg * Math.PI) / 180) * (R + r + gap), r });
  const small = stacked
    ? [around(166, R * 0.3)]
    : strip
      ? [around(163, R * 0.2), around(196, R * 0.28), around(222, R * 0.1)]
      : [around(121, R * 0.27), around(91, R * 0.14), around(226, R * 0.15)];

  // Fit the headline: try 2 to 4 lines and keep the split that allows the largest type.
  const adv = ADVANCE[p.font] ?? 0.62;
  const roomH = H * (stacked ? 0.2 : strip ? 0.44 : 0.345);
  const lead = p.font === 'shrikhand' ? 0.98 : 0.96;
  const fits = [1, 2, 3, 4].map((n) => {
    const ls = lines(p.headline, n);
    return { ls, size: Math.min(colW / (Math.max(...ls.map((l) => l.length)) * adv), roomH / (ls.length * lead)) };
  });
  const { ls, size: head } = fits.reduce((a, b) => (b.size > a.size * 1.02 ? b : a));
  const u = stacked ? W / 1080 : strip ? H / 396 : Math.min(H / 630, W / 1100);
  const body = (stacked ? 33 : strip ? 21 : 23) * u;
  const lab = (stacked ? 25 : 18) * u;
  const fact = (stacked ? 35 : 27) * u;
  const rule = Math.max(2, 5 * u);

  const facts = [[p.dateLabel, p.date], [p.priceLabel, p.price]].filter(([, v]) => v);

  return (
    <div style={{ width: W, height: H, position: 'relative', overflow: 'hidden', background: p.background, color: p.ink, fontFamily: FONTS.fraunces }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0 }}>
        {/* Board: a plane the artwork overlaps */}
        {stacked ? <rect x={W * 0.52} y={0} width={W * 0.48} height={H * 0.5} fill={p.surface} /> : <rect x={cx - R * 0.12} y={0} width={W} height={H} fill={p.surface} />}
        <circle cx={cx + 10 * u} cy={cy + 12 * u} r={R} fill={inks.ink} />
        <Tondo id="mo-main" seed={p.seed} x={cx} y={cy} r={R} inks={inks} turn={-14} image={p.art || undefined} />
        <circle cx={cx} cy={cy} r={R} fill="none" stroke={inks.ink} strokeWidth={rule * 1.3} />
        {small.map((s, i) => (
          <g key={i}>
            <circle cx={s.x + 5 * u} cy={s.y + 6 * u} r={s.r} fill={inks.ink} />
            <Tondo id={`mo-${i}`} seed={p.seed + 7 + i * 13} x={s.x} y={s.y} r={s.r} inks={inks} turn={i * 38 - 20} />
            <circle cx={s.x} cy={s.y} r={s.r} fill="none" stroke={inks.ink} strokeWidth={rule * 0.85} />
          </g>
        ))}
      </svg>

      <div
        style={{
          position: 'absolute',
          left: pad,
          width: colW,
          ...(stacked ? { top: H * 0.5, bottom: pad } : { top: strip ? H * 0.11 : pad * 0.9, bottom: strip ? H * 0.11 : pad * 0.9 }),
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: lab * 0.7, fontFamily: FONTS.outfit, fontWeight: 800, fontSize: lab * 1.35, letterSpacing: '-0.01em', ...(stacked ? { position: 'absolute' as const, left: 0, top: -H * 0.5 + pad } : {}) }}>
          {p.logo ? (
            <img src={p.logo} alt="" style={{ height: lab * 2.2, objectFit: 'contain' }} />
          ) : (
            <svg width={lab * 1.9} height={lab * 1.9} viewBox="-100 -100 200 200">
              <path d="M0-100A100 100 0 0 1 0 100Z" fill={hot ? p.accent : p.accent} />
              <path d="M0-100A100 100 0 0 0 0 100Z" fill={p.ink} />
            </svg>
          )}
          {p.brand}
        </div>
        <div>
          <div style={{ ...displayFace(p.font), fontSize: head, lineHeight: lead, letterSpacing: p.font === 'shrikhand' ? '-0.01em' : '-0.04em', whiteSpace: 'nowrap', color: hot ? p.accent : p.ink, marginLeft: -head * 0.03 }}>
            {ls.map((l) => <div key={l}>{l}</div>)}
          </div>
          {!strip && <div style={{ fontWeight: 600, fontSize: body, lineHeight: 1.3, marginTop: body * 0.8, maxWidth: body * 23, textWrap: 'pretty' }}>{p.body}</div>}
        </div>
        <div style={{ display: 'flex', flexDirection: stacked || strip ? 'row' : 'column', alignItems: stacked || strip ? 'flex-end' : 'stretch', justifyContent: strip ? 'flex-start' : 'space-between', gap: strip ? 48 * u : 20 * u, ...(stacked ? { borderTop: `${rule}px solid ${p.ink}`, paddingTop: 18 * u } : {}) }}>
          <div style={{ display: 'flex', gap: (stacked ? 28 : 34) * u, ...(stacked ? {} : { borderTop: `${rule}px solid ${p.ink}`, paddingTop: 11 * u }), flex: stacked || strip ? 'none' : undefined, fontFamily: FONTS.outfit, whiteSpace: 'nowrap' }}>
            {facts.map(([l, v]) => (
              <div key={l}>
                <div style={{ fontSize: lab, fontWeight: 500, lineHeight: 1.2 }}>{l}</div>
                <div style={{ fontSize: fact, fontWeight: 800, lineHeight: 1.15, letterSpacing: '-0.02em' }}>{v}</div>
              </div>
            ))}
          </div>
          {p.cta && (
            <div style={{ display: 'flex' }}>
              <span style={{ fontFamily: FONTS.outfit, fontWeight: 800, fontSize: fact * 0.82, lineHeight: 1, padding: `${fact * 0.6}px ${fact * 1.05}px`, borderRadius: 999, whiteSpace: 'nowrap', background: dark ? p.pop : p.ink, color: dark ? inks.ink : hot ? p.accent : p.background }}>{p.cta}</span>
            </div>
          )}
        </div>
      </div>
      <Grain opacity={0.14} />
    </div>
  );
}
