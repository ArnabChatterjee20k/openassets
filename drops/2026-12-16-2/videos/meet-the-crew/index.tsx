import type { CSSProperties, ReactNode } from 'react';
import { AbsoluteFill, Img, useCurrentFrame } from 'remotion';
import { z } from 'zod';
import { color, font, image, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, FilmOverlay, clamp, displayFace, ease, keys, mix, prog, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Meet the Crew',
  category: 'promo',
  description:
    'Vertical promo reel for an AI-teammates launch: brutalist slabs slam in on the beat, three staff badges drop with hard shadows, pricing cards pop beside a live task feed (or your screenshot), and the hire CTA lands with the launch date.',
  tags: ['promo', 'reel', 'story', 'ai agents', 'open source', 'neo-brutalist', 'pricing'],
};

// 60 fps on a 120 BPM grid: 1 beat = 30 frames, 1 bar = 120. 5 bars = 10 s.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1080, height: 1920, fps: FPS, durationInFrames: T.bars(5) };

export const schema = z.object({
  eyebrow: text().default('Ensemble 1.0 · Open source'),
  headline1: text('Headline line 1').default('Hire a'),
  headline2: text('Headline line 2 (last word in accent)').default('whole team.'),
  subhead: text().default('Open-source AI teammates for support, sales and books.'),
  name1: text('Teammate 1').default('Iris'),
  role1: text('Teammate 1 role').default('Support'),
  stat1: num('Teammate 1 tasks this week', 1240),
  name2: text('Teammate 2').default('Otto'),
  role2: text('Teammate 2 role').default('Sales'),
  stat2: num('Teammate 2 tasks this week', 86),
  name3: text('Teammate 3').default('Vera'),
  role3: text('Teammate 3 role').default('Books'),
  stat3: num('Teammate 3 tasks this week', 312),
  statLabel: text('Stat label').default('this week'),
  priceTitle: text('Pricing headline').default('Free to self-host.'),
  price1: text('Price 1').default('$0'),
  price1Label: text('Price 1 label').default('Self-host · MIT'),
  price2: text('Price 2').default('$19'),
  price2Label: text('Price 2 label').default('per teammate / mo'),
  feed1: text('Feed row 1').default('Iris refunded order #4821'),
  feed2: text('Feed row 2').default('Otto booked a demo, Fri 10:30'),
  feed3: text('Feed row 3').default('Vera closed November books'),
  feedFooter: text('Feed footer').default('3 teammates on shift'),
  browserTitle: text('Browser bar').default('Today · Shift board'),
  screenshot: image('Product screenshot (optional, replaces the feed)').default(''),
  ctaTitle: text('End headline').default('Your team starts Monday.'),
  cta: text('Button').default('Hire at ensemble.works'),
  date: text('Date chip').default('Launching Jan 13, 2027'),
  display: font('Display font').default('bodoni'),
  background: color().default('#FFFDF2'),
  slab: color('Slab').default('#FFE45C'),
  ink: color('Ink & outlines').default('#000000'),
  accent: color().default('#FF5C8A'),
  accent2: color('Accent 2').default('#5C8AFF'),
  pop: color('Status / pop').default('#00D1A0'),
});

function num(label: string, d: number) {
  return text(label).default(d.toLocaleString('en-US'));
}

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  riso: { background: '#F4EFE6', slab: '#FFE800', ink: '#1F2A6B', accent: '#FF48B0', accent2: '#0078BF', pop: '#00A95C' },
  bauhaus: { background: '#F2EBDD', slab: '#F2B90F', ink: '#111111', accent: '#D9381E', accent2: '#1D4E9E', pop: '#2E8B57', display: 'dmserif' },
  memphis: {
    background: '#FFF6E9',
    slab: '#FFC93C',
    ink: '#1A1A2E',
    accent: '#FF6F91',
    accent2: '#00B3A4',
    pop: '#B9A8FF',
    headline1: 'Your clinic,',
    headline2: 'fully staffed.',
    subhead: 'AI teammates for your front desk, bookings and billing.',
    name1: 'Iris',
    role1: 'Front desk',
    stat1: '412',
    name2: 'Juno',
    role2: 'Bookings',
    stat2: '138',
    name3: 'Vera',
    role3: 'Billing',
    stat3: '96',
    feed1: 'Iris moved 3 cleanings to Thu',
    feed2: 'Juno filled the 4 pm gap',
    feed3: 'Vera sent 22 invoices',
  },
  'cloud-plan': { price1: '$19', price1Label: 'Starter · 1 teammate', price2: '$79', price2Label: 'Crew · 5 teammates', priceTitle: 'Hire by the month.' },
};

type P = z.infer<typeof schema>;

const W = 1080;
const H = 1920;
const M = 80; // side margin

// Timeline (frames)
const SLAB = 0; // slab slams on the downbeat
const HL = [T.beats(1), T.beats(1) + 6, T.beats(2), T.beats(3)]; // headline words on beats
const BADGE = [T.bars(1), T.bars(1) + T.beat, T.bars(1) + T.beats(2)];
const WIPE1 = T.bars(2); // to pricing
const PRICE = [WIPE1 + T.beat, WIPE1 + T.beats(2)];
const FEED = WIPE1 + T.beats(3);
const WIPE2 = T.bars(4); // to CTA
const END = video.durationInFrames;

/** Hard brutalist box: thick outline + offset solid shadow. */
const brut = (p: P, fill: string, shadow = 14, bw = 6): CSSProperties => ({
  background: fill,
  border: `${bw}px solid ${p.ink}`,
  boxShadow: `${shadow}px ${shadow}px 0 ${p.ink}`,
  borderRadius: 22,
});

/** Slam in from above with a shadow that snaps out on landing. */
function slam(frame: number, at: number, from = -260, rot = 0) {
  const t = prog(frame, at, 16, ease.out);
  const land = prog(frame, at + 10, 14, ease.backOut);
  return { y: mix(from, 0, t), rot: mix(rot * 3, rot, t), op: clamp(t * 3), shadow: land, visible: frame >= at - 1 };
}

function Label({ p, children, style }: { p: P; children: ReactNode; style?: CSSProperties }) {
  return (
    <div style={{ fontFamily: FONTS.italiana, fontSize: 46, letterSpacing: '0.26em', textTransform: 'uppercase', color: p.ink, whiteSpace: 'nowrap', ...style }}>
      {children}
    </div>
  );
}

function Badge({ p, i, frame, name, role, stat, fill }: { p: P; i: number; frame: number; name: string; role: string; stat: string; fill: string }) {
  const at = BADGE[i];
  const rot = [-3, 2.5, -1.5][i];
  const s = slam(frame, at, -420, rot);
  if (!s.visible) return null;
  // task counter ticks up after landing
  const target = parseInt(stat.replace(/[^0-9]/g, ''), 10);
  const count = Number.isFinite(target) ? Math.round(target * prog(frame, at + 8, 50, ease.outSoft)).toLocaleString('en-US') : stat;
  const pulse = 0.5 + 0.5 * Math.sin((frame - at) / 7);
  const float = Math.sin((frame + i * 40) / 34) * 5;
  const top = 900 + i * 290;
  return (
    <div
      style={{
        position: 'absolute',
        left: M,
        top,
        width: W - M * 2,
        height: 236,
        ...brut(p, fill, 16 * s.shadow),
        translate: `${-16 * s.shadow + 16}px ${s.y + float - 16 * s.shadow + 16}px`,
        rotate: `${s.rot}deg`,
        opacity: s.op,
        display: 'flex',
        alignItems: 'center',
        gap: 34,
        padding: '0 44px 0 34px',
        boxSizing: 'border-box',
      }}
    >
      {/* lanyard slot */}
      <div style={{ width: 20, height: 92, borderRadius: 10, background: p.background, border: `5px solid ${p.ink}` }} />
      {/* avatar: initial in the display face */}
      <div
        style={{
          width: 140,
          height: 140,
          flex: 'none',
          borderRadius: '50%',
          background: p.background,
          border: `5px solid ${p.ink}`,
          display: 'grid',
          placeItems: 'center',
          ...displayFace(p.display),
          fontSize: 96,
          lineHeight: 1,
          color: p.ink,
          paddingBottom: 8,
          boxSizing: 'border-box',
        }}
      >
        {name.slice(0, 1)}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ ...displayFace(p.display), fontSize: 96, lineHeight: 0.95, letterSpacing: '-0.03em', color: p.ink, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{name}</div>
        <div style={{ fontFamily: FONTS.familjen, fontWeight: 500, fontSize: 44, color: p.ink, marginTop: 10, whiteSpace: 'nowrap' }}>
          {role} · <b style={{ fontWeight: 700 }}>{count}</b> {p.statLabel}
        </div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 18, alignSelf: 'stretch', justifyContent: 'center' }}>
        <div style={{ fontFamily: FONTS.italiana, fontSize: 46, letterSpacing: '0.1em', color: p.ink }}>Nº 0{i + 1}</div>
        <div
          style={{
            width: 38,
            height: 38,
            borderRadius: '50%',
            background: p.pop,
            border: `5px solid ${p.ink}`,
            boxShadow: `0 0 0 ${pulse * 10}px ${p.pop}55`,
          }}
        />
      </div>
    </div>
  );
}

function Sparkle({ x, y, s, c, ink, rot }: { x: number; y: number; s: number; c: string; ink: string; rot: number }) {
  return (
    <svg width={s} height={s} viewBox="-50 -50 100 100" style={{ position: 'absolute', left: x - s / 2, top: y - s / 2, rotate: `${rot}deg`, overflow: 'visible' }}>
      <path d="M0,-48 C6,-12 12,-6 48,0 C12,6 6,12 0,48 C-6,12 -12,6 -48,0 C-12,-6 -6,-12 0,-48Z" fill={c} stroke={ink} strokeWidth={6} strokeLinejoin="round" />
    </svg>
  );
}

/** Scene A: headline on the lemon slab, then three staff badges. */
function SceneA({ p, frame }: { p: P; frame: number }) {
  const s = slam(frame, SLAB, -900, -2);
  const shake = frame > 12 && frame < 26 ? Math.sin(frame * 2.2) * (26 - frame) * 0.8 : 0;
  const words1 = p.headline1.split(' ');
  const words2 = p.headline2.split(' ');
  const last = words2.length - 1;
  const size = Math.min(176, 850 / (Math.max(p.headline1.length, p.headline2.length) * 0.52));
  const word = (w: string, at: number, k: string, hot = false) => {
    const t = prog(frame, at, 18, hot ? ease.backOut : ease.out);
    return (
      <span
        key={k}
        style={{
          display: 'inline-block',
          marginRight: '0.22em',
          opacity: clamp(t * 2),
          translate: `0 ${mix(60, 0, t)}px`,
          scale: hot ? String(mix(1.5, 1, t)) : undefined,
          filter: t < 1 ? `blur(${(1 - t) * 10}px)` : undefined,
          color: hot ? p.accent : p.ink,
          WebkitTextStroke: hot ? `4px ${p.ink}` : undefined,
          paintOrder: 'stroke fill',
        }}
      >
        {w}
      </span>
    );
  };
  return (
    <>
      <div
        style={{
          position: 'absolute',
          left: M - 20,
          top: 150,
          width: W - (M - 20) * 2,
          height: 660,
          ...brut(p, p.slab, 18 * s.shadow + 4, 7),
          rotate: `${s.rot}deg`,
          translate: `${shake}px ${s.y}px`,
          padding: '56px 60px',
          boxSizing: 'border-box',
        }}
      >
        <Label p={p} style={{ opacity: prog(frame, 10, 20), fontSize: 44, letterSpacing: '0.14em' }}>
          {p.eyebrow}
        </Label>
        <div style={{ ...displayFace(p.display), fontSize: size, lineHeight: 0.98, letterSpacing: '-0.035em', marginTop: 40 }}>
          <div style={{ whiteSpace: 'nowrap' }}>{words1.map((w, i) => word(w, HL[Math.min(i, 1)] + i * 6, `a${i}`))}</div>
          <div style={{ whiteSpace: 'nowrap' }}>{words2.map((w, i) => word(w, i === last ? HL[3] : HL[2] + i * 6, `b${i}`, i === last))}</div>
        </div>
        <div
          style={{
            fontFamily: FONTS.familjen,
            fontWeight: 500,
            fontSize: 46,
            lineHeight: 1.2,
            color: p.ink,
            marginTop: 30,
            maxWidth: 820,
            opacity: prog(frame, HL[3] + 14, 20),
            translate: `0 ${mix(20, 0, prog(frame, HL[3] + 14, 24))}px`,
          }}
        >
          {p.subhead}
        </div>
      </div>
      {/* pink tab peeking from behind the slab */}
      <div
        style={{
          position: 'absolute',
          right: M - 10,
          top: 118,
          ...brut(p, p.accent, 8, 6),
          borderRadius: 999,
          padding: '12px 28px',
          fontFamily: FONTS.familjen,
          fontWeight: 700,
          fontSize: 44,
          color: p.ink,
          rotate: '4deg',
          scale: String(prog(frame, HL[3] + 8, 20, ease.backOut)),
        }}
      >
        MIT
      </div>
      <Sparkle x={W - 150} y={800} s={90} c={p.pop} ink={p.ink} rot={frame * 1.2} />
      {[p.name1, p.name2, p.name3].map((n, i) => (
        <Badge
          key={i}
          p={p}
          i={i}
          frame={frame}
          name={n}
          role={[p.role1, p.role2, p.role3][i]}
          stat={[p.stat1, p.stat2, p.stat3][i]}
          fill={[p.accent, p.accent2, p.pop][i]}
        />
      ))}
    </>
  );
}

/** Scene B: pricing cards and the live task feed (or a screenshot). */
function SceneB({ p, frame }: { p: P; frame: number }) {
  const local = frame - WIPE1;
  const title = prog(frame, WIPE1 + 10, 24, ease.out);
  const card = (i: number) => {
    const t = prog(frame, PRICE[i], 22, ease.backOut);
    const fill = i === 0 ? p.slab : p.accent;
    return (
      <div
        key={i}
        style={{
          flex: 1,
          height: 340,
          ...brut(p, fill, 16, 6),
          padding: '30px 36px',
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          scale: String(t),
          rotate: `${i === 0 ? -2 : 2}deg`,
          opacity: clamp(t * 3),
        }}
      >
        <Label p={p} style={{ fontSize: 44, letterSpacing: '0.2em' }}>
          {i === 0 ? 'Open source' : 'Cloud'}
        </Label>
        <div style={{ ...displayFace(p.display), fontSize: 150, lineHeight: 0.9, letterSpacing: '-0.04em', color: p.ink }}>{i === 0 ? p.price1 : p.price2}</div>
        <div style={{ fontFamily: FONTS.familjen, fontWeight: 500, fontSize: 44, color: p.ink, whiteSpace: 'nowrap' }}>{i === 0 ? p.price1Label : p.price2Label}</div>
      </div>
    );
  };
  const frameIn = prog(frame, FEED - 10, 26, ease.out);
  const rows = [p.feed1, p.feed2, p.feed3];
  const dots = [p.accent, p.accent2, p.pop];
  return (
    <>
      <div
        style={{
          position: 'absolute',
          left: M,
          right: M,
          top: 170,
          ...displayFace(p.display),
          fontSize: p.priceTitle.length > 18 ? 118 : 136,
          lineHeight: 0.98,
          letterSpacing: '-0.035em',
          color: p.ink,
          opacity: title,
          translate: `0 ${mix(50, 0, title)}px`,
          filter: title < 1 ? `blur(${(1 - title) * 10}px)` : undefined,
        }}
      >
        {p.priceTitle.replace(/-/g, '\u2011')}
      </div>
      <div style={{ position: 'absolute', left: M, right: M, top: 520, display: 'flex', gap: 40 }}>{[0, 1].map(card)}</div>
      {/* Brutalist browser window */}
      <div
        style={{
          position: 'absolute',
          left: M,
          right: M,
          top: 960,
          height: 780,
          ...brut(p, p.background, 18, 6),
          overflow: 'hidden',
          translate: `0 ${mix(400, 0, frameIn)}px`,
          opacity: clamp(frameIn * 2),
        }}
      >
        <div style={{ height: 84, borderBottom: `6px solid ${p.ink}`, background: p.accent2, display: 'flex', alignItems: 'center', gap: 16, padding: '0 28px' }}>
          {[p.accent, p.slab, p.pop].map((c, i) => (
            <div key={i} style={{ width: 28, height: 28, borderRadius: '50%', background: c, border: `4px solid ${p.ink}` }} />
          ))}
          <div style={{ marginLeft: 18, flex: 1, height: 44, borderRadius: 999, background: p.background, border: `4px solid ${p.ink}`, fontFamily: FONTS.familjen, fontSize: 32, display: 'flex', alignItems: 'center', paddingLeft: 22, color: p.ink }}>
            {p.browserTitle}
          </div>
        </div>
        {p.screenshot ? (
          <Img src={p.screenshot} style={{ width: '100%', height: 690, objectFit: 'cover', objectPosition: 'top', scale: String(mix(1.06, 1, prog(frame, FEED, 120, ease.outSoft))) }} />
        ) : (
          <div style={{ padding: '40px 40px', display: 'flex', flexDirection: 'column', gap: 30 }}>
            {rows.map((r, i) => {
              const at = FEED + 10 + i * T.beat;
              const t = prog(frame, at, 20, ease.out);
              const done = prog(frame, at + 16, 14, ease.backOut);
              return (
                <div
                  key={i}
                  style={{
                    height: 170,
                    ...brut(p, i === 1 ? p.slab : p.background, 10, 5),
                    borderRadius: 18,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 26,
                    padding: '0 30px',
                    opacity: clamp(t * 2),
                    translate: `${mix(-80, 0, t)}px 0`,
                  }}
                >
                  <div style={{ width: 64, height: 64, flex: 'none', borderRadius: '50%', background: dots[i], border: `5px solid ${p.ink}`, display: 'grid', placeItems: 'center' }}>
                    <svg width={34} height={34} viewBox="0 0 24 24" style={{ scale: String(done) }}>
                      <path d="M4 12.5l5 5L20 6.5" fill="none" stroke={p.ink} strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                  <div style={{ fontFamily: FONTS.familjen, fontWeight: 500, fontSize: 44, color: p.ink, lineHeight: 1.12 }}>{r}</div>
                </div>
              );
            })}
            {/* blinking cursor row: the crew keeps working */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, paddingLeft: 8, opacity: prog(frame, FEED + T.beats(3), 20) }}>
              <div style={{ width: 22, height: 22, borderRadius: '50%', background: p.pop, border: `4px solid ${p.ink}`, opacity: 0.5 + 0.5 * Math.sin(local / 6) }} />
              <div style={{ fontFamily: FONTS.familjen, fontSize: 36, color: p.ink }}>{p.feedFooter}</div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

/** Scene C: end card with CTA and launch date. */
function SceneC({ p, frame }: { p: P; frame: number }) {
  const s = slam(frame, WIPE2 + 6, -700, 2);
  const btn = prog(frame, WIPE2 + T.beat, 22, ease.backOut);
  const chip = prog(frame, WIPE2 + T.beats(2), 22, ease.backOut);
  const press = keys(frame, [WIPE2 + T.beats(3), WIPE2 + T.beats(3) + 5, WIPE2 + T.beats(3) + 14], [0, 1, 0], [ease.out, ease.outSoft]);
  const words = p.ctaTitle.split(' ');
  return (
    <>
      <div
        style={{
          position: 'absolute',
          left: M - 20,
          right: M - 20,
          top: 260,
          height: 760,
          ...brut(p, p.accent, 18 * s.shadow + 4, 7),
          rotate: `${s.rot}deg`,
          translate: `0 ${s.y}px`,
          padding: '60px 60px',
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <Label p={p} style={{ fontSize: 44, letterSpacing: '0.14em' }}>
          {p.eyebrow}
        </Label>
        <div style={{ ...displayFace(p.display), fontSize: p.ctaTitle.length > 24 ? 132 : 150, lineHeight: 0.96, letterSpacing: '-0.035em', color: p.ink }}>
          {words.map((w, i) => {
            const t = prog(frame, WIPE2 + 12 + i * 5, 20, ease.out);
            return (
              <span key={i} style={{ display: 'inline-block', marginRight: '0.22em', opacity: clamp(t * 2), translate: `0 ${mix(40, 0, t)}px` }}>
                {w}
              </span>
            );
          })}
        </div>
      </div>
      <div style={{ position: 'absolute', left: M, right: M, top: 1130, display: 'flex', justifyContent: 'center' }}>
        <div
          style={{
            ...brut(p, p.ink, 14 - press * 10, 6),
            borderRadius: 999,
            padding: '34px 56px',
            fontFamily: FONTS.familjen,
            fontWeight: 700,
            fontSize: 54,
            color: p.slab,
            whiteSpace: 'nowrap',
            boxShadow: `${14 - press * 10}px ${14 - press * 10}px 0 ${p.accent2}`,
            translate: `${press * 10}px ${press * 10}px`,
            scale: String(btn),
          }}
        >
          {p.cta} →
        </div>
      </div>
      <div style={{ position: 'absolute', left: M, right: M, top: 1330, display: 'flex', justifyContent: 'center' }}>
        <div
          style={{
            ...brut(p, p.slab, 10, 5),
            borderRadius: 999,
            padding: '18px 36px',
            display: 'flex',
            alignItems: 'center',
            gap: 18,
            fontFamily: FONTS.familjen,
            fontWeight: 500,
            fontSize: 44,
            color: p.ink,
            rotate: '-3deg',
            scale: String(chip),
          }}
        >
          <span style={{ width: 26, height: 26, borderRadius: '50%', background: p.pop, border: `4px solid ${p.ink}`, opacity: 0.55 + 0.45 * Math.sin(frame / 6) }} />
          {p.date}
        </div>
      </div>
      {/* the crew, ready: overlapping avatar stack */}
      <div style={{ position: 'absolute', left: M, right: M, top: 1530, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22 }}>
        <div style={{ display: 'flex' }}>
          {[p.name1, p.name2, p.name3].map((n, i) => {
            const t = prog(frame, WIPE2 + T.beats(2) + 8 + i * 5, 20, ease.backOut);
            return (
              <div
                key={i}
                style={{
                  width: 150,
                  height: 150,
                  marginLeft: i ? -30 : 0,
                  borderRadius: '50%',
                  background: [p.accent2, p.pop, p.slab][i],
                  border: `6px solid ${p.ink}`,
                  boxShadow: `8px 8px 0 ${p.ink}`,
                  display: 'grid',
                  placeItems: 'center',
                  ...displayFace(p.display),
                  fontSize: 96,
                  color: p.ink,
                  paddingBottom: 8,
                  boxSizing: 'border-box',
                  scale: String(t),
                  translate: `0 ${Math.sin((frame + i * 20) / 18) * 6}px`,
                }}
              >
                {n.slice(0, 1)}
              </div>
            );
          })}
        </div>
        <div style={{ fontFamily: FONTS.familjen, fontWeight: 500, fontSize: 44, color: p.ink, opacity: prog(frame, WIPE2 + T.beats(3), 20) }}>
          {p.name1}, {p.name2} & {p.name3} are on shift.
        </div>
      </div>
      <Sparkle x={M + 40} y={1150} s={110} c={p.slab} ink={p.ink} rot={-frame * 1.4} />
      <Sparkle x={W - 110} y={230} s={120} c={p.pop} ink={p.ink} rot={frame * 1.1} />
    </>
  );
}

/** A full-height block that sweeps up across the frame to change scenes. */
function Wipe({ p, frame, at, fill }: { p: P; frame: number; at: number; fill: string }) {
  const u = keys(frame, [at - 16, at, at + 16], [H + 40, 0, -H - 40], [ease.in, ease.out]);
  if (frame < at - 16 || frame > at + 16) return null;
  return <div style={{ position: 'absolute', left: -20, right: -20, top: u, height: H + 40, background: fill, borderTop: `10px solid ${p.ink}`, borderBottom: `10px solid ${p.ink}` }} />;
}

export default function MeetTheCrew(p: P) {
  const frame = useCurrentFrame();
  const push = mix(1, 1.04, prog(frame % T.bars(2), 0, T.bars(2), ease.inOutSoft));
  const exit = prog(frame, END - 20, 20, ease.in);
  return (
    <AbsoluteFill style={{ backgroundColor: p.background, overflow: 'hidden' }}>
      <Backdrop
        base={p.background}
        frame={frame}
        lift="rgba(255,255,255,0)"
        grid={{ opacity: 0.18, size: 44, y: -frame * 0.25, color: hexRgb(p.ink), fade: 1.2 }}
        glows={[]}
        vignette={0}
        grain={0}
      />
      <AbsoluteFill style={{ scale: String(push * mix(1, 0.94, exit)), opacity: 1 - exit }}>
        {frame < WIPE1 && <SceneA p={p} frame={frame} />}
        {frame >= WIPE1 && frame < WIPE2 && <SceneB p={p} frame={frame} />}
        {frame >= WIPE2 && <SceneC p={p} frame={frame} />}
      </AbsoluteFill>
      <Wipe p={p} frame={frame} at={WIPE1} fill={p.accent2} />
      <Wipe p={p} frame={frame} at={WIPE2} fill={p.slab} />
      <FilmOverlay grain={0.05} vignette={0.12} frame={frame} />
    </AbsoluteFill>
  );
}

function hexRgb(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`;
}
