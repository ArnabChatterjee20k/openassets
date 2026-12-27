import { z } from 'zod';
import { color, font, image, text, textarea } from '@/lib/params';
import { FONTS, type FontKey } from '@/lib/fonts';
import type { AssetMeta, BannerSize } from '@/lib/types';
import { FilmOverlay, displayFace, hexA, rand } from '@/kit';

export const meta: AssetMeta = {
  kind: 'banner',
  name: 'Evening Handoff Banner',
  description: 'Feature banner for an AI assistant: a painted sun on the horizon whose reflection is tonight\'s to-do list, ticked off bar by bar, beside a large headline.',
  tags: ['ai assistant', 'feature', 'hero', 'sunset', 'tasks', 'social'],
};

export const schema = z.object({
  brand: text('Brand').default('Gloam'),
  headline: text('Headline').default('Log off. Gloam finishes.'),
  body: textarea('Body').default('Hand over what is left at six. It works through your mail, calendar and docs overnight, and asks before it sends.'),
  cta: text('Button (empty to hide)').default('First 30 handoffs free'),
  status: text('Status label').default('tonight 3 of 4'),
  task1: text('Task 1').default('Reply to Priya about the lease'),
  task2: text('Task 2').default('Move Thursday’s 9 AM call'),
  task3: text('Task 3').default('File December receipts'),
  task4: text('Task 4 (in progress)').default('Draft the Q1 plan'),
  font: font('Headline font').default('syne'),
  sky: color('Sky').default('#FFEDE1'),
  water: color('Water').default('#FFD3C2'),
  sun: color('Sun').default('#FF4F6D'),
  hills: color('Hills').default('#7B2CBF'),
  pop: color('Last light').default('#FFB627'),
  ink: color('Text').default('#3D0E2A'),
  logo: image('Logo (optional)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'morning-brief': {
    headline: 'Your day, already started.', body: 'Coffee first. The brief is waiting: what got done, what needs a yes, and what can wait until Monday.', cta: 'Read a sample brief', status: 'by 7 am 3 of 4',
    task1: 'Summarised 41 overnight emails', task2: 'Rebooked the 10:15 to Leeds', task3: 'Sent notes from standup', task4: 'Wants a yes on two',
    sky: '#EEF1E6', water: '#D5E0BF', sun: '#E85D3F', hills: '#4F7A3A', pop: '#F2C14E', ink: '#1E2A1A',
  },
  'after-dark': { sky: '#2B1B2E', water: '#45293F', sun: '#FF8E5E', hills: '#8E3A6B', pop: '#FFD27F', ink: '#FFE9D6' },
  riso: { font: 'bricolage', headline: 'It asks before it sends.', body: 'Every draft waits for your yes. Nothing leaves your outbox while you sleep.', cta: 'See how approvals work', sky: '#F4EFE6', water: '#CFE3EE', sun: '#FF48B0', hills: '#0078BF', pop: '#FFE800', ink: '#1F2A6B' },
  pricing: { headline: '$14 a month. Evenings back.', body: 'Unlimited handoffs, every inbox and calendar you own. Cancel any time before midnight.', cta: 'Start free', sky: '#F4E9D8', water: '#EBCFA4', sun: '#D96C3D', hills: '#2C7873', pop: '#E9B44C', ink: '#2E2A24' },
};

type P = z.infer<typeof schema> & BannerSize;

const lumOf = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return (((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114) / 255;
};
/** Rough advance width per character, enough to fit a line without measuring. */
const WIDE: Partial<Record<FontKey, number>> = { syne: 0.7, unbounded: 0.78, archivo: 0.68, anton: 0.46, bebas: 0.42, bricolage: 0.56 };

/** Width of a word in ems. Wide faces swing a lot between an i and an m, so weigh each letter. */
const wordEm = (w: string, k: number) =>
  [...w].reduce((n, ch) => n + (/[il.,'’!:|]/.test(ch) ? 0.36 : /[ftrjI1]/.test(ch) ? 0.58 : /[mwMWGOQCD]/.test(ch) ? 1.22 : /[ao]/.test(ch) ? 0.9 : 0.84), 0) * (k / 0.62) * 1.03;

/** The brand mark: a disc over its reflection. */
function Mark({ size, a, b, c }: { size: number; a: string; b: string; c: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" style={{ display: 'block', flex: 'none' }}>
      <circle cx="24" cy="15" r="13" fill={a} />
      <rect x="6" y="31" width="36" height="5" rx="2.5" fill={b} />
      <rect x="14" y="39" width="20" height="5" rx="2.5" fill={c} />
    </svg>
  );
}

export default function EveningHandoff(p: P) {
  const { width: W, height: H } = p;
  const stacked = W / H < 1.3;
  const strip = W / H > 3;
  const dark = lumOf(p.sky) < 0.45;
  const u = Math.min(W, H * (strip ? 1.7 : 1.35)) / 100;

  const horizon = H * (stacked ? 0.31 : strip ? 0.44 : 0.46);
  const r = stacked ? H * 0.165 : H * (strip ? 0.33 : 0.242);
  const cx = stacked ? W / 2 : W * (strip ? 0.79 : 0.755);
  const cy = horizon - r * 0.3;

  const tasks = [p.task1, p.task2, p.task3, p.task4].filter(Boolean).slice(0, 4);
  // Tight formats show three bars but always keep the one still in progress.
  if ((strip || stacked) && tasks.length > 3) tasks.splice(2, 1);
  const rowH = stacked ? H * 0.052 : H * (strip ? 0.125 : 0.083);
  const gap = rowH * 0.3;
  const rowFont = rowH * 0.46;
  const rowFill = [p.sun, p.pop, p.sky, p.hills];

  const pad = stacked ? W * 0.075 : Math.max(W * 0.052, H * 0.09);
  const colW = stacked ? W - pad * 2 : W * (strip ? 0.61 : 0.47);
  const small = stacked ? H * 0.0265 : H * (strip ? 0.068 : 0.037);
  // Largest size at which the wrapped headline fits both its column and the height left for it.
  const words = p.headline.split(' ');
  const k = WIDE[p.font] ?? 0.6;
  const room = H * (stacked ? 0.215 : strip ? 0.4 : 0.45);
  const lineCount = (size: number) => {
    let n = 1;
    let used = 0;
    for (const w of words) {
      const len = wordEm(w, k) * size;
      if (used && used + len + size * 0.25 > colW) {
        n++;
        used = len;
      } else used += (used ? size * 0.25 : 0) + len;
    }
    return n;
  };
  let head = Math.min(H * (stacked ? 0.079 : strip ? 0.2 : 0.148), colW / Math.max(...words.map((w) => wordEm(w, k))));
  while (head > H * 0.04 && lineCount(head) * head * 0.94 > room) head *= 0.97;

  const X = (f: number) => (W * f).toFixed(1);
  const Y = (f: number) => (horizon + H * f).toFixed(1);
  const right = stacked ? 0.62 : 0.56;

  return (
    <div style={{ width: W, height: H, position: 'relative', overflow: 'hidden', background: p.sky, color: p.ink, fontFamily: FONTS.bricolage }}>
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
        <defs>
          {/* Palette-knife edge: a slow wobble, plus drag marks inside the paint. */}
          <filter id="eh-knife" x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence type="fractalNoise" baseFrequency={`${(1.1 / H).toFixed(5)} ${(7 / H).toFixed(5)}`} numOctaves={3} seed={8} result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale={H * 0.035} xChannelSelector="R" yChannelSelector="G" result="d" />
            <feTurbulence type="fractalNoise" baseFrequency={`${(3 / H).toFixed(5)} ${(90 / H).toFixed(5)}`} numOctaves={2} seed={3} result="t" />
            <feColorMatrix in="t" type="matrix" values={`0 0 0 0 1  0 0 0 0 0.95  0 0 0 0 0.9  0 0 0 ${dark ? '0.5 -0.22' : '1.2 -0.54'}`} result="drag" />
            <feComposite in="drag" in2="d" operator="in" result="lit" />
            <feMerge>
              <feMergeNode in="d" />
              <feMergeNode in="lit" />
            </feMerge>
          </filter>
        </defs>
        <g filter="url(#eh-knife)">
          {/* Sky slabs, off to the sun's side so the headline sits on clear air */}
          <path d={`M${X(right - 0.08)} ${H * 0.08} L${X(1.05)} ${H * 0.03} L${X(1.05)} ${H * 0.17} L${X(right + 0.03)} ${H * 0.19} Z`} fill={p.water} />
          <path d={`M${X(0.8)} ${H * 0.2} L${X(1.05)} ${H * 0.18} L${X(1.05)} ${H * 0.25} L${X(0.84)} ${H * 0.255} Z`} fill={p.pop} opacity={0.75} />
          {/* The sun, then the hills in front of its shoulders */}
          <circle cx={cx} cy={cy} r={r} fill={p.sun} />
          <path transform={strip ? `translate(${W * 0.155} 0)` : undefined} d={`M${X(stacked ? -0.05 : 0.47)} ${Y(0.01)} L${X(stacked ? 0.1 : 0.54)} ${Y(-0.045)} L${X(stacked ? 0.2 : 0.6)} ${Y(-0.03)} L${X(stacked ? 0.3 : 0.665)} ${Y(-0.012)} L${X(stacked ? 0.36 : 0.69)} ${Y(0.01)} Z`} fill={p.hills} opacity={0.75} />
          <path d={`M${X(stacked ? 0.6 : 0.8)} ${Y(0.01)} L${X(stacked ? 0.74 : 0.87)} ${Y(-0.09)} L${X(stacked ? 0.82 : 0.91)} ${Y(-0.13)} L${X(stacked ? 0.92 : 0.955)} ${Y(-0.08)} L${X(1.05)} ${Y(-0.11)} L${X(1.05)} ${Y(0.01)} Z`} fill={p.hills} />
        </g>
        <g filter="url(#eh-knife)">
          <rect x={-W * 0.05} y={horizon} width={W * 1.1} height={H} fill={p.water} />
          {/* Broken light either side of the list */}
          {Array.from({ length: 16 }, (_, i) => {
            const y = horizon + H * (0.03 + rand(i * 3.1) * (stacked ? 0.19 : 0.5));
            const w = W * (0.03 + rand(i * 5.3) * 0.09);
            const x = stacked ? rand(i * 7.7) * W : W * 0.6 + rand(i * 7.7) * W * 0.42;
            return <rect key={i} x={x - w / 2} y={y} width={w} height={H * 0.011} rx={H * 0.005} fill={i % 3 ? p.sky : p.sun} opacity={i % 3 ? 0.75 : 0.35} />;
          })}
        </g>
      </svg>

      {/* The reflection is the list */}
      <div style={{ position: 'absolute', left: cx, top: horizon + rowH * 0.42, translate: '-50% 0', display: 'flex', flexDirection: 'column', alignItems: 'center', gap }}>
        {tasks.map((t, i) => {
          const working = i === tasks.length - 1 && tasks.length > 2;
          const fill = rowFill[i % 4];
          const fg = lumOf(fill) < 0.45 ? (dark ? p.ink : p.sky) : dark ? p.sky : p.ink;
          const min = r * (2.55 - i * 0.36);
          return (
            <div key={i} style={{ boxSizing: 'border-box', minWidth: min, height: rowH, borderRadius: rowH, background: fill, color: fg, display: 'flex', alignItems: 'center', gap: rowH * 0.28, padding: `0 ${rowH * 0.5}px 0 ${rowH * 0.2}px`, fontSize: rowFont, fontWeight: 600, whiteSpace: 'nowrap', letterSpacing: '-0.01em' }}>
              <svg width={rowH * 0.62} height={rowH * 0.62} viewBox="0 0 24 24" style={{ flex: 'none' }}>
                {working ? (
                  <g fill={fg}>{[5, 12, 19].map((x) => <circle key={x} cx={x} cy="12" r="2.6" />)}</g>
                ) : (
                  <>
                    <circle cx="12" cy="12" r="12" fill={fg} />
                    <path d="M6.8 12.4 10.5 16 17.4 8.6" fill="none" stroke={fill} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
                  </>
                )}
              </svg>
              {t}
            </div>
          );
        })}
      </div>

      {p.status && !strip && (
        <div style={{ position: 'absolute', right: stacked ? pad : W * 0.04, top: stacked ? H * 0.045 : H * 0.075, fontFamily: FONTS.majormono, fontSize: small * 1.02, lineHeight: 1, WebkitTextStroke: `${small * 0.035}px ${p.ink}` }}>{p.status}</div>
      )}

      {/* Brand */}
      <div style={{ position: 'absolute', left: pad, top: stacked ? H * 0.035 : strip ? H * 0.12 : pad * 0.9, display: 'flex', alignItems: 'center', gap: small * 0.55 }}>
        {p.logo ? <img src={p.logo} alt="" style={{ height: small * 2, objectFit: 'contain' }} /> : <Mark size={small * 1.9} a={p.sun} b={p.hills} c={p.pop} />}
        <span style={{ fontFamily: FONTS.syne, fontWeight: 800, fontSize: small * 1.35, letterSpacing: '-0.02em' }}>{p.brand}</span>
      </div>

      <div style={{ position: 'absolute', left: pad, width: colW, ...(stacked ? { bottom: H * 0.055 } : { bottom: strip ? H * 0.12 : pad * 0.95 }) }}>
        <div style={{ ...displayFace(p.font), fontSize: head, lineHeight: 0.94, letterSpacing: '-0.035em' }}>{p.headline}</div>
        {!strip && <div style={{ fontSize: small, lineHeight: 1.38, marginTop: small * 0.9, maxWidth: small * 27 }}>{p.body}</div>}
        {p.cta && (
          <div style={{ display: 'flex', marginTop: small * (strip ? 0.8 : 1.1) }}>
            <span style={{ padding: `${small * 0.62}px ${small * 1.15}px`, borderRadius: u * 10, fontWeight: 600, fontSize: small, lineHeight: 1.1, color: p.sky, background: p.ink, whiteSpace: 'nowrap' }}>{p.cta}</span>
          </div>
        )}
      </div>
      <FilmOverlay grain={0.12} vignette={0} />
      <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', boxShadow: `inset 0 0 ${H * 0.2}px ${hexA(p.pop, dark ? 0.06 : 0.14)}` }} />
    </div>
  );
}
