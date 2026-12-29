import { z } from 'zod';
import { color, font, image, text, textarea } from '@/lib/params';
import { FONTS, type FontKey } from '@/lib/fonts';
import type { AssetMeta, BannerSize } from '@/lib/types';
import { FilmOverlay, displayFace, shade } from '@/kit';
import { Pop, Row, Stick, type Bite } from './pop';

export const meta: AssetMeta = {
  kind: 'banner',
  name: 'Onboarding Welcome Banner',
  description: 'Welcome banner that explains the app in three panels, like a beach-bar ice-cream board: the day’s pop whole at breakfast, bitten by the afternoon, a clean stick at midnight.',
  tags: ['onboarding', 'welcome', 'productivity', 'to-do', 'how it works', 'social'],
};

export const schema = z.object({
  brand: text('Brand').default('Stecco'),
  headline: text('Headline').default('Pick three. The rest can melt.'),
  body: textarea('Body').default('The planner with room for three things a day. Tick them off before midnight. Whatever is left melts, and tomorrow starts clean.'),
  cta: text('Button (empty to hide)').default('Freeze today’s list'),
  note: text('Handwritten note').default('free for one person'),
  time1: text('Panel 1 time').default('7 am'),
  step1: text('Panel 1').default('Pick three'),
  time2: text('Panel 2 time').default('4 pm'),
  step2: text('Panel 2').default('Tick them off'),
  time3: text('Panel 3 time').default('midnight'),
  step3: text('Panel 3').default('Clean stick'),
  task1: text('Task 1').default('Call dentist'),
  task2: text('Task 2').default('Send invoice'),
  task3: text('Task 3').default('Run 5 km'),
  stickText: text('On the stick').default('well done'),
  font: font('Headline font').default('youngserif'),
  background: color('Background').default('#FFEDE1'),
  ink: color('Text').default('#3D0E2A'),
  pop: color('Pop').default('#FF4F6D'),
  tick: color('Ticks').default('#FFB627'),
  panel1: color('Morning panel').default('#FFB627'),
  panel2: color('Afternoon panel').default('#FFC2AE'),
  panel3: color('Midnight panel').default('#5B1E9A'),
  stick: color('Stick').default('#EFC08A'),
  logo: image('Logo (optional)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'fresh-start': {
    headline: 'New year. Short list.', body: 'Skip the forty resolutions. Pick three things for tomorrow, tick them off, and start again clean the day after.', cta: 'Try it from 4 January', note: 'no card needed',
    task1: 'Swim', task2: 'Ring Mum', task3: 'Read 20 pp', background: '#EEF1E6', ink: '#1E2A1A', pop: '#E85D3F', tick: '#FFE08A', panel1: '#C9DB8C', panel2: '#F3D9A0', panel3: '#2F5B3C',
  },
  'plus-plan': {
    headline: 'Two sticks. One list.', body: 'Stecco Plus lets you snap a list in half and share it. Groceries, chores, the whole move: half each, ticked off together.', cta: 'Get Plus, $4 a month', note: 'cancel any time',
    time1: 'share it', step1: 'Freeze a list', time2: 'each', step2: 'Tick your half', time3: 'together', step3: 'Both done', task1: 'Buy boxes', task2: 'Book van', task3: 'Return keys',
    background: '#FFE8E0', ink: '#2A0A10', pop: '#C8102E', tick: '#F7B32B', panel1: '#F5B8A0', panel2: '#F7B32B', panel3: '#3F1019',
  },
  frost: { background: '#E9EEF1', ink: '#17242E', pop: '#2F7FA8', tick: '#FFD27F', panel1: '#BFD9E4', panel2: '#F4C9B4', panel3: '#17344A' },
  'team-rollout': {
    headline: 'Your team is on Stecco.', body: 'Everyone gets three things a day, visible to everyone else. Standup takes two minutes because the list already said it.', cta: 'Join Northlight Studio', note: 'invited by Priya',
    task1: 'Ship v2 copy', task2: 'Fix login', task3: 'Call Omar', background: '#E9E3F5', ink: '#231942', pop: '#5E4AE3', tick: '#FFD166', panel1: '#F49CBB', panel2: '#CFC2F0', panel3: '#231942',
  },
};

type P = z.infer<typeof schema> & BannerSize;

const lum = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return (((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114) / 255;
};
const EM: Partial<Record<FontKey, number>> = { youngserif: 0.56, unbounded: 0.78, archivo: 0.68, syne: 0.7, anton: 0.45, bebas: 0.42, shoulders: 0.44, instrument: 0.42 };

/** Each sentence of the headline starts its own line. */
const sentences = (s: string) => s.split(/(?<=[.!?]) +/).filter(Boolean);

/** Largest size at which the wrapped text fits the box. */
function fit(s: string, em: number, w: number, h: number, max: number, leading: number) {
  for (let size = max; size > 8; size *= 0.97) {
    let lines = 0;
    let wide = false;
    for (const sentence of sentences(s)) {
      let used = 0;
      lines++;
      for (const word of sentence.split(' ')) {
        const len = word.length * em * size;
        if (len > w) wide = true;
        if (used && used + len + size * 0.25 > w) {
          lines++;
          used = len;
        } else used += (used ? size * 0.25 : 0) + len;
      }
    }
    if (!wide && lines * size * leading <= h) return size;
  }
  return 8;
}

const BITES: Bite[] = [[0.5, 0.1, 0.4], [0.62, 0.62, 0.3]];

export default function OnboardingWelcome(p: P) {
  const { width: W, height: H } = p;
  const stacked = W / H < 1.3;
  const strip = W / H > 3;

  const board = stacked ? { x: 0, y: 0, w: W, h: H * 0.475 } : { x: W * (strip ? 0.5 : 0.43), y: 0, w: W * (strip ? 0.5 : 0.57), h: H };
  const cw = board.w / 3;
  const ch = board.h;
  const pw = Math.min(cw * 0.76, ch * 0.44);
  const ph = pw * (strip ? 1.42 : 1.62);
  const popY = strip ? ch * 0.3 : ch * 0.265;
  const taskSize = pw * 0.122;
  const sw = pw * 0.2;
  const ink1 = lum(p.panel1) > 0.5 ? p.ink : p.background;
  const ink2 = lum(p.panel2) > 0.5 ? p.ink : p.background;
  const ink3 = lum(p.panel3) > 0.5 ? p.ink : p.background;
  const labelSize = Math.min(cw * 0.128, ch * 0.09);
  const timeSize = labelSize * 1.12;

  const pad = stacked ? W * 0.07 : Math.max(W * 0.045, H * 0.085);
  const colW = stacked ? W - pad * 2 : board.x - pad * (strip ? 1.7 : 1.75);
  const small = stacked ? H * 0.0265 : H * (strip ? 0.064 : 0.0375);
  const head = fit(p.headline, EM[p.font] ?? 0.58, colW, H * (stacked ? 0.15 : strip ? 0.38 : 0.385), H * (stacked ? 0.076 : strip ? 0.19 : 0.15), 0.98);

  const label = (i: number, time: string, step: string, fg: string) => (
    <g fill={fg} textAnchor="middle" transform={`translate(${cw * (i + 0.5)} 0)`}>
      <text y={ch * (strip ? 0.115 : 0.09)} fontFamily={FONTS.caveat} fontWeight={700} fontSize={timeSize}>
        {time}
      </text>
      <text y={ch * (strip ? 0.115 : 0.09) + labelSize * 1.08} fontFamily={FONTS.youngserif} fontSize={labelSize} letterSpacing="-0.02em">
        {step}
      </text>
    </g>
  );
  const rows = (done: number) =>
    [p.task1, p.task2, p.task3].map((t, i) => (
      <Row key={i} x={-pw * 0.365} y={ph * (strip ? 0.5 : 0.48) + i * pw * 0.235} w={pw} label={t} on={i < done ? 1 : 0} ink="#FFF6EC" tick={p.tick} font={FONTS.familjen} size={Math.min(taskSize, (pw * 1.3) / Math.max(6, t.length))} />
    ));
  const puddleY = ch * (strip ? 0.86 : 0.87);

  return (
    <div style={{ width: W, height: H, position: 'relative', overflow: 'hidden', background: p.background, color: p.ink, fontFamily: FONTS.familjen }}>
      {/* Warm falloff so the copy side is not one flat tone */}
      <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(ellipse 60% 90% at 0% 0%, ${shade(p.background, 0.55)}, transparent 70%)` }} />
      <svg width={board.w} height={board.h} viewBox={`0 0 ${board.w} ${board.h}`} style={{ position: 'absolute', left: board.x, top: board.y }}>
        <defs>
          <filter id="ow-soft" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation={pw * 0.05} />
          </filter>
          {[0, 1, 2].map((i) => (
            <clipPath key={i} id={`ow-p${i}`}>
              <rect x={cw * i} width={cw + 1} height={ch} />
            </clipPath>
          ))}
        </defs>
        {[p.panel1, p.panel2, p.panel3].map((c, i) => (
          <g key={i} clipPath={`url(#ow-p${i})`}>
            <rect x={cw * i} width={cw + 1} height={ch} fill={c} />
            {/* A paler disc of light behind each pop: sun, low sun, moon */}
            <circle cx={cw * (i + [0.3, 0.76, 0.72][i])} cy={ch * [0.52, 0.72, 0.44][i]} r={cw * [0.52, 0.46, 0.17][i]} fill={i === 2 ? p.background : shade(c, 0.28)} opacity={i === 2 ? 1 : 0.75} />
            {i === 2 && <circle cx={cw * 2.655} cy={ch * 0.44 - cw * 0.035} r={cw * 0.155} fill={c} />}
          </g>
        ))}

        {/* 1: whole */}
        <g clipPath="url(#ow-p0)">
          <g transform={`translate(${cw * 0.5} ${popY}) rotate(-3 0 ${ph})`}>
            <path d={`M${-pw * 0.42} ${ph * 0.25} h${pw} v${ph * 0.85} h${-pw} Z`} fill={shade(p.panel1, -0.45)} opacity={0.28} filter="url(#ow-soft)" />
            <Stick w={sw} y={ph - pw * 0.2} len={ch} color={p.stick} />
            <Pop id="ow-a" w={pw} h={ph} color={p.pop}>
              {rows(0)}
            </Pop>
          </g>
        </g>
        {/* 2: two ticked, two bites, starting to drip */}
        <g clipPath="url(#ow-p1)">
          <g transform={`translate(${cw * 1.5} ${popY}) rotate(3 0 ${ph})`}>
            <path d={`M${-pw * 0.42} ${ph * 0.45} h${pw} v${ph * 0.65} h${-pw} Z`} fill={shade(p.panel2, -0.45)} opacity={0.25} filter="url(#ow-soft)" />
            <Stick w={sw} y={ph - pw * 0.2} len={ch} color={p.stick} />
            <Pop id="ow-b" w={pw} h={ph} color={p.pop} bites={[BITES[0]]} drips={[[-0.3, 0.16], [0.24, 0.09]]}>
              {rows(2)}
            </Pop>
            <path d={`M${-pw * 0.3} ${ph + pw * 0.24} q${pw * 0.06} ${pw * 0.09} 0 ${pw * 0.12} q${-pw * 0.06} ${-pw * 0.03} 0 ${-pw * 0.12} Z`} fill={p.pop} />
          </g>
        </g>
        {/* 3: the stick, standing in what is left */}
        <g clipPath="url(#ow-p2)">
          <ellipse cx={cw * 2.5} cy={puddleY} rx={cw * 0.4} ry={cw * 0.1} fill={shade(p.pop, -0.25)} />
          <ellipse cx={cw * 2.5} cy={puddleY - cw * 0.018} rx={cw * 0.4} ry={cw * 0.095} fill={p.pop} />
          <g transform={`translate(${cw * 2.48} ${puddleY}) rotate(-9)`}>
            <Stick w={sw * 1.45} y={-ph * (stacked ? 0.84 : 0.94)} len={ph * (stacked ? 0.86 : 0.96)} color={p.stick} />
            <text transform={`translate(${sw * 0.02} ${-ph * 0.5}) rotate(-90)`} textAnchor="middle" y={sw * 0.27} fontFamily={FONTS.caveat} fontWeight={700} fontSize={sw * 1.05} fill={shade(p.stick, -0.68)}>
              {p.stickText}
            </text>
          </g>
          {/* Near lip of the puddle covers the foot of the stick */}
          <path d={`M${cw * 2.1} ${puddleY - cw * 0.01} Q${cw * 2.3} ${puddleY + cw * 0.012} ${cw * 2.5} ${puddleY + cw * 0.004} T${cw * 2.9} ${puddleY - cw * 0.01} A${cw * 0.4} ${cw * 0.09} 0 0 1 ${cw * 2.1} ${puddleY - cw * 0.01} Z`} fill={p.pop} />
          <path d={`M${cw * 2.2} ${puddleY + cw * 0.03} Q${cw * 2.32} ${puddleY + cw * 0.055} ${cw * 2.46} ${puddleY + cw * 0.058}`} stroke={shade(p.pop, 0.4)} strokeWidth={cw * 0.016} strokeLinecap="round" fill="none" />
          <ellipse cx={cw * 2.83} cy={puddleY + cw * 0.12} rx={cw * 0.055} ry={cw * 0.02} fill={p.pop} />
        </g>

        {label(0, p.time1, p.step1, ink1)}
        {label(1, p.time2, p.step2, ink2)}
        {label(2, p.time3, p.step3, ink3)}
      </svg>

      {/* Brand */}
      <div style={{ position: 'absolute', left: pad, top: stacked ? board.h + H * 0.028 : strip ? H * 0.11 : pad * 0.9, display: 'flex', alignItems: 'center', gap: small * 0.45 }}>
        {p.logo ? (
          <img src={p.logo} alt="" style={{ height: small * 1.9, objectFit: 'contain' }} />
        ) : (
          <svg width={small * 1.15} height={small * 1.9} viewBox="-14 -1 28 46">
            <Stick w={7} y={22} len={22} color={p.stick} />
            <Pop id="ow-l" w={26} h={31} color={p.pop} bites={[[0.52, 0.12, 0.34]]} />
          </svg>
        )}
        <span style={{ fontFamily: FONTS.youngserif, fontSize: small * 1.35, letterSpacing: '-0.02em', lineHeight: 1 }}>{p.brand}</span>
      </div>

      <div style={{ position: 'absolute', left: pad, width: colW, bottom: stacked ? H * 0.045 : strip ? H * 0.11 : pad * 0.95 }}>
        <div style={{ ...displayFace(p.font), fontSize: head, lineHeight: 0.98, letterSpacing: '-0.03em', textWrap: 'balance' }}>
          {sentences(p.headline).map((s, i) => (
            <div key={i}>{s}</div>
          ))}
        </div>
        {!strip && <div style={{ fontSize: small, lineHeight: 1.38, marginTop: small * 0.85, maxWidth: small * 26 }}>{p.body}</div>}
        <div style={{ display: 'flex', alignItems: 'center', gap: small * 0.9, marginTop: small * (strip ? 0.85 : 1.1) }}>
          {p.cta && (
            <span style={{ padding: `${small * 0.68}px ${small * 1.15}px`, borderRadius: small * 0.55, fontWeight: 700, fontSize: small, lineHeight: 1.1, color: p.background, background: p.ink, whiteSpace: 'nowrap' }}>{p.cta}</span>
          )}
          {p.note && <span style={{ fontFamily: FONTS.caveat, fontWeight: 700, fontSize: small * 1.45, lineHeight: 0.95, maxWidth: small * 7 }}>{p.note}</span>}
        </div>
      </div>
      <FilmOverlay grain={0.1} vignette={0} />
    </div>
  );
}
