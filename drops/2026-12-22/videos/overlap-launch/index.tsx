import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, font, image, num, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { FilmOverlay, SweepReveal, WordsIn, clamp, displayFace, ease, hexA, keys, mix, prog, rand, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Overlap 2.0 Launch',
  category: 'launch',
  description:
    'Square riso launch film: tear-off calendar pages count down on the beat, two ink blocks slam together and overprint, the product name stamps in, feature chips pop and the CTA lands.',
  tags: ['launch', 'calendar', 'saas', 'riso', 'countdown', 'square'],
};

// 60 fps on a 120 BPM grid: beat = 30 frames, bar = 120. 8 s = 4 bars.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1080, height: 1080, fps: FPS, durationInFrames: T.bars(4) };

export const schema = z.object({
  eyebrow: text().default('introducing'),
  product: text('Product name').default('Overlap'),
  version: text('Version sticker (empty to hide)').default('2.0'),
  tagline: text().default('Your whole team’s calendar, in Slack.'),
  month: text('Calendar month').default('january 2027'),
  days: text('Countdown days (comma-separated)').default('mon,tue,wed,thu'),
  launchDate: num(4, 31, 1, 'Launch date (last page)').default(8),
  chip1: text('Feature 1').default('time off'),
  chip2: text('Feature 2').default('birthdays'),
  chip3: text('Feature 3').default('12 time zones'),
  cta: text('Call to action').default('Live in Slack · overlap.team'),
  productImage: image('Product shot (optional)').default(''),
  font: font('Display font').default('syne'),
  paper: color('Paper').default('#F4EFE6'),
  ink: color('Ink').default('#1F2A6B'),
  inkA: color('Ink A').default('#FF48B0'),
  inkB: color('Ink B').default('#0078BF'),
  pop: color('Pop').default('#FFE800'),
});

const SAMPLE_SHOT = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 220"><rect width="320" height="220" rx="14" fill="#FBF7EF"/><rect width="320" height="44" rx="14" fill="#1F2A6B"/><g fill="#E4DDD0">${Array.from({ length: 15 }, (_, i) => `<rect x="${18 + (i % 5) * 58}" y="${60 + Math.floor(i / 5) * 50}" width="50" height="40" rx="6"/>`).join('')}</g><rect x="18" y="114" width="166" height="22" rx="11" fill="#FF48B0" opacity="0.9"/><rect x="92" y="122" width="166" height="22" rx="11" fill="#0078BF" opacity="0.8"/><rect x="250" y="164" width="50" height="40" rx="6" fill="#FFE800"/></svg>`,
)}`;

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'with-screenshot': { productImage: SAMPLE_SHOT },
  bauhaus: { paper: '#F2EBDD', ink: '#111111', inkA: '#D9381E', inkB: '#1D4E9E', pop: '#F2B90F', font: 'archivo' },
  midnight: { paper: '#12001F', ink: '#FBEFFF', inkA: '#FF2E88', inkB: '#B026FF', pop: '#FFD600', tagline: 'Know who’s out before you book.' },
  holidays: { eyebrow: 'just in time for', product: 'Holiday Cover', version: '', month: 'december 2026', days: 'fri,sat,sun,mon', launchDate: 22, chip1: 'cover rota', chip2: 'ooo replies', chip3: 'handoffs', tagline: 'Who’s covering while you’re away.', cta: 'Set it up in 2 minutes →' },
};

type P = z.infer<typeof schema>;

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 110;
};

/** One tear-off page: header, weekday, big date. Falls away when `fall` > 0. */
function Page({ p, day, date, fall, seed, enter }: { p: P; day: string; date: number; fall: number; seed: number; enter: number }) {
  const dir = rand(seed) > 0.5 ? 1 : -1;
  return (
    <div
      style={{
        position: 'absolute',
        left: 540 - 250,
        top: 540 - 290,
        width: 500,
        height: 560,
        transformOrigin: '50% 0%',
        rotate: `${dir * fall * 38}deg`,
        translate: `${dir * fall * 120}px ${fall * fall * 700}px`,
        opacity: 1 - clamp(fall * 1.4 - 0.4),
        scale: String(mix(0.94, 1, enter)),
      }}
    >
      <div style={{ position: 'absolute', inset: 0, translate: '14px 14px', borderRadius: 30, background: p.ink }} />
      <div style={{ position: 'absolute', inset: 0, borderRadius: 30, background: isDark(p.paper) ? '#F4EFE6' : p.paper, border: `5px solid ${p.ink}`, overflow: 'hidden' }}>
        <div style={{ height: 120, background: p.inkA, display: 'grid', placeItems: 'center', fontFamily: FONTS.majormono, fontSize: 44, color: '#1F2A6B' }}>{p.month}</div>
        <div style={{ textAlign: 'center', marginTop: 28, fontFamily: FONTS.majormono, fontSize: 56, color: '#1F2A6B', letterSpacing: '0.1em' }}>{day}</div>
        <div style={{ textAlign: 'center', ...displayFace(p.font), fontSize: 250, lineHeight: 1, letterSpacing: '-0.05em', color: '#1F2A6B', marginTop: -6 }}>{date}</div>
      </div>
      {/* binder holes */}
      {[150, 350].map((x) => (
        <div key={x} style={{ position: 'absolute', left: x - 16, top: -26, width: 32, height: 60, borderRadius: 16, background: '#D5D8DF', border: `4px solid ${p.ink}` }} />
      ))}
    </div>
  );
}

export default function OverlapLaunch(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const dark = isDark(p.paper);
  const blend = dark ? 'screen' : 'multiply';
  const end = video.durationInFrames;
  const HIT = T.bars(1); // blocks slam, title stamps
  const FEAT = T.bars(2); // chips
  const CTA = T.bars(3); // call to action
  const EXIT = end - 30;

  const days = p.days.split(',').map((d) => d.trim()).filter(Boolean).slice(0, 4);
  while (days.length < 4) days.unshift('');

  // Impact: flash, shake, push.
  const flash = keys(frame, [HIT - 2, HIT + 2, HIT + 24], [0, 1, 0], [ease.out, ease.outSoft]);
  const shakeK = Math.max(0, 1 - (frame - HIT) / 18) * (frame >= HIT ? 1 : 0);
  const shake = [(rand(frame * 1.3) - 0.5) * 26 * shakeK, (rand(frame * 2.7) - 0.5) * 26 * shakeK];
  const push = mix(1, 1.05, prog(frame, HIT, end - HIT, ease.inOutSoft));
  const exit = prog(frame, EXIT, 26, ease.in);

  // Blocks slam in from the sides on the downbeat of bar 2, then breathe out of register.
  const slam = prog(frame, HIT - 10, 12, ease.in);
  const settle = prog(frame, HIT, 30, ease.backOut);
  const breathe = Math.sin(((frame - HIT) / T.bar) * Math.PI * 2) * 10 * (frame > HIT ? 1 : 0);
  const blockW = 600;
  const blockH = 360;
  const bx = (side: -1 | 1) => 540 + side * mix(900, 130, slam) + side * (1 - settle) * -16 + side * breathe - blockW / 2;
  // Syne 800 is ~0.82em per character; keep the title inside the safe area.
  const title = Math.min(132, 860 / Math.max(4, p.product.length * 0.82));
  const img = !!p.productImage;

  return (
    <AbsoluteFill style={{ background: p.paper, fontFamily: FONTS.bricolage, overflow: 'hidden' }}>
      {/* halftone screen + paper tooth, drifting */}
      <div
        style={{
          position: 'absolute',
          inset: -40,
          backgroundImage: `radial-gradient(circle, ${hexA(p.ink, dark ? 0.18 : 0.1)} 2.4px, transparent 3px)`,
          backgroundSize: '24px 24px',
          translate: `${(frame * 0.25) % 24}px ${(-frame * 0.15) % 24}px`,
        }}
      />

      <AbsoluteFill style={{ scale: String(push), translate: `${shake[0]}px ${shake[1]}px`, opacity: 1 - exit }}>
        {/* ── Bar 1: tear-off countdown, one page per beat ── */}
        {frame < HIT + 20 &&
          days
            .map((d, i) => ({ d, i, date: p.launchDate - (3 - i) }))
            .reverse()
            .map(({ d, i, date }) => {
              const tearAt = (i + 1) * T.beat;
              const fall = i < 3 ? prog(frame, tearAt - 4, 26, ease.in) : prog(frame, HIT - 22, 16, ease.in);
              if (fall >= 1) return null;
              return <Page key={i} p={p} day={d} date={date} fall={fall} seed={i + 3} enter={prog(frame, i * T.beat - 6, 14)} />;
            })}

        {/* ── Bar 2: the overprint ── */}
        {frame >= HIT - 10 && (
          <>
            <div style={{ position: 'absolute', left: bx(-1), top: 290, width: blockW, height: blockH, borderRadius: 40, background: p.inkA, mixBlendMode: blend, rotate: '-3deg' }} />
            <div style={{ position: 'absolute', left: bx(1), top: 318, width: blockW, height: blockH, borderRadius: 40, background: p.inkB, mixBlendMode: blend, rotate: '2deg' }} />
          </>
        )}

        {/* shockwave ring from the overlap, starting outside the title */}
        {frame >= HIT && (
          <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
            <circle cx={540} cy={480} r={300 + prog(frame, HIT, 50) * 500} fill="none" stroke={p.ink} strokeWidth={mix(8, 1, prog(frame, HIT, 50))} opacity={(1 - prog(frame, HIT, 50)) * 0.6} />
          </svg>
        )}

        {/* eyebrow */}
        <div
          style={{
            position: 'absolute',
            left: img ? 100 : 0,
            width: img ? undefined : W,
            top: 196,
            textAlign: 'center',
            fontFamily: FONTS.majormono,
            fontSize: 44,
            letterSpacing: '0.12em',
            color: p.ink,
            opacity: prog(frame, HIT + 6, 20) * (frame >= HIT ? 1 : 0),
            translate: `0 ${mix(16, 0, prog(frame, HIT + 6, 24))}px`,
          }}
        >
          {p.eyebrow}
        </div>

        {/* Title stamps in on the downbeat: paper letters, hard ink shadow */}
        {frame >= HIT && (
          <div style={{ position: 'absolute', left: 0, width: W, top: 480 - title * 0.6, textAlign: 'center', scale: String(mix(1.35, 1, prog(frame, HIT, 16, ease.out))), opacity: prog(frame, HIT, 6) }}>
            <SweepReveal frame={frame} start={HIT} dur={20} blur={10} scaleFrom={1}>
              <div style={{ ...displayFace(p.font), fontSize: title, lineHeight: 1.1, letterSpacing: '-0.04em', color: dark ? p.ink : '#FBF7EF', textShadow: `8px 8px 0 ${dark ? '#000000' : p.ink}`, whiteSpace: 'nowrap' }}>{p.product}</div>
            </SweepReveal>
          </div>
        )}

        {/* Version sticker, pops a beat later */}
        {p.version && (
          <div
            style={{
              position: 'absolute',
              left: Math.min(540 + p.product.length * title * 0.41 - 70, W - 230),
              top: 290,
              width: 140,
              height: 140,
              borderRadius: '50%',
              background: p.pop,
              border: `5px solid ${p.ink}`,
              boxShadow: `6px 6px 0 ${p.ink}`,
              display: 'grid',
              placeItems: 'center',
              ...displayFace(p.font),
              fontSize: 60,
              letterSpacing: '-0.04em',
              color: '#1F2A6B',
              scale: String(prog(frame, HIT + T.beat, 18, ease.backOut)),
              rotate: `${12 + Math.sin(frame / 20) * 4}deg`,
            }}
          >
            {p.version}
          </div>
        )}

        {/* Optional product shot: a tilted card above the blocks */}
        {img && (
          <div
            style={{
              position: 'absolute',
              left: 640,
              top: 70,
              width: 340,
              height: 234,
              rotate: `${mix(14, 5, prog(frame, FEAT + T.beat, 30))}deg`,
              translate: `${mix(500, 0, prog(frame, FEAT + T.beat, 30, ease.out))}px ${Math.sin(frame / 30) * 6}px`,
            }}
          >
            <div style={{ position: 'absolute', inset: 0, translate: '10px 10px', borderRadius: 18, background: p.ink }} />
            <Img src={p.productImage} style={{ position: 'absolute', inset: 0, width: 340, height: 234, objectFit: 'cover', borderRadius: 18, border: `4px solid ${p.ink}`, boxSizing: 'border-box', background: p.paper }} />
          </div>
        )}

        {/* tagline */}
        <WordsIn
          text={p.tagline}
          frame={frame}
          start={HIT + T.beats(1.5)}
          stagger={4}
          style={{ position: 'absolute', left: 90, width: W - 180, top: 720, justifyContent: 'center', fontSize: 48, fontWeight: 600, color: p.ink, textAlign: 'center' }}
        />

        {/* ── Bar 3: feature chips on the beats ── */}
        <div style={{ position: 'absolute', left: 0, width: W, top: 830, display: 'flex', justifyContent: 'center', gap: 16 }}>
          {[p.chip1, p.chip2, p.chip3].map((c, i) => {
            if (!c) return null;
            const k = prog(frame, FEAT + i * T.beat, 18, ease.backOut) * (1 - prog(frame, CTA - 8, 12, ease.in));
            return (
              <div
                key={i}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '12px 26px',
                  borderRadius: 999,
                  background: isDark(p.paper) ? p.ink : '#FBF7EF',
                  border: `4px solid ${p.ink}`,
                  boxShadow: `5px 5px 0 ${[p.inkA, p.inkB, p.pop][i]}`,
                  fontWeight: 700,
                  fontSize: 42,
                  color: isDark(p.paper) ? p.paper : p.ink,
                  whiteSpace: 'nowrap',
                  scale: String(k),
                  opacity: clamp(k * 2),
                }}
              >
                <span style={{ width: 16, height: 16, borderRadius: '50%', background: [p.inkA, p.inkB, p.pop][i] }} />
                {c}
              </div>
            );
          })}
        </div>

        {/* ── Bar 4: CTA lands where the chips were ── */}
        <div style={{ position: 'absolute', left: 0, width: W, top: 826, display: 'flex', justifyContent: 'center' }}>
          <div
            style={{
              padding: '24px 44px',
              borderRadius: 999,
              background: dark ? p.pop : p.ink,
              color: dark ? '#1F2A6B' : '#FBF7EF',
              fontSize: 46,
              fontWeight: 800,
              boxShadow: `8px 8px 0 ${p.inkA}`,
              whiteSpace: 'nowrap',
              scale: String(prog(frame, CTA, 22, ease.backOut)),
              opacity: clamp(prog(frame, CTA, 8)),
            }}
          >
            {p.cta}
          </div>
        </div>

        {/* riso confetti: dots burst from the overlap at the hit, then drift down with drag */}
        {frame >= HIT &&
          Array.from({ length: 28 }, (_, i) => {
            const t = (frame - HIT) / FPS;
            const a = rand(i * 3.3) * Math.PI * 2;
            const v = 500 + rand(i * 7.1) * 700;
            const drag = 2.6;
            const reach = (v / drag) * (1 - Math.exp(-drag * t));
            const x = 540 + Math.cos(a) * reach;
            const y = 480 + Math.sin(a) * reach * 0.8 + 70 * t * t;
            const c = [p.inkA, p.inkB, p.pop][i % 3];
            const s = 12 + rand(i * 1.7) * 18;
            return <div key={i} style={{ position: 'absolute', left: x - s / 2, top: y - s / 2, width: s, height: i % 2 ? s : s * 0.5, borderRadius: i % 2 ? '50%' : 3, background: c, rotate: `${t * 200 * (rand(i) - 0.5)}deg`, mixBlendMode: blend, opacity: 1 - clamp((t - 3) / 2) }} />;
          })}
      </AbsoluteFill>

      {/* Flash at the hit: a pop-coloured bloom */}
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 46%, ${hexA(p.pop, flash * 0.85)} 0%, ${hexA(p.pop, flash * 0.3)} 35%, transparent 70%)`, mixBlendMode: dark ? 'screen' : 'multiply' }} />

      {/* Exit: an ink-A wipe sweeps across */}
      <div style={{ position: 'absolute', top: 0, bottom: 0, left: 0, width: W * 1.2, background: p.inkA, translate: `${mix(-W * 1.25, -W * 0.1, prog(frame, EXIT - 4, 30, ease.inOut))}px 0` }} />
      {/* End card on the wipe: the mark, overprinted */}
      <div style={{ position: 'absolute', left: 0, width: W, top: 470, textAlign: 'center', opacity: prog(frame, EXIT + 10, 12), scale: String(mix(1.1, 1, prog(frame, EXIT + 10, 18))) }}>
        <div style={{ ...displayFace(p.font), fontSize: 110, letterSpacing: '-0.04em', color: '#1F2A6B', textShadow: `6px 6px 0 ${p.inkB}`, whiteSpace: 'nowrap' }}>{p.product}</div>
      </div>

      <FilmOverlay grain={0.06} vignette={dark ? 0.45 : 0.1} frame={frame} />
    </AbsoluteFill>
  );
}
