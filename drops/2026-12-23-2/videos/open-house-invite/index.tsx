import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { z } from 'zod';
import { color, font, image, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, FilmOverlay, SweepReveal, WordsIn, clamp, displayFace, ease, hexA, keys, mix, prog, rand, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Open House Invite',
  category: 'event',
  description: 'Story-format invite to a recruiting open house: a citrus seal unfolds segment by segment, the title sweeps in, a date ticket slides up and an RSVP stamp slams down on the beat.',
  tags: ['event', 'invite', 'open house', 'hiring', 'story', 'rsvp'],
};

// 60 fps on a 120 BPM grid: 1 beat = 30 frames, 1 bar = 120. 4 bars = 8 s.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1080, height: 1920, fps: FPS, durationInFrames: T.bars(4) };

export const schema = z.object({
  eyebrow: text().default('You’re invited'),
  company: text('Company').default('Pomelo'),
  title: text('Title').default('Open House'),
  accentWord: text('Word to colour (in title)').default('Open'),
  blurb: textarea().default('Meet the team behind our 24 new roles. Drinks, demos and a very honest Q&A.'),
  date: text('Date').default('Thu 15 Jan'),
  time: text('Time').default('18:00 – 21:00'),
  place: text('Place').default('Rua do Alecrim 42 · Lisbon'),
  stamp: text('Stamp').default('RSVP'),
  cta: text('Call to action').default('pomelo.work/openhouse'),
  seal: text('Seal rim text').default('OPEN HOUSE · WE’RE HIRING · '),
  photo: image('Team photo (fills the seal)').default(''),
  font: font('Headline font').default('gloock'),
  background: color().default('#FFF8E1'),
  surface: color('Paper').default('#FFE9A8'),
  ink: color('Ink').default('#1C2B1A'),
  accent: color('Citrus').default('#FF7A00'),
  accent2: color('Leaf').default('#2BB24C'),
  pop: color('Stamp').default('#FF3D7F'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'mid-century': { background: '#F4E9D8', surface: '#E6D3B3', ink: '#2E2A24', accent: '#D96C3D', accent2: '#2C7873', pop: '#E9B44C' },
  matcha: { background: '#EEF1E6', surface: '#DCE3CC', ink: '#1E2A1A', accent: '#6A8D3A', accent2: '#C9A227', pop: '#E85D3F', title: 'Team Breakfast', accentWord: 'Breakfast', date: 'Sat 24 Jan', time: '09:30 – 12:00' },
  'ink-gold': { background: '#0D0D0F', surface: '#1C1C20', ink: '#F3EDE2', accent: '#C9A45C', accent2: '#6E6A62', pop: '#E8D9B5', title: 'Hiring Night', accentWord: 'Night', eyebrow: 'Invitation only' },
};

type P = z.infer<typeof schema>;

const W = 1080;
const H = 1920;
const SEAL = { cx: 540, cy: 545, r: 265 };
const TICKET_Y = 1318;
const SEGS = 10;

/** The citrus seal, unfolding: segments pop in around the dial, rim draws, text fades on. */
function Seal({ frame, p, start }: { frame: number; p: P; start: number }) {
  const { cx, cy, r } = SEAL;
  const rimW = r * 0.2;
  const inner = r - rimW - r * 0.05;
  const textR = r - rimW / 2;
  const fs = rimW * 0.48;
  const circ = 2 * Math.PI * textR;
  const unit = Math.max(1, p.seal.length) * fs * 0.66;
  const rim = p.seal.repeat(Math.max(1, Math.round(circ / unit)));
  const disc = prog(frame, start, 26, ease.backOut);
  const spin = -12 + frame * 0.12; // slow constant turn keeps the hold alive
  const textOn = prog(frame, start + 30, 30, ease.out);
  return (
    <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
      <defs>
        <path id="oh-rim" d={`M ${cx - textR} ${cy} a ${textR} ${textR} 0 1 1 ${textR * 2} 0 a ${textR} ${textR} 0 1 1 ${-textR * 2} 0`} />
        <clipPath id="oh-photo">
          <circle cx={cx} cy={cy} r={inner} />
        </clipPath>
      </defs>
      <g transform={`translate(${cx} ${cy}) scale(${disc}) translate(${-cx} ${-cy})`}>
        <circle cx={cx + 14} cy={cy + 14} r={r} fill={p.ink} />
        <circle cx={cx} cy={cy} r={r} fill={p.accent} stroke={p.ink} strokeWidth={4} />
        <circle cx={cx} cy={cy} r={r - rimW} fill={p.background} />
      </g>
      <g transform={`rotate(${spin} ${cx} ${cy})`}>
        {p.photo ? (
          <g opacity={prog(frame, start + 10, 30)}>
            <image href={p.photo} x={cx - inner} y={cy - inner} width={inner * 2} height={inner * 2} preserveAspectRatio="xMidYMid slice" clipPath="url(#oh-photo)" transform={`rotate(${-spin} ${cx} ${cy})`} />
          </g>
        ) : (
          Array.from({ length: SEGS }, (_, i) => {
            const t = prog(frame, start + 8 + i * 3, 22, ease.backOut);
            const a0 = (i / SEGS) * Math.PI * 2 + 0.05;
            const a1 = ((i + 1) / SEGS) * Math.PI * 2 - 0.05;
            const mid = (a0 + a1) / 2;
            const g = r * 0.045;
            const ri = inner * t;
            const pt = (a: number, rr: number) => `${cx + Math.cos(a) * rr} ${cy + Math.sin(a) * rr}`;
            if (t <= 0.001) return null;
            return (
              <g key={i}>
                <path d={`M ${pt(mid, g)} L ${pt(a0, ri)} A ${ri} ${ri} 0 0 1 ${pt(a1, ri)} Z`} fill={p.accent} stroke={p.background} strokeWidth={9} strokeLinejoin="round" />
                <ellipse cx={cx + Math.cos(mid) * ri * 0.62} cy={cy + Math.sin(mid) * ri * 0.62} rx={ri * 0.05} ry={ri * 0.12} transform={`rotate(${(mid * 180) / Math.PI + 90} ${cx + Math.cos(mid) * ri * 0.62} ${cy + Math.sin(mid) * ri * 0.62})`} fill="rgba(255,255,255,0.35)" />
              </g>
            );
          })
        )}
        {!p.photo && <circle cx={cx} cy={cy} r={r * 0.07 * disc} fill={p.background} />}
        <text fontFamily={FONTS.spacemono} fontWeight={700} fontSize={fs} fill={p.background} dominantBaseline="central" opacity={textOn}>
          <textPath href="#oh-rim" textLength={circ * 0.985} lengthAdjust="spacing">
            {rim}
          </textPath>
        </text>
      </g>
      {p.photo && <circle cx={cx} cy={cy} r={inner} fill="none" stroke={p.ink} strokeWidth={4} opacity={disc} />}
    </svg>
  );
}

function Leaf({ x, y, s, rot, p, t }: { x: number; y: number; s: number; rot: number; p: P; t: number }) {
  return (
    <svg style={{ position: 'absolute', left: x - s, top: y - s, overflow: 'visible', scale: String(t), opacity: clamp(t * 2) }} width={s * 2} height={s * 2} viewBox="-1 -1 2 2">
      <g transform={`rotate(${rot})`}>
        <path d="M -0.95 0 C -0.5 -0.62 0.45 -0.6 0.95 0 C 0.45 0.6 -0.5 0.62 -0.95 0 Z" fill={p.ink} transform="translate(0.07 0.07)" />
        <path d="M -0.95 0 C -0.5 -0.62 0.45 -0.6 0.95 0 C 0.45 0.6 -0.5 0.62 -0.95 0 Z" fill={p.accent2} stroke={p.ink} strokeWidth={0.04} />
        <path d="M -0.8 0 Q 0 -0.06 0.8 0" stroke={p.ink} strokeWidth={0.04} fill="none" opacity={0.6} />
      </g>
    </svg>
  );
}

/** Citrus confetti that drifts upward the whole time (seeded, wraps vertically). */
function Confetti({ frame, p }: { frame: number; p: P }) {
  return (
    <>
      {Array.from({ length: 26 }, (_, i) => {
        const r = (k: number) => rand(i * 9.7 + k);
        const depth = 0.4 + r(1) * 0.6;
        const x = r(2) * W + Math.sin(frame / (40 + r(3) * 40) + r(4) * 6) * 30;
        const y = ((((r(5) * (H + 200) - frame * (0.6 + depth * 1.1)) % (H + 200)) + H + 200) % (H + 200)) - 100;
        const s = 10 + depth * 16;
        const c = [p.accent, p.accent2, p.pop, p.surface][i % 4];
        return <div key={i} style={{ position: 'absolute', left: x, top: y, width: s, height: i % 3 === 0 ? s * 0.45 : s, borderRadius: i % 3 === 0 ? 3 : '50%', background: c, border: `2px solid ${hexA(p.ink, 0.5)}`, rotate: `${frame * (1 + r(6) * 2) + r(7) * 360}deg`, opacity: 0.85 * depth }} />;
      })}
    </>
  );
}

export default function OpenHouseInvite(p: P) {
  const frame = useCurrentFrame();
  const end = video.durationInFrames;

  // Beat map
  const SEAL_IN = T.beats(0.5);
  const TITLE = T.beats(3);
  const BLURB = T.beats(4.5);
  const TICKET = T.beats(7);
  const STAMP = T.beats(10);
  const CTA = T.beats(12);

  const stampT = prog(frame, STAMP, 14, ease.in);
  const flash = keys(frame, [STAMP + 10, STAMP + 14, STAMP + 40], [0, 1, 0], [ease.out, ease.outSoft]);
  const shake = frame >= STAMP + 14 && frame < STAMP + 34 ? Math.sin((frame - STAMP) * 2.4) * 10 * (1 - (frame - STAMP - 14) / 20) : 0;
  const push = mix(1, 1.04, prog(frame, 0, end, ease.inOutSoft));
  const outro = prog(frame, end - 30, 30, ease.in);
  const dark = parseInt(p.background.slice(1, 3), 16) < 90;

  const words = p.title.split(' ');
  const ticketT = prog(frame, TICKET, 34, ease.out);
  const ring = prog(frame, STAMP + 14, 46, ease.out);
  const stampXY = { x: 860, y: TICKET_Y + 70 };

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, color: p.ink }}>
      <Backdrop
        base={p.background}
        frame={frame}
        grid={{ opacity: dark ? 0.08 : 0.14, size: 44, y: -frame * 0.15, color: dark ? '255,255,255' : '28,43,26', fade: 0.95 }}
        lift={dark ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.75)'}
        glows={[]}
        grain={0}
        vignette={dark ? 0.45 : 0.08}
      />
      <AbsoluteFill style={{ scale: String(push), translate: `${shake}px ${shake * 0.4}px`, opacity: 1 - outro }}>
        {/* paper sun behind the seal, breathing */}
        <div style={{ position: 'absolute', left: SEAL.cx - 420, top: SEAL.cy - 420, width: 840, height: 840, borderRadius: '50%', background: p.surface, scale: String(prog(frame, 0, 40, ease.out) * (1 + Math.sin(frame / 40) * 0.012)), opacity: dark ? 0.55 : 1 }} />
        <Confetti frame={frame} p={p} />
        <Leaf x={SEAL.cx - 200} y={SEAL.cy - 270} s={100} rot={-140} p={p} t={prog(frame, SEAL_IN + 30, 24, ease.backOut)} />
        <Leaf x={SEAL.cx - 70} y={SEAL.cy - 320} s={76} rot={-100} p={p} t={prog(frame, SEAL_IN + 36, 24, ease.backOut)} />
        <Seal frame={frame} p={p} start={SEAL_IN} />

        {/* eyebrow */}
        <div style={{ position: 'absolute', top: 128, width: W, display: 'flex', justifyContent: 'center', opacity: prog(frame, 6, 24), translate: `0 ${mix(16, 0, prog(frame, 6, 30))}px` }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '14px 30px', borderRadius: 99, border: `3px solid ${p.ink}`, background: p.background, fontFamily: FONTS.spacemono, fontWeight: 700, fontSize: 32, letterSpacing: '0.28em', textTransform: 'uppercase' }}>
            <span style={{ width: 18, height: 18, borderRadius: '50%', background: p.accent2, border: `3px solid ${p.ink}` }} />
            {p.eyebrow}
          </div>
        </div>

        {/* title */}
        <div style={{ position: 'absolute', top: 870, left: 0, width: W, textAlign: 'center' }}>
          <SweepReveal frame={frame} start={TITLE - 6} dur={30}>
            <div style={{ fontFamily: FONTS.spacemono, fontSize: 40, letterSpacing: '0.3em', textTransform: 'uppercase' }}>{p.company}</div>
          </SweepReveal>
          <SweepReveal frame={frame} start={TITLE} dur={36} style={{ marginTop: 18 }}>
            <div style={{ ...displayFace(p.font), fontSize: p.title.length > 11 ? 128 : 148, lineHeight: 0.95, letterSpacing: '-0.03em' }}>
              {words.map((w, i) => (
                <span key={i} style={w === p.accentWord ? { color: p.accent, textShadow: `6px 6px 0 ${p.ink}` } : undefined}>
                  {w}
                  {i < words.length - 1 ? ' ' : ''}
                </span>
              ))}
            </div>
          </SweepReveal>
        </div>

        <WordsIn
          text={p.blurb}
          frame={frame}
          start={BLURB}
          stagger={3}
          style={{ position: 'absolute', top: 1105, left: 110, width: W - 220, justifyContent: 'center', textAlign: 'center', fontFamily: FONTS.syne, fontSize: 46, lineHeight: 1.3 }}
        />

        {/* date ticket */}
        <div
          style={{
            position: 'absolute',
            left: 90,
            top: TICKET_Y,
            width: W - 180,
            rotate: `${mix(6, -2, ticketT)}deg`,
            translate: `0 ${mix(420, 0, ticketT)}px`,
            opacity: clamp(ticketT * 3),
            background: p.surface,
            border: `4px solid ${p.ink}`,
            borderRadius: 28,
            boxShadow: `14px 14px 0 ${p.ink}`,
            overflow: 'hidden',
          }}
        >
          {/* row 1: the date, left-aligned so the stamp has the right-hand corner */}
          <div style={{ padding: '30px 44px 22px', borderBottom: `4px dashed ${hexA(p.ink, 0.55)}` }}>
            <div style={{ fontFamily: FONTS.spacemono, fontSize: 28, letterSpacing: '0.24em', textTransform: 'uppercase', opacity: 0.8 }}>When</div>
            <div style={{ ...displayFace(p.font), fontSize: 100, lineHeight: 1.05, marginTop: 6, letterSpacing: '-0.02em', whiteSpace: 'nowrap', maxWidth: 560 }}>{p.date}</div>
          </div>
          {/* row 2: time + place */}
          <div style={{ padding: '20px 44px 26px', display: 'flex', alignItems: 'center', gap: 28 }}>
            <div style={{ fontFamily: FONTS.syne, fontWeight: 800, fontSize: 46, whiteSpace: 'nowrap' }}>{p.time}</div>
            <div style={{ fontFamily: FONTS.syne, fontSize: 34, lineHeight: 1.25, minWidth: 0 }}>{p.place}</div>
          </div>
        </div>

        {/* shockwave from the stamp */}
        <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
          <circle cx={stampXY.x} cy={stampXY.y} r={140 + ring * 360} fill="none" stroke={p.accent} strokeWidth={mix(12, 1, ring)} opacity={frame >= STAMP + 14 ? (1 - ring) * 0.8 : 0} />
        </svg>
        {/* RSVP stamp */}
        {frame >= STAMP && (
          <div
            style={{
              position: 'absolute',
              left: stampXY.x - 125,
              top: stampXY.y - 125,
              width: 250,
              height: 250,
              borderRadius: '50%',
              background: p.pop,
              border: `5px solid ${p.ink}`,
              boxShadow: `10px 10px 0 ${p.ink}`,
              display: 'grid',
              placeItems: 'center',
              scale: String(mix(2.4, 1, stampT)),
              rotate: `${mix(-40, 12, stampT) + Math.sin(frame / 30) * 2}deg`,
              opacity: clamp(stampT * 4),
            }}
          >
            <div style={{ position: 'absolute', inset: 16, borderRadius: '50%', border: `3px dashed ${dark ? p.background : '#FFF8F0'}` }} />
            <div style={{ ...displayFace(p.font), fontSize: p.stamp.length > 5 ? 54 : 76, color: dark ? p.background : '#FFF8F0', letterSpacing: '-0.01em' }}>{p.stamp}</div>
          </div>
        )}

        {/* CTA */}
        <div style={{ position: 'absolute', top: 1738, width: W, display: 'flex', justifyContent: 'center' }}>
          <div
            style={{
              fontFamily: FONTS.syne,
              fontWeight: 700,
              fontSize: 38,
              padding: '22px 44px',
              borderRadius: 99,
              background: p.ink,
              color: p.background,
              boxShadow: `8px 8px 0 ${p.accent}`,
              scale: String(prog(frame, CTA, 24, ease.backOut)),
              opacity: clamp(prog(frame, CTA, 8)),
              whiteSpace: 'nowrap',
            }}
          >
            {p.cta} →
          </div>
        </div>
      </AbsoluteFill>

      {/* stamp flash, a warm bloom rather than a white-out */}
      <AbsoluteFill style={{ background: `radial-gradient(circle at ${stampXY.x}px ${stampXY.y}px, ${hexA('#FFFFFF', flash * 0.9)} 0%, ${hexA(p.accent, flash * 0.35)} 30%, transparent 60%)`, pointerEvents: 'none' }} />
      <FilmOverlay grain={0.045} vignette={dark ? 0.4 : 0.1} frame={frame} />
    </AbsoluteFill>
  );
}
