import { AbsoluteFill, Img, useCurrentFrame } from 'remotion';
import { z } from 'zod';
import { color, font, image, num, text, toggle } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Grain, clamp, displayFace, ease, mix, prog, rand, tempo } from '@/kit';
import { Tondo, type Inks } from './tondo';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Mint Night Invite',
  category: 'event',
  description: 'Event invite for a launch party or meetup: a round artwork assembles on the beat, rolls aside for the title, date, doors and venue, counts 3-2-1 and lands on the RSVP card. Optional venue photo.',
  tags: ['event', 'invite', 'mint', 'launch party', 'web3', 'countdown', 'rsvp', 'bauhaus'],
};

const FPS = 60;
const T = tempo(FPS, 120); // beat = 30 frames, bar = 120
export const video: VideoConfig = { width: 1920, height: 1080, fps: FPS, durationInFrames: T.bars(6) };

export const schema = z.object({
  kicker: text('Line above the title').default("You're invited"),
  title: text('Event name').default('Mint Night'),
  date: text('Date').default('Thu 14 January'),
  time: text('Times').default('Doors 18:00, mint 19:00'),
  place: text('Place').default('Halle Neun, Berlin'),
  countLine: text('Line under the countdown').default('At 19:00 we count down together'),
  countdown: toggle('3-2-1 countdown').default(true),
  rsvp: text('RSVP button').default('RSVP at tondo.example/night'),
  seats: text('Note by the button').default('120 seats, free entry'),
  photo: image('Venue or artist photo (optional)').default(''),
  logo: image('Logo (optional)').default(''),
  font: font('Title font').default('shrikhand'),
  seed: num(1, 99, 1, 'Artwork').default(23),
  background: color('Background').default('#F2EBDD'),
  ink: color('Ink').default('#111111'),
  accent: color('Red').default('#D9381E'),
  accent2: color('Blue').default('#1D4E9E'),
  pop: color('Yellow').default('#F2B90F'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'gallery-opening': { font: 'fraunces', kicker: 'Opening night', title: 'Round Works', date: 'Fri 5 March', time: '18:30 to late', place: 'Kiosk Gallery, Rotterdam', countdown: false, rsvp: 'Guest list: kiosk.example', seats: 'Show runs until 2 April', background: '#F4E9D8', ink: '#2E2A24', accent: '#D96C3D', accent2: '#2C7873', pop: '#E9B44C', seed: 57 },
  riso: { font: 'syne', background: '#F4EFE6', ink: '#1F2A6B', accent: '#FF48B0', accent2: '#0078BF', pop: '#FFE800', seed: 8 },
  'dev-meetup': { kicker: 'Builders, come along', title: 'Wallet Lab', date: 'Tue 9 February', time: '17:00 to 21:00', place: 'Room 4, Lisbon', countLine: 'Three talks, two demos, one pizza', rsvp: 'Save a seat: tondo.example/lab', seats: '40 seats, bring a laptop', background: '#EEF1E6', ink: '#1E2A1A', accent: '#E85D3F', accent2: '#4F7A34', pop: '#E3B52E', seed: 34 },
};

type P = z.infer<typeof schema>;
const W = video.width, H = video.height;
const [B2, B3, B4, B5, END] = [1, 2, 3, 4, 6].map((n) => T.bars(n));
const ADVANCE: Record<string, number> = { shrikhand: 0.58, syne: 0.76, fraunces: 0.6, unbounded: 0.82, anton: 0.46, bebas: 0.42, instrument: 0.45 };

export default function MintNightInvite(p: P) {
  const frame = useCurrentFrame();
  const face = displayFace(p.font);
  const adv = ADVANCE[p.font] ?? 0.64;
  const track = p.font === 'shrikhand' ? '-0.01em' : '-0.04em';
  const inks: Inks = { ink: p.ink, paper: '#FBF6EA', red: p.accent, blue: p.accent2, yellow: p.pop };
  // Without the countdown, bar 4 keeps holding the details and the card follows as usual.
  const count = p.countdown;

  // ---- Bars 1-3: the disc -------------------------------------------------
  // Quarter i is seated exactly on beat i; each landing kicks the whole disc.
  const away = [0, 1, 2, 3].map((i) => (i === 0 ? 0 : 6 * (1 - prog(frame, T.beats(i) - 16, 16, ease.inSoft))));
  const kick = [0, 1, 2, 3].reduce((s, i) => {
    const a = frame - T.beats(i);
    return a >= 0 && i > 0 ? s + Math.exp(-a / 5) * 0.06 : s;
  }, 0);
  const roll = prog(frame, B2 - 4, 44, ease.inOut);
  const clicks = [0, 1, 2].reduce((s, i) => s + prog(frame, B3 + T.beats(i), 18, ease.backOut), 0);
  const R1 = mix(390, 540, roll);
  const dx = mix(W / 2, 1486, roll);
  const dy = mix(H / 2, 520, roll);
  const turn = -14 + roll * 180 + clicks * 90 + Math.sin(frame / 50) * 1.2;
  const photoIn = p.photo ? prog(frame, B2 + T.beats(2), 30, ease.out) : 0;

  // ---- Title and details ----------------------------------------------------
  const words = p.title.split(' ').filter(Boolean);
  const longest = Math.max(...words.map((w) => w.length), 1);
  const lines = words.length > 3 ? [words.slice(0, 2).join(' '), words.slice(2).join(' ')] : words;
  const size = Math.min(238, 735 / (Math.max(longest, ...lines.map((l) => l.length)) * adv), 476 / lines.length);
  const rows = [p.date, p.time, p.place].filter(Boolean);
  const rowY = 1080 - 96 - rows.length * 94;

  // ---- Bar 4: countdown ------------------------------------------------------
  const wipe = (at: number) => prog(frame, at, 20, ease.inOutSoft) * 1240;
  const beatsIn = [B4, B4 + T.beats(1), B4 + T.beats(2), B4 + T.beats(3)];
  const grounds = [p.accent, p.accent, p.accent2, p.pop];
  const n = frame >= beatsIn[3] ? 3 : frame >= beatsIn[2] ? 2 : frame >= beatsIn[1] ? 1 : 0;
  const numIn = n > 0 ? prog(frame, beatsIn[n], 14, ease.backOut) : 0;
  const numPulse = n > 0 ? 1 + (frame - beatsIn[n]) * 0.0016 : 1;
  const countOn = count && frame >= B4 && frame < B5 + 26;
  const onYellow = n === 3;
  const dialTurn = [0, 1, 2, 3].reduce((s, i) => s + prog(frame, beatsIn[i], 22, ease.backOut) * 90, 0);

  // ---- Bars 5-6: RSVP card ---------------------------------------------------
  const cardOn = frame >= B5;
  const close = prog(frame, END - 30, 28, ease.inOut);
  const cardTurn = [0, 1, 2, 3].reduce((s, i) => s + prog(frame, B5 + T.beats(1 + i * 2), 20, ease.backOut) * 90, 0);
  const cardTitle = Math.min(250, 1560 / (Math.max(4, p.title.length) * adv));
  const rowW = 210;

  const cardWords = (delay: number) => prog(frame, B5 + delay, 26, ease.out);

  return (
    <AbsoluteFill style={{ background: close > 0 ? p.accent : p.background, color: p.ink, overflow: 'hidden', fontFamily: FONTS.outfit }}>
      {/* ── Bars 1 to 3 ── */}
      {frame < (count ? B4 + 22 : B5 + 22) && (
        <AbsoluteFill>
          <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
            {/* Rings leave the disc on every landing */}
            {[0, 1, 2, 3, 4, 8, 9, 10].map((b) => {
              const u = clamp((frame - T.beats(b)) / 46);
              if (u <= 0 || u >= 1) return null;
              // Once there is copy beside the disc, rings stay close to it.
              const reach = b < 4 ? 0.9 : 0.1;
              return <circle key={b} cx={dx} cy={dy} r={R1 * (1.05 + ease.out(u) * reach)} fill="none" stroke={[p.accent2, p.accent, p.pop, p.accent][b % 4]} strokeWidth={34 * (1 - u)} />;
            })}
            {/* The empty seat, waiting for its quarters */}
            {frame < T.beats(3) && <circle cx={dx} cy={dy} r={R1} fill="none" stroke={p.ink} strokeWidth={7} strokeLinecap="round" strokeDasharray="1 24.5" strokeDashoffset={-frame * 0.8} />}
            <Tondo id="mn-main" seed={p.seed} x={dx} y={dy} r={R1 * (1 + kick)} inks={inks} turn={turn} line={7} shadow={roll > 0 ? 16 * roll : 0} away={away} image={p.photo || undefined} imageIn={photoIn} />
            {/* Two small ones trail the big one in */}
            {[[238, 0.17, 5], [128, 0.25, 11]].map(([deg, k, s], i) => {
              const inn = prog(frame, B2 + 26 + i * 8, 26, ease.backOut);
              const a = ((deg + Math.sin(frame / 60 + i) * 3 + (1 - inn) * 60) * Math.PI) / 180;
              const r = R1 * k;
              const d = R1 + r + 16;
              return <Tondo key={s} id={`mn-${s}`} seed={p.seed + s} x={dx + Math.cos(a) * d} y={dy + Math.sin(a) * d} r={r * inn} inks={inks} turn={frame * (i ? 0.8 : -1.1)} line={6} shadow={8} />;
            })}
          </svg>

          {frame >= B2 && (
            <div style={{ position: 'absolute', left: 112, top: 96, width: 860 }}>
              <div style={{ overflow: 'hidden', height: 70 }}>
                <div style={{ fontFamily: FONTS.fraunces, fontWeight: 600, fontSize: 54, lineHeight: '66px', translate: `0 ${(1 - prog(frame, B2 + 8, 26)) * 80}px` }}>{p.kicker}</div>
              </div>
              {lines.map((l, i) => {
                const t = prog(frame, B2 + T.beats(1) + i * 15 - 6, 24, ease.out);
                return (
                  <div key={i} style={{ overflow: 'hidden', margin: '0 -40px', padding: '0 40px', height: size * 1.04 }}>
                    <div style={{ ...face, fontSize: size, lineHeight: 1.12, letterSpacing: track, whiteSpace: 'nowrap', transformOrigin: '0 100%', translate: `0 ${(1 - t) * 115}%`, rotate: `${(1 - t) * 7}deg` }}>{l}</div>
                  </div>
                );
              })}
            </div>
          )}

          {/* One row per beat, each under its own rule */}
          {rows.map((r, i) => {
            const at = B3 + T.beats(i);
            const t = prog(frame, at - 4, 24, ease.out);
            if (t <= 0) return null;
            return (
              <div key={i} style={{ position: 'absolute', left: 112, top: rowY + i * 94, width: 770, height: 94 }}>
                <div style={{ height: 7, width: `${t * 92}%`, background: p.ink }} />
                <div style={{ overflow: 'hidden', height: 84 }}>
                  <div style={{ fontWeight: 800, fontSize: Math.min(56, 760 / (r.length * 0.53)), letterSpacing: '-0.02em', lineHeight: '82px', whiteSpace: 'nowrap', translate: `0 ${(1 - t) * 90}px` }}>{r}</div>
                </div>
              </div>
            );
          })}
        </AbsoluteFill>
      )}

      {/* ── Bar 4: 3, 2, 1 ── */}
      {countOn && (
        <AbsoluteFill>
          <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
            <circle cx={mix(dx, W / 2, prog(frame, B4, 20))} cy={H / 2} r={wipe(B4) } fill={grounds[0]} />
            {[2, 3].map((i) => frame >= beatsIn[i] && <circle key={i} cx={W / 2} cy={H / 2} r={wipe(beatsIn[i])} fill={grounds[i]} />)}
            {/* Dial: two opposite quarters that turn once per count */}
            <g transform={`translate(${W / 2} ${H / 2 - 40}) rotate(${dialTurn}) scale(${prog(frame, B4 + 6, 24, ease.backOut) * 4.4})`} fill={p.ink} opacity={0.16}>
              <path d="M0 0H100A100 100 0 0 1 0 100Z" />
              <path d="M0 0H-100A100 100 0 0 1 0-100Z" />
            </g>
          </svg>
          {n > 0 && (
            <div style={{ position: 'absolute', left: 0, right: 0, top: H / 2 - 40 - 400, height: 800, display: 'grid', placeItems: 'center' }}>
              <div style={{ ...face, fontSize: 760, lineHeight: 1, color: onYellow ? p.ink : p.background, scale: String(mix(0.4, 1, numIn) * numPulse), rotate: `${(1 - numIn) * -50}deg`, paddingRight: 40 }}>{4 - n}</div>
            </div>
          )}
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: 58, textAlign: 'center', fontFamily: FONTS.fraunces, fontWeight: 600, fontSize: 60, color: onYellow ? p.ink : p.background, opacity: prog(frame, B4 + 10, 14), translate: `0 ${(1 - prog(frame, B4 + 10, 24)) * 50}px` }}>{p.countLine}</div>
        </AbsoluteFill>
      )}

      {/* ── Bars 5 and 6: RSVP card ── */}
      {cardOn && (
        <AbsoluteFill style={{ clipPath: `circle(${prog(frame, B5, 24, ease.inOutSoft) * 1240 * (1 - close)}px at ${mix(W / 2, 1590, close)}px ${mix(H / 2, 816, close)}px)`, background: p.background }}>
          <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
            <Tondo id="mn-card" seed={p.seed} x={1590} y={816} r={400 * prog(frame, B5 + 8, 34, ease.backOut)} inks={inks} turn={-14 + cardTurn} line={7} shadow={14} image={p.photo || undefined} />
            {[[205, 0.22, 5], [174, 0.13, 17]].map(([deg, k, s], i) => {
              const inn = prog(frame, B5 + 22 + i * 7, 28, ease.backOut);
              const a = ((deg - (frame - B5) * 0.05) * Math.PI) / 180;
              const r = 400 * k;
              const d = 400 + r + 14;
              return <Tondo key={s} id={`mn-c${s}`} seed={p.seed + s} x={1590 + Math.cos(a) * d} y={816 + Math.sin(a) * d} r={r * inn} inks={inks} turn={(frame - B5) * (i % 2 ? -0.9 : 0.7)} line={6} shadow={7} />;
            })}
            {/* Burst of loose halves on the cut */}
            {Array.from({ length: 22 }, (_, i) => {
              const u = clamp((frame - B5 - 4) / (34 + rand(i * 3.3) * 26));
              if (u <= 0 || u >= 1) return null;
              const a = rand(i * 7.7) * Math.PI * 2;
              const d = ease.out(u) * (520 + rand(i * 1.9) * 760);
              const s = (22 + rand(i * 4.1) * 34) * (1 - ease.in(u));
              return <path key={i} d="M0-1A1 1 0 0 1 0 1Z" fill={[p.accent, p.accent2, p.pop, p.ink][i % 4]} transform={`translate(${W / 2 + Math.cos(a) * d} ${H / 2 + Math.sin(a) * d}) rotate(${rand(i) * 360 + u * 260}) scale(${s})`} />;
            })}
          </svg>
          <div style={{ position: 'absolute', left: 112, top: 96, right: 60 }}>
            <div style={{ fontFamily: FONTS.fraunces, fontWeight: 600, fontSize: 54, lineHeight: '66px', opacity: cardWords(8), display: 'flex', alignItems: 'center', gap: 30 }}>
              {p.logo && <Img src={p.logo} style={{ height: 66, maxWidth: 320, objectFit: 'contain' }} />}
              {p.kicker}
            </div>
            <div style={{ ...face, fontSize: cardTitle, lineHeight: 1.08, letterSpacing: track, whiteSpace: 'nowrap', translate: `${(1 - cardWords(4)) * -120}px 0`, opacity: clamp(cardWords(4) * 2), color: p.accent }}>{p.title}</div>
          </div>
          <div style={{ position: 'absolute', left: 112, top: 462, width: rowW * 4.2 }}>
            {rows.map((r, i) => {
              const t = cardWords(T.beats(1) + i * 6);
              return <div key={i} style={{ fontWeight: 800, fontSize: Math.min(60, 880 / (r.length * 0.53)), letterSpacing: '-0.02em', lineHeight: 1.3, whiteSpace: 'nowrap', opacity: clamp(t * 2), translate: `0 ${(1 - t) * 40}px` }}>{r}</div>;
            })}
          </div>
          <div style={{ position: 'absolute', left: 112, bottom: 98 }}>
            <div style={{ display: 'inline-block', background: p.ink, color: p.background, borderRadius: 999, padding: '32px 58px', fontWeight: 800, fontSize: Math.min(54, 860 / (Math.max(8, p.rsvp.length) * 0.54)), letterSpacing: '-0.01em', lineHeight: 1, whiteSpace: 'nowrap', transformOrigin: '0 50%', scale: String(prog(frame, B5 + T.beats(2), 22, ease.backOut) * (1 + Math.max(0, Math.sin(((frame - B5) / T.beats(4)) * Math.PI * 2)) * 0.018)) }}>{p.rsvp}</div>
            <div style={{ fontWeight: 500, fontSize: 46, lineHeight: 1.2, marginTop: 22, opacity: cardWords(T.beats(3)) }}>{p.seats}</div>
          </div>
        </AbsoluteFill>
      )}
      <Grain opacity={0.12} frame={frame} />
    </AbsoluteFill>
  );
}
