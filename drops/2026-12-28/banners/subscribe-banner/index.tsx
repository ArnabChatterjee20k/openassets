import { z } from 'zod';
import { FONTS } from '@/lib/fonts';
import { color, font, image, text, textarea } from '@/lib/params';
import type { AssetMeta, BannerSize } from '@/lib/types';
import { Grain, displayFace, hexA, shade } from '@/kit';
import { Vine, sampleCurve, type Growth, type Pt, type Tones } from './botany';

export const meta: AssetMeta = {
  kind: 'banner',
  name: 'Subscribe Banner',
  description: 'Newsletter sign-up banner: a cut-paper bean grows out of an envelope and up a subscriber chart, flowering at each milestone, beside the headline and email field.',
  tags: ['newsletter', 'subscribe', 'sign-up', 'email', 'growth chart', 'botanical', 'social', 'hero'],
};

export const schema = z.object({
  masthead: text('Newsletter name').default('Runner Bean'),
  issue: text('Eyebrow').default('Every Sunday, 8 am'),
  headline: text('Headline').default('Small businesses,'),
  turn: text('Headline, second line').default('grown slowly.'),
  body: textarea('Body').default('One true story a week about a shop, studio or stall that took its time. Read it in six minutes.'),
  placeholder: text('Email field').default('you@corner-shop.com'),
  cta: text('Button').default('Subscribe free'),
  proof: text('Proof line').default('Join 24,816 readers'),
  mark1: text('First milestone').default('1,000'),
  mark2: text('Second milestone').default('10,000'),
  mark3: text('Top milestone').default('24,816'),
  font: font('Headline font').default('dmserif'),
  background: color('Paper').default('#EEF1E6'),
  surface: color('Chart panel').default('#DCE3CC'),
  ink: color('Text').default('#1E2A1A'),
  leaf: color('Leaf').default('#7FA548'),
  deep: color('Leaf, shaded half').default('#3B5B2B'),
  flower: color('Flower & accent').default('#E85D3F'),
  gold: color('Cane & lining').default('#C9A227'),
  logo: image('Logo (optional)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'night-garden': { background: '#14241A', surface: '#1F3527', ink: '#EAF2DC', leaf: '#A6CF5B', deep: '#4E8A5B', flower: '#FF8A5C', gold: '#D9B84A', headline: 'Read it before', turn: 'the kettle boils.' },
  terracotta: {
    background: '#F1E4D3', surface: '#E5CDB2', ink: '#3B1F14', leaf: '#8AA583', deep: '#4F6D58', flower: '#C8553D', gold: '#E09A35', font: 'gloock',
    masthead: 'Second Rise', issue: 'Every Friday, 6 am', headline: 'Better bread,', turn: 'one letter a week.', body: 'A home baker’s notes on flour, patience and the loaf that finally worked.', placeholder: 'you@homeoven.com', proof: 'Join 8,240 bakers', mark1: '500', mark2: '2,500', mark3: '8,240',
  },
  lilac: {
    background: '#E9E3F5', surface: '#D6CCEC', ink: '#231942', leaf: '#8A7BE8', deep: '#4B3BB5', flower: '#D6457A', gold: '#2EA79B', font: 'gloock',
    masthead: 'Soft Launch', issue: 'Tuesdays', headline: 'Ship the thing', turn: 'without the shouting.', body: 'Quiet marketing for people who would rather be making.', proof: 'Join 12,300 makers', mark1: '1,000', mark2: '5,000', mark3: '12,300',
  },
  scarlet: { background: '#E85D3F', surface: '#D44A2D', ink: '#FFF3E2', leaf: '#F6E3B4', deep: '#2C421F', flower: '#FFD15C', gold: '#FFD98A', headline: 'Slow growth.', turn: 'Fast read.' },
};

type P = z.infer<typeof schema> & BannerSize;

const luma = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114;
};

/** Chart art on its own 1000-wide canvas; `tall` is the height it has to fill. */
function BeanChart({ p, tall, labels }: { p: P; tall: number; labels: boolean }) {
  const T = tall;
  // Tall panels leave more room round the stem, so the leaves (and tags) grow to fill it.
  const k = Math.min(1.5, Math.max(0.86, T / 900));
  const tones: Tones = { leaf: p.leaf, deep: p.deep, flower: p.flower, eye: shade(p.gold, 0.45), shadow: luma(p.background) < 90 ? '#000000' : p.ink };
  // Up and to the right, with the small plateaus a real list has.
  const crown = 178 * k; // headroom for the top flower
  const y = (v: number) => T * 0.9 - v * (T * 0.9 - crown);
  const pts: Pt[] = [[150, T * 0.86], [168, y(0.12)], [250, y(0.2)], [345, y(0.23)], [440, y(0.36)], [545, y(0.42)], [640, y(0.6)], [730, y(0.68)], [790, y(0.88)], [824, y(1)]];
  const s = sampleCurve(pts);
  const at = (t: number) => s[Math.round(t * 180)];
  const growths: Growth[] = ([
    { t: 0.1, kind: 'leaf', side: -1, size: 92 },
    { t: 0.17, kind: 'leaf', side: 1, size: 104, turn: 10 },
    { t: 0.25, kind: 'trio', side: -1, size: 92, turn: 8 },
    { t: 0.34, kind: 'curl', side: 1, size: 100, turn: 20 },
    { t: 0.42, kind: 'leaf', side: 1, size: 118, turn: 8 },
    { t: 0.49, kind: 'trio', side: -1, size: 104, turn: -4 },
    { t: 0.57, kind: 'pod', side: 1, size: 122, turn: -8 },
    { t: 0.65, kind: 'leaf', side: -1, size: 120 },
    { t: 0.7, kind: 'trio', side: 1, size: 112, turn: 14 },
    { t: 0.8, kind: 'leaf', side: -1, size: 112, turn: 6 },
    { t: 0.86, kind: 'pod', side: 1, size: 116, turn: -12 },
    { t: 0.9, kind: 'leaf', side: 1, size: 96, turn: 12 },
    { t: 0.955, kind: 'curl', side: -1, size: 92, turn: 6 },
    { t: 0.3, kind: 'flower', side: 1, size: 96, turn: -40 },
    { t: 0.61, kind: 'flower', side: -1, size: 124, turn: 40 },
    { t: 1, kind: 'flower', side: 1, size: 176, turn: -62 },
  ] as Growth[]).map((g) => ({ ...g, size: g.size * k }));
  const envW = 300;
  const envX = 0;
  const envY = T * 0.76;
  const envH = T * 0.24 + 40;
  const lip = envY + 96;
  const paper = luma(p.background) < 90 ? '#F4F1E2' : '#FBF8EC';
  const canes = [345, 545, 730, 880];
  const tags: [number, string, number][] = [[0.3, p.mark1, 345], [0.61, p.mark2, 545], [1, p.mark3, 880]];
  return (
    <svg viewBox={`0 0 1000 ${T}`} width="100%" height="100%" style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
      {/* Gridlines, then bamboo canes standing where a chart would have months. */}
      <g stroke={p.ink} strokeOpacity={0.16} strokeWidth={2} strokeDasharray="2 10" strokeLinecap="round">
        {[0.2, 0.4, 0.6, 0.8, 1].map((v) => (
          <line key={v} x1={40} x2={985} y1={y(v)} y2={y(v)} />
        ))}
      </g>
      {canes.map((x, i) => {
        const top = T * [0.5, 0.34, 0.18, 0.05][i];
        return (
          <g key={x} transform={`rotate(${[-1.2, 0.8, -0.6, 1][i]} ${x} ${T})`}>
            <rect x={x + 5} y={top + 8} width={13} height={T} fill={tones.shadow} opacity={0.1} />
            <rect x={x - 6} y={top} width={13} height={T} rx={5} fill={p.gold} />
            <rect x={x + 1} y={top} width={6} height={T} rx={3} fill={shade(p.gold, -0.22)} />
            {Array.from({ length: 7 }, (_, k) => (
              <rect key={k} x={x - 8} y={top + 62 + k * 118} width={17} height={6} rx={3} fill={shade(p.gold, -0.34)} />
            ))}
          </g>
        );
      })}
      {/* Envelope back and lining */}
      <polygon points={`${envX},${envY} ${envX + envW / 2},${envY - 104} ${envX + envW},${envY} ${envX + envW / 2},${lip + 8}`} fill={shade(p.gold, 0.12)} />
      <polygon points={`${envX},${envY} ${envX + envW / 2},${envY - 104} ${envX + envW / 2},${lip + 8}`} fill={p.gold} />
      <Vine pts={pts} tones={tones} growths={growths} width={19 * k} />
      {/* Envelope pocket, cropped by the bottom edge */}
      <polygon points={`${envX + 10},${envY + 12} ${envX + envW / 2 + 10},${lip + 14} ${envX + envW + 12},${envY + 12} ${envX + envW + 12},${envY + envH} ${envX + 10},${envY + envH}`} fill={tones.shadow} opacity={0.14} />
      <polygon points={`${envX},${envY} ${envX + envW / 2},${lip} ${envX + envW},${envY} ${envX + envW},${envY + envH} ${envX},${envY + envH}`} fill={paper} />
      <polygon points={`${envX + envW},${envY} ${envX + envW},${envY + envH} ${envX + envW / 2 + 40},${lip - 22}`} fill={shade(paper, -0.07)} />
      <polygon points={`${envX},${envY + envH} ${envX},${envY} ${envX + envW / 2 - 40},${lip - 22}`} fill={shade(paper, -0.035)} />
      {/* Milestone tags hang off the canes */}
      {labels &&
        tags.map(([t, label, x], i) => {
          if (!label) return null;
          const q = at(t);
          const big = i === 2;
          const fs = (big ? 38 : 28) * Math.max(1.12, k);
          const w = label.length * fs * 0.62 + (big ? 44 : 32);
          const h = fs * 1.75;
          const tx = big ? 1000 - w : x + 20;
          const ty = Math.min(T - h - 26, q.y + [105, 135, 150][i] * k);
          return (
            <g key={i}>
              <path d={`M${x} ${ty + h / 2 - 12}L${tx + 10} ${ty + h / 2}`} stroke={p.ink} strokeWidth={2.5} opacity={0.6} />
              <rect x={tx + 5} y={ty + 7} width={w} height={h} rx={7} fill={tones.shadow} opacity={0.16} />
              <rect x={tx} y={ty} width={w} height={h} rx={7} fill={big ? '#1E2A1A' : paper} />
              <circle cx={tx + 13} cy={ty + h / 2} r={4} fill={big ? shade(p.gold, 0.2) : '#1E2A1A'} opacity={0.8} />
              <text x={tx + (big ? 27 : 22)} y={ty + h / 2 + fs * 0.35} fontFamily={FONTS.mono} fontWeight={700} fontSize={fs} fill={big ? '#F4F1E2' : '#1E2A1A'}>
                {label}
              </text>
            </g>
          );
        })}
    </svg>
  );
}

export default function SubscribeBanner(p: P) {
  const { width: W, height: H } = p;
  const stacked = W / H < 1.3;
  const strip = W / H > 3;
  const dark = luma(p.background) < 90;
  const pad = stacked ? W * 0.075 : strip ? H * 0.13 : W * 0.055;

  // Art panel: right side, or the top half when stacked.
  const art = stacked ? { x: 0, y: 0, w: W, h: H * 0.455 } : strip ? { x: W * 0.6, y: 0, w: W * 0.4, h: H } : { x: W * 0.545, y: 0, w: W * 0.455, h: H };
  const inner = { x: art.w * (stacked ? 0.09 : 0.07), w: art.w * (stacked ? 0.84 : 0.86), top: art.h * (stacked ? 0.06 : 0.05) };
  const tall = ((art.h - inner.top) / inner.w) * 1000;

  const colW = stacked ? W - pad * 2 : art.x - pad * 1.65;
  const longest = Math.max(p.headline.length, p.turn.length, 12);
  const head = Math.min(colW / (longest * 0.445), stacked ? W * 0.108 : H * (strip ? 0.235 : 0.152));
  const small = stacked ? W * 0.0265 : strip ? H * 0.062 : H * 0.0315;
  const button = luma(p.flower) > 150 ? '#1E2A1A' : '#FFF8EC';
  const face = displayFace(p.font, { italic: false });
  const turnFace = displayFace(p.font);

  return (
    <div style={{ width: W, height: H, position: 'relative', overflow: 'hidden', background: p.background, color: p.ink, fontFamily: FONTS.bricolage }}>
      <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(ellipse 60% 90% at 18% 20%, ${dark ? hexA(p.leaf, 0.1) : 'rgba(255,255,255,0.5)'} 0%, transparent 70%)` }} />
      <div style={{ position: 'absolute', left: art.x, top: art.y, width: art.w, height: art.h, overflow: 'hidden', background: `linear-gradient(200deg, ${shade(p.surface, dark ? 0.06 : 0.22)} 0%, ${p.surface} 60%)` }}>
        <div style={{ position: 'absolute', left: inner.x, top: inner.top, width: inner.w, height: art.h - inner.top }}>
          <BeanChart p={p} tall={tall} labels={!strip || tall > 480} />
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          left: pad,
          width: colW,
          top: stacked ? art.h : 0,
          bottom: 0,
          padding: `${stacked ? H * 0.032 : strip ? H * 0.09 : H * 0.075}px 0`,
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: small, whiteSpace: 'nowrap' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: small * 0.5, ...face, fontSize: small * 1.45, letterSpacing: '-0.01em' }}>
            {p.logo && <img src={p.logo} alt="" style={{ height: small * 1.8, objectFit: 'contain' }} />}
            {p.masthead}
          </span>
          <span style={{ fontFamily: FONTS.mono, fontSize: small * 0.76, letterSpacing: '0.04em' }}>{p.issue}</span>
        </div>

        <div>
          <div style={{ fontSize: head, lineHeight: 0.95, letterSpacing: '-0.025em', whiteSpace: 'nowrap' }}>
            <div style={face}>{p.headline}</div>
            <div style={{ ...turnFace, color: luma(p.background) > 90 && luma(p.background) < 150 ? shade(p.gold, 0.2) : p.flower, paddingBottom: '0.08em' }}>{p.turn}</div>
          </div>
          {!strip && <div style={{ fontSize: small * 1.12, lineHeight: 1.42, marginTop: small * 0.85, maxWidth: small * 27 }}>{p.body}</div>}
        </div>

        <div style={{ display: 'flex', flexDirection: stacked || strip ? 'row' : 'column', alignItems: stacked || strip ? 'center' : 'flex-start', gap: small * (stacked || strip ? 1.1 : 0.6) }}>
          <div style={{ display: 'flex', flex: stacked ? 1 : undefined, flexShrink: 0, alignItems: 'stretch', borderRadius: small * 0.5, overflow: 'hidden', background: dark ? '#F4F1E2' : '#FFFDF4', border: `${Math.max(1.5, small * 0.09)}px solid ${dark ? '#F4F1E2' : '#1E2A1A'}`, fontSize: small, whiteSpace: 'nowrap' }}>
            <span style={{ padding: `${small * 0.72}px ${small * 0.95}px`, color: '#4B5A45', flex: 1, minWidth: small * 10.5 }}>{p.placeholder}</span>
            <span style={{ padding: `${small * 0.72}px ${small * 1.1}px`, fontWeight: 800, background: p.flower, color: button }}>{p.cta}</span>
          </div>
          <span style={{ fontSize: small * 0.92, fontWeight: 600, lineHeight: 1.2, whiteSpace: 'nowrap' }}>{p.proof}</span>
        </div>
      </div>
      <Grain opacity={dark ? 0.12 : 0.22} />
    </div>
  );
}
