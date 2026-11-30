import { AbsoluteFill, Img, useCurrentFrame } from 'remotion';
import { z } from 'zod';
import { color, image, num, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, Dust, FilmOverlay, SweepReveal, WordsIn, clamp, displayFace, ease, hexA, keys, mix, prog, rand, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Customer Thank-You',
  category: 'thank-you',
  description:
    'A square thank-you post for a customer: a receipt page feeds out of a copier slot, the scan bar prints "THANK YOU" in toner, the customer name sweeps in, a delivered-scans counter climbs, and envelopes drift up like confetti.',
  tags: ['thank you', 'customer', 'milestone', 'social', 'square', 'receipt'],
};

// 60 fps on a 120 BPM grid: 1 beat = 30 frames, 1 bar = 120. Four bars = 8 s.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1080, height: 1080, fps: FPS, durationInFrames: T.bars(4) };

export const schema = z.object({
  receipt: text('Receipt label').default('Tonerpost · Delivery receipt'),
  number: text('Receipt no.').default('No. 0412'),
  headline: text().default('Thank you'),
  customer: text('Customer').default('Brightline Dental'),
  count: num(0, 999999, 1, 'Scans delivered').default(12480),
  countLabel: text('Counter label').default('scans delivered since March'),
  note: text('Note').default('Every invoice, X-ray and consent form, delivered.'),
  signature: text().default('Maya and the Tonerpost team'),
  logo: image('Customer logo (optional)').default(''),
  background: color().default('#2B1B2E'),
  paper: color('Paper').default('#FFE9D6'),
  toner: color('Toner ink').default('#2B1B2E'),
  accent: color('Scan light').default('#FF8E5E'),
  accent2: color('Seal').default('#E5487A'),
  pop: color('Highlight').default('#FFD27F'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'first-month': { customer: 'Harbor & Pine Legal', count: 3120, countLabel: 'scans in your first month', note: 'Thirty days of contracts, delivered without a hiccup.' },
  cherry: { background: '#2A0A10', paper: '#FFE8E0', toner: '#3F1019', accent: '#E3173E', accent2: '#F7B32B', pop: '#F7B32B' },
  frost: { background: '#D3DDE3', paper: '#FFFFFF', toner: '#17242E', accent: '#E4572E', accent2: '#2F6F8F', pop: '#F2B134' },
};

type P = z.infer<typeof schema>;

const S = 1080;
const PAGE = { x: 170, w: 740, top: 132, h: 920 };
// Vertical rhythm inside the page (page coordinates).
const Y = { head: 138, name: 396, count: 478, label: 590, note: 676 };
const SLOT_Y = 118;
const FEED = { start: 6, dur: T.beats(2) - 6 };
const PRINT = { start: T.beats(2), dur: T.beats(2) }; // scan bar prints the headline on beats 3-4
const NAME = T.bars(1);
const NOTE = T.bars(2);
const EXIT = T.bars(4) - 40;

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 140;
};

function Envelope({ size, p }: { size: number; p: P }) {
  return (
    <svg width={size} height={size * 0.7} viewBox="-24 -17 48 34" style={{ overflow: 'visible', display: 'block' }}>
      <rect x={-22} y={-15} width={44} height={30} rx={4} fill={p.paper} stroke={p.toner} strokeWidth={2.2} />
      <path d="M-20 -13 L0 3 L20 -13" fill="none" stroke={p.toner} strokeWidth={2.2} strokeLinejoin="round" />
      <circle cx={0} cy={3} r={4.5} fill={p.accent2} />
    </svg>
  );
}

/** Envelopes launched from below the page: arc up fast, then hang and drift with drag. */
function EnvelopeConfetti({ frame, start, p }: { frame: number; start: number; p: P }) {
  const t = (frame - start) / FPS;
  if (t < 0) return null;
  return (
    <>
      {Array.from({ length: 16 }, (_, i) => {
        const r = (k: number) => rand(i * 11.3 + k * 3.7);
        const side = i % 2 ? 1 : -1;
        const x0 = S / 2 + side * (400 + r(1) * 110);
        const vx = -side * (r(2) * 120 - 40);
        const vy = -(700 + r(3) * 1100);
        const k = 2.2; // linear drag
        const decay = (1 - Math.exp(-k * t)) / k;
        const terminal = 90; // px/s drift once the throw is spent
        const x = x0 + vx * decay + Math.sin(t * 2 + i) * 30;
        const y = S + 40 + vy * decay + terminal * t;
        const size = 46 + r(4) * 40;
        const fade = 1 - clamp((frame - EXIT + 20) / 30);
        return (
          <div key={i} style={{ position: 'absolute', left: x - size / 2, top: y, rotate: `${(r(5) - 0.5) * 60 + Math.sin(t * 3 + i) * 14}deg`, opacity: clamp(t * 6) * fade }}>
            <Envelope size={size} p={p} />
          </div>
        );
      })}
    </>
  );
}

export default function CustomerThankYou(p: P) {
  const frame = useCurrentFrame();
  const dark = isDark(p.background);

  // Page feeds out of the slot (eased), then the scan bar prints the headline.
  const feed = prog(frame, FEED.start, FEED.dur, ease.outSoft);
  const pageY = mix(SLOT_Y - PAGE.h, PAGE.top, feed);
  const print = prog(frame, PRINT.start, PRINT.dur, ease.inOutSoft);
  const barY = mix(60, PAGE.h - 40, print); // in page coordinates
  const printing = frame >= PRINT.start && frame <= PRINT.start + PRINT.dur;
  const flash = keys(frame, [NAME - 2, NAME + 2, NAME + 26], [0, 1, 0], [ease.out, ease.outSoft]);
  const exit = prog(frame, EXIT, 40, ease.in);
  const lift = mix(0, -S, exit); // page slides back up into the slot
  const push = mix(1, 1.03, prog(frame, NAME, EXIT - NAME, ease.inOutSoft));

  const count = Math.round(p.count * ease.out(clamp((frame - NAME - 10) / 90)));
  // Climate's capitals run ~1.1em wide; size so the longest word fits the page.
  const longest = Math.max(...p.headline.split(' ').map((w) => w.length), 1);
  const HEAD = Math.min(150, Math.floor(640 / (longest * 1.12)));
  const stampAt = NOTE + T.beats(3);

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, fontFamily: FONTS.familjen }}>
      <Backdrop
        base={p.background}
        frame={frame}
        grid={{ opacity: dark ? 0.06 : 0.1, size: 40, y: -frame * 0.15, color: dark ? '255,233,214' : '23,36,46' }}
        lift={dark ? 'rgba(255,200,160,0.06)' : 'rgba(255,255,255,0.5)'}
        glows={[
          { x: S / 2, y: 140, size: 1100, color: hexA(p.accent, 0.4), opacity: 0.55 + 0.2 * Math.sin(frame / 40) + flash * 0.4 },
          { x: 120, y: 1000, size: 900, color: hexA(p.accent2, 0.3), opacity: 0.7 },
          { x: 980, y: 900, size: 800, color: hexA(p.pop, 0.2), opacity: 0.6 },
        ]}
        grain={0}
        vignette={dark ? 0.5 : 0.12}
      />
      <Dust frame={frame} width={S} height={S} count={36} color={p.pop} seed={8} speed={0.6} opacity={0.35} maxSize={5} />

      <AbsoluteFill style={{ scale: String(push) }}>
        <EnvelopeConfetti frame={frame} start={NAME} p={p} />

        {/* The page, clipped so it emerges from the slot */}
        <div style={{ position: 'absolute', left: 0, top: SLOT_Y, width: S, height: S - SLOT_Y, overflow: 'hidden' }}>
          <div
            style={{
              position: 'absolute',
              left: PAGE.x,
              top: pageY - SLOT_Y + lift,
              width: PAGE.w,
              height: PAGE.h,
              background: p.paper,
              borderRadius: 6,
              boxShadow: `0 40px 80px rgba(0,0,0,0.35), 12px 12px 0 ${hexA(p.accent2, 0.9)}`,
              color: p.toner,
              overflow: 'hidden',
            }}
          >
            {/* Paper tooth */}
            <div style={{ position: 'absolute', inset: 0, backgroundImage: `radial-gradient(${hexA(p.toner, 0.07)} 1px, transparent 1.4px)`, backgroundSize: '7px 7px' }} />
            {/* Receipt header */}
            <div style={{ position: 'absolute', left: 56, right: 56, top: 50, display: 'flex', justifyContent: 'space-between', fontFamily: FONTS.spacemono, fontSize: 22, letterSpacing: '0.08em', textTransform: 'uppercase', whiteSpace: 'nowrap', opacity: 0.8 }}>
              <span>{p.receipt}</span>
              <span>{p.number}</span>
            </div>
            <div style={{ position: 'absolute', left: 56, right: 56, top: 98, borderTop: `3px dashed ${hexA(p.toner, 0.35)}` }} />

            {/* Headline, printed line by line as the bar passes */}
            <div
              style={{
                position: 'absolute',
                left: 50,
                right: 40,
                top: Y.head,
                ...displayFace('climate'),
                fontSize: HEAD,
                lineHeight: 0.92,
                letterSpacing: '-0.02em',
                textTransform: 'uppercase',
                clipPath: `inset(0 0 ${frame < PRINT.start ? 100 : clamp(1 - (barY - Y.head) / (HEAD * 1.9)) * 100}% 0)`,
                textShadow: `6px 6px 0 ${hexA(p.accent, 0.9)}`,
              }}
            >
              {p.headline}
            </div>

            {/* Customer name, on the downbeat */}
            {frame >= NAME - 2 && (
              <SweepReveal frame={frame} start={NAME} dur={28} blur={12} style={{ position: 'absolute', left: 56, right: 56, top: Y.name }}>
                <div style={{ fontSize: p.customer.length > 18 ? 54 : 64, fontWeight: 700, letterSpacing: '-0.02em', lineHeight: 1, whiteSpace: 'nowrap' }}>
                  <span style={{ fontFamily: FONTS.spacemono, fontSize: 30, fontWeight: 400, letterSpacing: '0.1em', marginRight: 16, opacity: 0.7 }}>TO</span>
                  {p.customer}
                </div>
              </SweepReveal>
            )}

            {/* Counter */}
            <div style={{ position: 'absolute', left: 50, top: Y.count, opacity: prog(frame, NAME + 8, 20) }}>
              <span style={{ ...displayFace('climate'), fontSize: 84, color: p.toner, background: hexA(p.pop, 0.9), padding: '0 14px', lineHeight: 1.12, display: 'inline-block' }}>{count.toLocaleString('en-US')}</span>
            </div>
            <div style={{ position: 'absolute', left: 56, right: 56, top: Y.label, fontSize: 44, fontWeight: 500, opacity: prog(frame, NAME + 20, 20), translate: `0 ${mix(12, 0, prog(frame, NAME + 20, 24))}px` }}>
              {p.countLabel}
            </div>

            <div style={{ position: 'absolute', left: 56, right: 56, top: Y.note - 18, borderTop: `3px dashed ${hexA(p.toner, 0.35)}`, scale: `${prog(frame, NOTE - 10, 30, ease.inOutSoft)} 1`, transformOrigin: 'left' }} />
            <WordsIn
              text={p.note}
              frame={frame}
              start={NOTE}
              stagger={4}
              style={{ position: 'absolute', left: 56, right: p.logo ? 196 : 56, top: Y.note, fontSize: 44, fontWeight: 700, lineHeight: 1.12 }}
            />
            <div style={{ position: 'absolute', left: 56, bottom: 44, fontStyle: 'italic', fontSize: 34, opacity: prog(frame, NOTE + T.beats(2), 24) * 0.85 }}>— {p.signature}</div>
            {p.logo && (
              <Img
                src={p.logo}
                style={{ position: 'absolute', right: 56, bottom: 40, width: 120, height: 120, objectFit: 'contain', opacity: prog(frame, NOTE + T.beats(2), 24), mixBlendMode: 'multiply' }}
              />
            )}
            {/* Sent stamp */}
            <div
              style={{
                position: 'absolute',
                right: 60,
                top: Y.head + HEAD * 0.96,
                width: 128,
                height: 128,
                borderRadius: '50%',
                border: `5px solid ${p.accent2}`,
                color: p.accent2,
                display: 'grid',
                placeItems: 'center',
                fontFamily: FONTS.spacemono,
                fontWeight: 700,
                fontSize: 24,
                letterSpacing: '0.1em',
                rotate: '-14deg',
                scale: String(mix(1.6, 1, prog(frame, stampAt, 14, ease.out))),
                opacity: prog(frame, stampAt, 8),
              }}
            >
              SENT ✓
            </div>

            {/* The scan bar that prints the page */}
            {printing && (
              <>
                <div style={{ position: 'absolute', left: 0, right: 0, top: barY - 80, height: 160, background: `radial-gradient(ellipse 60% 50% at 50% 50%, ${hexA(p.accent, 0.5)}, transparent 70%)`, mixBlendMode: 'multiply' }} />
                <div style={{ position: 'absolute', left: -10, right: -10, top: barY - 4, height: 8, background: `linear-gradient(90deg, ${p.accent}, ${p.pop} 50%, ${p.accent})`, boxShadow: `0 0 30px ${p.accent}, 0 0 60px ${p.accent}` }} />
              </>
            )}
          </div>
        </div>

        {/* The copier slot the page feeds from */}
        <div
          style={{
            position: 'absolute',
            left: PAGE.x - 50,
            top: SLOT_Y - 34,
            width: PAGE.w + 100,
            height: 48,
            borderRadius: 24,
            background: dark ? '#120A13' : '#2E2A24',
            boxShadow: `0 0 0 6px ${hexA(p.paper, 0.12)}, 0 14px 40px rgba(0,0,0,0.4)`,
            translate: `0 ${mix(0, -200, exit)}px`,
          }}
        >
          <div style={{ position: 'absolute', left: 30, right: 30, top: 30, height: 6, borderRadius: 3, background: p.accent, boxShadow: `0 0 ${18 + 10 * Math.sin(frame / 10)}px ${p.accent}`, opacity: 0.85 }} />
          <div style={{ position: 'absolute', right: 26, top: 14, width: 12, height: 12, borderRadius: '50%', background: p.pop, opacity: 0.6 + 0.4 * Math.abs(Math.sin(frame / 12)) }} />
        </div>
      </AbsoluteFill>

      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 35%, ${hexA(p.pop, flash * 0.6)} 0%, transparent 55%)`, mixBlendMode: 'screen' }} />
      <FilmOverlay grain={0.06} vignette={dark ? 0.4 : 0.12} frame={frame} />
    </AbsoluteFill>
  );
}
