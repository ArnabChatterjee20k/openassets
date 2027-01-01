import { AbsoluteFill, Img, useCurrentFrame } from 'remotion';
import { z } from 'zod';
import { color, font, image, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Dust, FilmOverlay, WordsIn, clamp, displayFace, ease, hexA, keys, mix, prog, shade, tempo } from '@/kit';
import { HOLD_Y, Hand, JOBS, type Ink, type Job } from './art';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Chore Night Invite',
  category: 'event',
  description: 'Event invite: a robot hand clicks the gallery light on, shows off a new object on every beat, then lowers your date card beside the title, time and place. It turns the light off on the way out.',
  tags: ['event', 'invite', 'demo night', 'open house', 'robotics', 'meetup'],
};

const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1920, height: 1080, fps: FPS, durationInFrames: T.bars(6) };

export const schema = z.object({
  title: text('Event name').default('Chore Night'),
  tagline: text().default('One robot hand tries 30 household jobs, live.'),
  day: text('Day number').default('21'),
  month: text('Month').default('January'),
  weekday: text('Weekday').default('Thursday'),
  time: text('Time').default('18:30'),
  place: text('Place').default('Tannery Yard, Bristol'),
  price: text('Price').default('Free'),
  ask: text('The ask').default('Bring a job for it to try.'),
  url: text('Address').default('dabhand.example/night'),
  photo: image('Photo on the card (optional)').default(''),
  font: font('Display font').default('gloock'),
  background: color('Room').default('#0D1B1E'),
  surface: color('Wall').default('#1D403E'),
  textColor: color('Text').default('#F1F3E4'),
  hand: color('Hand').default('#F1F3E4'),
  accent: color('Spotlight').default('#D4FF3A'),
  accent2: color('Knuckles').default('#3FA7A0'),
  pop: color('Signal').default('#FF5A36'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {  'repair-cafe': {
    title: 'Repair Café', tagline: 'Bring it broken, take it home working.', day: '13', month: 'February', weekday: 'Saturday', time: '10:00', place: 'St Jude’s, Leeds', price: 'Pay what you like', ask: 'Tell us what needs fixing.', url: 'fixitfriday.example', font: 'youngserif',
    background: '#2E1710', surface: '#6B3424', textColor: '#F6E8D6', hand: '#FBEFDD', accent: '#F2A541', accent2: '#7FA287', pop: '#E8603F',
  },
  'design-week': {
    title: 'Hands Off', tagline: 'Sixteen machines, sixteen ways to hold a cup.', day: '4', month: 'March', weekday: 'Thursday', time: '19:00', place: 'Kiosk Gallery, Ghent', price: '€6', ask: 'Opening night, drinks included.', url: 'handsoff.example', font: 'bodoni',
    background: '#1E1538', surface: '#43327F', textColor: '#F3EEFF', hand: '#EDE6FF', accent: '#F49CBB', accent2: '#8A78FF', pop: '#2EC4B6',
  },
  'robot-club': {
    title: 'Robot Club', tagline: 'Build a gripper in one evening. Ages 9 and up.', day: '27', month: 'January', weekday: 'Wednesday', time: '16:15', place: 'Library, Room 2', price: 'Free, book ahead', ask: 'We have spare screwdrivers.', url: 'robotclub.example', font: 'dela',
    background: '#2A0A10', surface: '#6A1B2A', textColor: '#FFE8E0', hand: '#FFE8E0', accent: '#F7B32B', accent2: '#F08A7A', pop: '#E3173E',
  },
};

type P = z.infer<typeof schema>;

const W = 1920;
const H = 1080;
const ON = T.beats(1); // light clicks on
const PARADE: { job: Job; at: number }[] = [JOBS.egg, JOBS.bulb, JOBS.sock, JOBS.cup, JOBS.tomato].map((job, i) => ({ job, at: T.beats(2 + i) }));
const TITLE = T.bars(2);
const DETAILS = T.bars(3);
const ASK = T.bars(4);
const LEAVE = T.bars(5) + T.beats(1); // card goes up
const OFF = T.bars(5) + T.beats(3); // light clicks off
const S = 2.35;
const PLINTH = 836;
const CARD_X = 1440;
/** Average letter width in em for the wide faces, so any font fits its column and the card. */
const WIDE: Record<string, number> = { unbounded: 0.82, syne: 0.74, sora: 0.65, archivo: 0.66, dela: 0.76, rubikmono: 0.9, bungee: 0.76, monoton: 0.85, climate: 1.1, nabla: 0.76, shrikhand: 0.7, pressstart: 1, silkscreen: 0.76, majormono: 0.68, mono: 0.62, spacemono: 0.63 };
const REACH: Record<string, number> = { '041': 110, '058': 98 };

const lumOf = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return (((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114) / 255;
};

export default function ChoreNight(p: P) {
  const frame = useCurrentFrame();
  const c: Ink = { hand: p.hand, joint: p.accent2, dark: p.background, accent: p.accent, accent2: shade(p.accent2, 0.12), pop: p.pop };
  const onAccent = lumOf(p.accent) > 0.45 ? p.background : p.textColor;

  // Light: a quick double flicker on, steady, then off.
  const light = frame >= OFF ? 1 - prog(frame, OFF, 5, ease.linear) : keys(frame, [ON, ON + 2, ON + 5, ON + 9, ON + 14], [0, 0.9, 0.35, 1.25, 1], ease.linear);
  const spotX = mix(W / 2, CARD_X, prog(frame, TITLE - 14, 40, ease.inOut));
  const breathe = 1 + Math.sin(frame / 38) * 0.04;

  // ── Parade ──
  const idx = PARADE.reduce((a, q, i) => (frame >= q.at - 5 ? i : a), -1);
  const cur = idx >= 0 ? PARADE[idx] : null;
  const prev = idx > 0 ? PARADE[idx - 1] : null;
  const since = cur ? frame - cur.at : 0;
  const drop = prog(frame, TITLE - 24, 14, ease.in); // the last object goes back into the plinth
  const swap = cur ? clamp(keys(since, [-5, 0, 6], [0, 1, 0], [ease.out, ease.backOut]), -0.1, 1) : 0;

  // ── Hand travel: cord → parade → card → cord ──
  const handX = frame < TITLE - 8 ? W / 2 : CARD_X;
  const nod = cur && frame < TITLE - 26 ? Math.max(0, Math.sin(clamp(since / 12) * Math.PI)) * 16 : 0;
  const pull = Math.max(keys(frame, [ON - 12, ON - 1, ON + 12], [0, 1, 0], [ease.inOut, ease.out]), keys(frame, [OFF - 12, OFF, OFF + 12], [0, 1, 0], [ease.inOut, ease.out]));
  // Long objects (bulb, sock) are held higher so they clear the plinth.
  const reach = (job?: Job) => (job ? REACH[job.no] ?? 54 : 54);
  const clear = mix(reach(prev?.job), reach(cur?.job), prog(since, -5, 12, ease.out)) - 54;
  const restY = PLINTH - 74 - HOLD_Y * S - 86 - clear * S;
  let handY: number;
  if (frame < TITLE - 8) handY = restY + mix(-520, 0, prog(frame, -6, 24)) + pull * 70 + nod - prog(frame, TITLE - 24, 16, ease.in) * 900;
  else handY = mix(-760, -130, prog(frame, TITLE - 6, 26, ease.backOut)) + Math.sin(frame / 44) * 6 - prog(frame, LEAVE, 16, ease.in) * 900 + prog(frame, LEAVE + 20, 22) * 900 + pull * 60;
  const cardGone = frame > LEAVE + 18;
  const swing = frame < TITLE ? 0 : Math.exp(-(frame - TITLE) / 46) * Math.sin((frame - TITLE) / 9) * 9 + Math.sin(frame / 52) * 1.1 + prog(frame, LEAVE, 14, ease.in) * 8;
  const cordOn = frame < T.beats(2) - 5 || cardGone;
  const gap = cordOn ? 16 : frame < TITLE - 8 ? mix(cur ? cur.job.gap : 16, 168, Math.max(swap, prog(frame, TITLE - 30, 8))) : 14;
  const shake = frame >= TITLE + 14 && frame < TITLE + 34 ? Math.sin(frame * 2.1) * 5 * (1 - (frame - TITLE - 14) / 20) : 0;

  const em = WIDE[p.font] ?? 0.56;
  const daySize = Math.min(p.font === 'youngserif' ? 360 : 400, 470 / (Math.max(1, p.day.length) * em));
  const words = p.title.split(' ');
  const longest = Math.max(...words.map((w) => w.length));
  const size = Math.min(words.length > 2 ? 150 : 226, 980/ (longest * em));
  const face = displayFace(p.font);
  const exit = prog(frame, OFF, 8, ease.out);
  const facts = [[p.weekday, `${p.day} ${p.month}`], ['Doors', p.time], [p.price, p.place]];
  const plinthY = prog(frame, TITLE - 12, 26, ease.in) * 420;

  return (
    <AbsoluteFill style={{ background: p.background, color: p.textColor, overflow: 'hidden', fontFamily: FONTS.syne }}>
      <AbsoluteFill style={{ translate: `0 ${shake}px`, scale: String(mix(1.03, 1, prog(frame, ON, 200)) + prog(frame, TITLE, 360, ease.linear) * 0.015) }}>
        {/* ── Room ── */}
        <AbsoluteFill style={{ background: `radial-gradient(ellipse 900px 820px at ${spotX}px 520px, ${shade(p.surface, 0.14)} 0%, ${p.surface} 34%, ${p.background} 100%)` }} />
        <div style={{ position: 'absolute', left: -40, right: -40, top: 930, bottom: -40, background: `linear-gradient(${shade(p.background, -0.25)}, ${p.background})`, borderTop: `3px solid ${shade(p.surface, -0.25)}` }} />
        <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
          <defs>
            <linearGradient id="cn-beam" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={p.accent} stopOpacity={0.42} />
              <stop offset="1" stopColor={p.accent} stopOpacity={0.03} />
            </linearGradient>
            <filter id="cn-blur" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="18" />
            </filter>
            <clipPath id="cn-plinth">
              <rect x={0} y={-200} width={W} height={PLINTH + 200} />
            </clipPath>
          </defs>
          <g opacity={light * breathe * 0.9}>
            <polygon points={`${spotX - 60},-30 ${spotX + 60},-30 ${spotX + 520},960 ${spotX - 520},960`} fill="url(#cn-beam)" filter="url(#cn-blur)" />
            <ellipse cx={spotX} cy={964} rx={540} ry={56} fill={p.accent} opacity={0.2} filter="url(#cn-blur)" />
          </g>
          {/* plinth with its label */}
          <g transform={`translate(${W / 2} ${plinthY})`}>
            <rect x={-190} y={PLINTH} width={380} height={300} fill={shade(p.hand, -0.42)} />
            <rect x={-190} y={PLINTH} width={270} height={300} fill={shade(p.hand, -0.16)} />
            <rect x={-206} y={PLINTH - 4} width={412} height={30} fill={shade(p.hand, -0.06)} />
            <rect x={-150} y={PLINTH - 2} width={300} height={9} rx={4} fill={shade(p.background, -0.2)} />
          </g>
          <g clipPath="url(#cn-plinth)">
            {/* objects rise out of the plinth and sink back into it */}
            {[prev, cur].map((q, i) => {
              if (!q) return null;
              const leaving = i === 0;
              const u = leaving ? prog(frame, cur!.at - 5, 8, ease.in) : 1 - prog(frame, q.at - 3, 9, ease.backOut);
              const d = leaving ? u : Math.max(u, q === PARADE[PARADE.length - 1] ? drop : 0);
              if (leaving && d >= 1) return null;
              if (!leaving && frame > TITLE - 8) return null;
              return (
                <g key={q.job.no} transform={`translate(${W / 2} ${handY + HOLD_Y * S + d * 560}) scale(${S})`}>
                  {q.job.draw(c)}
                </g>
              );
            })}
          </g>
        </svg>

        {/* ── Job number and name, one per beat ── */}
        {cur && frame < TITLE - 4 && (
          <div style={{ opacity: 1 - prog(frame, TITLE - 20, 12, ease.in) }}>
            <div style={{ position: 'absolute', left: 110, top: 360, overflow: 'hidden', height: 330, width: 620 }}>
              <div style={{ ...face, fontSize: 330, lineHeight: '330px', letterSpacing: '-0.03em', color: p.accent, translate: `0 ${(1 - prog(frame, cur.at - 2, 12, ease.out)) * 330}px` }}>{cur.job.no}</div>
            </div>
            <div style={{ position: 'absolute', left: 1290, top: 430, width: 540, fontWeight: 800, fontSize: 84, lineHeight: 1.02, opacity: prog(frame, cur.at - 1, 8), translate: `${(1 - prog(frame, cur.at - 2, 14)) * 60}px 0` }}>{cur.job.name}</div>
          </div>
        )}

        {/* ── Date card hanging from the hand ── */}
        <svg width={W} height={H} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
          {cordOn && (
            <g>
              <line x1={handX} y1={-300} x2={handX} y2={handY + HOLD_Y * S + 60} stroke={shade(p.hand, -0.35)} strokeWidth={6} />
              <circle cx={handX} cy={handY + HOLD_Y * S + 78} r={20} fill={p.pop} />
            </g>
          )}
          {frame >= TITLE - 8 && !cardGone && (
            <g transform={`translate(${handX} ${handY + HOLD_Y * S - 20}) rotate(${swing})`}>
              <rect x={-250} y={22} width={520} height={650} fill={shade(p.background, -0.5)} opacity={0.35} />
              <rect x={-270} y={0} width={540} height={650} fill={p.accent} />
              {p.photo ? (
                <foreignObject x={-246} y={70} width={492} height={380}>
                  <Img src={p.photo} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                </foreignObject>
              ) : (
                <text x={0} y={p.font === 'youngserif' ? 366 : 432} textAnchor="middle" fill={onAccent} style={{ ...face, fontSize: daySize, letterSpacing: '-0.04em' }}>{p.day}</text>
              )}
              <text x={-238} y={p.photo ? 540 : 554} fill={onAccent} style={{ ...face, fontSize: 84, letterSpacing: '-0.02em' }}>{p.photo ? `${p.day} ${p.month}` : p.month}</text>
              <text x={-236} y={616} fill={onAccent} style={{ fontFamily: FONTS.spacemono, fontSize: 44, fontWeight: 700 }}>{p.weekday}</text>
              <text x={238} y={616} textAnchor="end" fill={onAccent} style={{ fontFamily: FONTS.spacemono, fontSize: 44, fontWeight: 700 }}>{p.time}</text>
            </g>
          )}
          <g transform={`translate(${handX} ${handY}) rotate(${frame >= TITLE - 8 && !cardGone ? swing * 0.25 : 0}) scale(${S})`}>
            <Hand gap={gap} c={c} arm={700} />
          </g>
        </svg>

        {/* ── Title and details ── */}
        {frame >= TITLE - 4 && (
          <div style={{ position: 'absolute', left: 110, top: 106, width: 1000 }}>
            {words.map((w, i) => (
              <div key={i} style={{ overflow: 'hidden', height: size * 1.3, marginTop: i ? -size * 0.42 : 0 }}>
                <div style={{ ...face, fontSize: size, lineHeight: 1.06, letterSpacing: '-0.035em', whiteSpace: 'nowrap', translate: `0 ${(1 - prog(frame, TITLE - 3 + i * 7, 26)) * size * 1.35}px`, rotate: `${(1 - prog(frame, TITLE - 3 + i * 7, 30)) * 5}deg`, transformOrigin: '0 100%' }}>{w}</div>
              </div>
            ))}
            <div style={{ position: 'relative', height: 72, marginTop: 20 }}>
              <div style={{ opacity: 1 - prog(frame, ASK - 12, 10, ease.in), translate: `0 ${prog(frame, ASK - 12, 10, ease.in) * -24}px` }}>
                <WordsIn text={p.tagline} frame={frame} start={TITLE + T.beats(1)} stagger={3} style={{ position: 'absolute', width: 1060, fontSize: p.tagline.length > 42 ? 42 : 46, lineHeight: 1.2, flexWrap: 'nowrap', whiteSpace: 'nowrap' }} />
              </div>
              {frame >= ASK - 4 && <WordsIn text={p.ask} frame={frame} start={ASK - 2} stagger={4} style={{ position: 'absolute', top: -14, width: 1060, fontSize: Math.min(64, 900 / (Math.max(1, p.ask.length) * 0.54)), lineHeight: 1.1, fontWeight: 700, color: p.accent, flexWrap: 'nowrap', whiteSpace: 'nowrap' }} />}
            </div>
            <div style={{ display: 'flex', gap: 48, marginTop: 30 }}>
              {facts.map(([k, v], i) => {
                const at = DETAILS + T.beats(i);
                const t = prog(frame, at - 2, 20);
                return (
                  <div key={i} style={{ whiteSpace: 'nowrap' }}>
                    <div style={{ height: 4, background: p.accent2, width: `${prog(frame, at - 2, 26, ease.inOutSoft) * 100}%` }} />
                    <div style={{ opacity: t, translate: `0 ${(1 - t) * 28}px`, paddingTop: 18 }}>
                      <div style={{ fontFamily: FONTS.spacemono, fontSize: 36, color: shade(p.accent2, 0.4) }}>{k}</div>
                      <div style={{ fontSize: 46, fontWeight: 700, marginTop: 4 }}>{v}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
        <Dust frame={frame} width={W} height={H} count={46} color={p.accent} seed={4} opacity={0.34 * clamp(light)} speed={0.7} maxSize={4} />
      </AbsoluteFill>

      {/* lights down */}
      <AbsoluteFill style={{ background: shade(p.background, -0.55), opacity: clamp(1 - light) * 0.9 }} />
      <AbsoluteFill style={{ background: p.accent, opacity: keys(frame, [TITLE - 2, TITLE + 1, TITLE + 16], [0, 0.32, 0]), mixBlendMode: 'screen' }} />

      {/* the address is the one thing that stays lit */}
      {frame >= ASK + 20 && (
        <div style={{ position: 'absolute', left: 110, top: 912 }}>
          <div style={{ display: 'inline-block', fontFamily: FONTS.spacemono, fontWeight: 700, fontSize: 46, padding: '14px 30px 18px', borderRadius: 10, background: mix(1, 0, exit) > 0.5 ? p.accent : 'transparent', color: exit > 0.5 ? p.accent : onAccent, textShadow: exit > 0.5 ? `0 0 34px ${hexA(p.accent, 0.7)}` : undefined, scale: String(prog(frame, ASK + T.beats(1) - 2, 18, ease.backOut)), transformOrigin: '0 50%' }}>{p.url}</div>
        </div>
      )}
      <FilmOverlay grain={0.06} vignette={0.4} frame={frame} />
    </AbsoluteFill>
  );
}
