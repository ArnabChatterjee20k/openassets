import { z } from 'zod';
import { color, font, image, select, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, BannerSize } from '@/lib/types';
import { Backdrop, displayFace, hexA, shade } from '@/kit';
import { Holding, JOBS, JOB_KEYS, type Ink, type Job, type JobKey } from './art';

export const meta: AssetMeta = {
  kind: 'banner',
  name: 'One Model, 214 Jobs',
  description: 'Launch banner for Dab Hand: a gallery wall where the same robot hand holds something different in every frame, each with its job number, beside a big serif claim.',
  tags: ['launch', 'hero', 'social', 'robotics', 'ai model', 'gallery'],
};

export const schema = z.object({
  brand: text('Brand').default('Dab Hand'),
  eyebrow: text().default('Model 1.0, out today'),
  headline: text().default('214 jobs. One model.'),
  body: textarea().default('The same model folds towels, carries eggs and changes bulbs, on whichever robot arm you already own.'),
  cta: text('Button (empty to hide)').default('Put it on your arm'),
  url: text('Address').default('dabhand.example'),
  lit: select(JOB_KEYS as [JobKey, ...JobKey[]], 'Frame in the spotlight').default('egg'),
  font: font('Headline font').default('gloock'),
  background: color('Room').default('#0D1B1E'),
  surface: color('Frames').default('#1B3B3A'),
  textColor: color('Text').default('#F1F3E4'),
  hand: color('Hand').default('#F1F3E4'),
  accent: color('Spotlight').default('#D4FF3A'),
  accent2: color('Knuckles').default('#3FA7A0'),
  pop: color('Signal').default('#FF5A36'),
  logo: image('Logo (optional)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'care-homes': {
    eyebrow: 'For care homes', headline: 'It folds. You talk.', body: 'Dab Hand does the laundry round, so your team can sit down with someone.', cta: 'Book a trial week', lit: 'towel', font: 'youngserif',
    background: '#F1E4D3', surface: '#DDBF9F', textColor: '#3B1F14', hand: '#FFF8EC', accent: '#C8553D', accent2: '#4F6D58', pop: '#F2A541',
  },
  workshop: {
    eyebrow: 'For small workshops', headline: 'One arm. Every odd job.', body: 'Teach it nothing. Hand it the bolt, the bulb or the broom and it gets on with it.', cta: 'See the job list', lit: 'bolt', font: 'archivo',
    background: '#F2EBDD', surface: '#D8CBB2', textColor: '#111111', hand: '#FFFDF5', accent: '#F2B90F', accent2: '#1D4E9E', pop: '#D9381E',
  },
  'night-shift': {
    eyebrow: 'Kitchen pack, new', headline: 'The porridge is on.', body: '61 kitchen jobs, from the first egg to the last cup. Included with every licence.', cta: 'Open the kitchen pack', lit: 'spoon', font: 'shrikhand',
    background: '#2A0A10', surface: '#551722', textColor: '#FFE8E0', hand: '#FFE8E0', accent: '#F7B32B', accent2: '#C98A78', pop: '#E3173E',
  },
  'just-the-claim': { eyebrow: '', body: '', cta: '', headline: '214 jobs, one pair of fingers.', lit: 'bulb', background: '#231942', surface: '#3B2C6B', textColor: '#F3EEFF', hand: '#EDE6FF', accent: '#F49CBB', accent2: '#7C69F0', pop: '#2EC4B6' },
};

type P = z.infer<typeof schema> & BannerSize;

const lumOf = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return (((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114) / 255;
};

/** One framed exhibit: spotlight, hand, object and gallery label. */
function Frame({ job, lit, mini, x, y, w, h, p, id }: { job: Job; lit: boolean; mini: boolean; x: number; y: number; w: number; h: number; p: P; id: string }) {
  const ground = lit ? p.accent : p.surface;
  // On the lit frame the chartreuse objects would vanish, so they swap to the room's dark.
  const c: Ink = {
    hand: p.hand, joint: lit ? p.background : p.accent2, dark: lit ? p.textColor : p.background,
    accent: lit ? p.pop : p.accent, accent2: lit ? p.background : shade(p.accent2, 0.15), pop: p.pop,
  };
  if (lit && lumOf(p.background) > 0.5) Object.assign(c, { joint: p.textColor, dark: p.background, accent: p.pop, accent2: p.textColor });
  const label = lumOf(ground) > 0.5 ? (lumOf(p.textColor) > 0.5 ? p.background : p.textColor) : lumOf(p.textColor) > 0.5 ? p.textColor : p.background;
  const VH = (200 * h) / w;
  // Leave the label its own band: the longest object ends 242 units below the palm.
  const s = Math.min(0.9, (VH - 34) / 306);
  const slack = Math.max(0, VH - 34 - 306 * s) * 0.6;
  return (
    <svg viewBox={`0 0 200 ${VH}`} style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: w * 0.035, boxShadow: `0 ${w * 0.06}px ${w * 0.16}px rgba(0,0,0,${lumOf(p.background) > 0.5 ? 0.16 : 0.45})` }}>
      <defs>
        <radialGradient id={`${id}-g`} cx="0.5" cy="0.62" r="0.62">
          <stop offset="0" stopColor={shade(ground, lit ? 0.35 : 0.2)} />
          <stop offset="1" stopColor={lit ? ground : shade(ground, -0.14)} />
        </radialGradient>
      </defs>
      <rect width={200} height={VH} fill={`url(#${id}-g)`} />
      <g transform={`translate(100 ${s * 62 + slack}) scale(${s})`}>
        <Holding job={job} c={c} arm={320} />
      </g>
      <text x={13} y={VH - 13} fontFamily={FONTS.spacemono} fontSize={mini ? 27 : 13} fontWeight={700} fill={label}>
        {job.no}
      </text>
      {!mini && (
        <text x={43} y={VH - 13} fontFamily={FONTS.spacemono} fontSize={13} fill={label}>
          {job.name}
        </text>
      )}
    </svg>
  );
}

export default function OneModelBanner(p: P) {
  const { width: W, height: H } = p;
  const strip = W / H > 3;
  const stacked = W / H < 1.3;
  const light = lumOf(p.background) > 0.5;

  // Wall layout: columns hang at different heights and run off the edges.
  const cols = strip ? 5 : stacked ? 4 : 3;
  const wallW = strip ? W * 0.54 : stacked ? W * 1.06 : W * 0.49;
  const wallX = strip ? W - wallW - H * 0.06 : stacked ? -W * 0.03 : W - wallW - W * 0.015;
  const gap = strip ? H * 0.055 : Math.min(W, H) * 0.026;
  const fw = (wallW - gap * (cols - 1)) / cols;
  const fh = strip ? H * 0.8 : fw * 1.45;
  const rows = strip ? 1 : stacked ? 2 : Math.ceil(H / (fh + gap)) + 1;
  const litIndex = strip ? 2 : stacked ? 5 : 4;
  const order = JOB_KEYS.filter((k) => k !== p.lit);
  const offsets = strip ? [0, 0, 0, 0, 0] : stacked ? [-0.3, -0.08, -0.3, -0.08] : [-0.42, -0.16, -0.5];
  const startY = strip ? H * 0.1 : stacked ? H * 0.385 - 2 * fh - gap + fh * 0.08 : (H - 3 * fh - 2 * gap) / 2 + fh * 0.33;

  const pad = strip ? H * 0.14 : stacked ? W * 0.07 : W * 0.05;
  const colW = strip ? W - wallW - pad - H * 0.2 : stacked ? W - pad * 2 : W - wallW - pad - W * 0.03;
  const len = Math.max(p.headline.length, 12);
  const word = Math.max(...p.headline.split(' ').map((w) => w.length), 5);
  const head = Math.min(colW / (word * 0.64), strip ? Math.min(H * 0.25, (colW / len) * 3.5) : stacked ? Math.min(W * 0.115, (colW / len) * 3.4) : Math.min(H * 0.155, W * 0.079, (colW / len) * 5.2));
  const small = strip ? H * 0.058 : stacked ? W * 0.027 : Math.min(H * 0.036, W * 0.0178);

  return (
    <div style={{ width: W, height: H, position: 'relative', overflow: 'hidden', color: p.textColor, fontFamily: FONTS.syne }}>
      <Backdrop
        base={p.background}
        grid={false}
        lift={light ? 'rgba(255,255,255,0.45)' : hexA(p.accent2, 0.1)}
        glows={light ? [] : [
          { x: wallX + wallW * 0.5, y: H * 0.45, size: Math.max(H, wallW) * 1.5, color: hexA(p.accent2, 0.32), opacity: 0.9 },
          { x: 0, y: H, size: W * 0.6, color: hexA(p.accent, 0.1), opacity: 0.9 },
        ]}
        grain={0.05}
        vignette={light ? 0.06 : 0.3}
      />
      {Array.from({ length: rows * cols }, (_, i) => {
        const col = i % cols, row = Math.floor(i / cols);
        const lit = i === litIndex;
        const key = lit ? p.lit : order[(i > litIndex ? i - 1 : i) % order.length];
        return <Frame key={i} id={`f${i}`} job={JOBS[key]} lit={lit} mini={strip} x={wallX + col * (fw + gap)} y={startY + offsets[col] * fh + row * (fh + gap)} w={fw} h={fh} p={p} />;
      })}

      <div
        style={{
          position: 'absolute', left: pad, width: colW, display: 'flex', flexDirection: 'column', alignItems: 'flex-start',
          ...(stacked ? { bottom: H * 0.06 } : { top: 0, bottom: 0, justifyContent: 'center' }),
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: small * 0.6, fontSize: small * 1.1, fontWeight: 800, whiteSpace: 'nowrap' }}>
          {p.logo ? <img src={p.logo} alt="" style={{ height: small * 2, objectFit: 'contain' }} /> : <span style={{ width: small * 0.7, height: small * 0.7, borderRadius: '50%', background: p.pop }} />}
          {p.brand}
          {p.eyebrow && <span style={{ fontFamily: FONTS.spacemono, fontWeight: 400, fontSize: small * 0.86 }}>{p.eyebrow}</span>}
        </div>
        <div style={{ ...displayFace(p.font), fontSize: head, lineHeight: 0.96, letterSpacing: '-0.025em', marginTop: small * (strip ? 0.5 : 1), textWrap: 'balance' }}>{p.headline}</div>
        {p.body && !strip && <div style={{ fontSize: small * 1.06, lineHeight: 1.42, marginTop: small * 1.1, maxWidth: small * 21 }}>{p.body}</div>}
        {(p.cta || p.url) && (
          <div style={{ display: 'flex', alignItems: 'center', gap: small * 1.1, marginTop: small * (strip ? 1 : 1.5), whiteSpace: 'nowrap' }}>
            {p.cta && <span style={{ background: p.accent, color: lumOf(p.accent) > 0.5 ? (light ? p.textColor : p.background) : p.background, fontWeight: 700, fontSize: small, padding: `${small * 0.68}px ${small * 1.15}px`, borderRadius: small * 0.35 }}>{p.cta}</span>}
            {p.url && <span style={{ fontFamily: FONTS.spacemono, fontSize: small * 0.9 }}>{p.url}</span>}
          </div>
        )}
      </div>
    </div>
  );
}
