import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, font, image, num, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { FilmOverlay, WordsIn, clamp, displayFace, ease, hexA, keys, mix, prog, rand, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'New Year Promo',
  category: 'promo',
  description: 'Subscription promo for Fjell Pro: “New year, new streak.” The app’s streak ring closes on the downbeat with an ember flash, then the discount, price, features, CTA and promo code land on the beat.',
  tags: ['promo', 'subscription', 'fitness', 'app', 'new year', 'discount'],
};

const FPS = 60;
const T = tempo(FPS, 120); // beat = 30 f, bar = 120 f
export const video: VideoConfig = { width: 1920, height: 1080, fps: FPS, durationInFrames: T.bars(4.5) };

export const schema = z.object({
  eyebrow: text().default('Fjell Pro · New Year offer'),
  headline: text().default('New year, new streak.'),
  discount: text('Discount').default('−40%'),
  price: text().default('€35.99 / year'),
  oldPrice: text('Old price (empty to hide)').default('€59.99'),
  features: text().default('Heart zones · Interval timer · Streak rewards'),
  cta: text('Call to action').default('Start your free week'),
  code: text('Promo code (empty to hide)').default('FROST27'),
  note: text('Handwritten note').default('ends 15 January!'),
  streak: num(1, 365, 1, 'Streak shown in the app').default(30),
  watermark: text('Big background word').default('2027'),
  screenshot: image('App screenshot (optional)').default(''),
  font: font('Display font').default('youngserif'),
  background: color().default('#E9EEF1'),
  surface: color().default('#D3DDE3'),
  ink: color('Text').default('#17242E'),
  accent: color().default('#2F6F8F'),
  accent2: color('Ice').default('#A7C4D4'),
  pop: color('Ember').default('#E4572E'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'polar-night': { background: '#0F1D26', surface: '#1B2E3A', ink: '#E9EEF1', accent: '#7FB7D3', accent2: '#2F5468', pop: '#E4572E' },
  'spring-reset': {
    background: '#EEF1E6', surface: '#DCE3CC', ink: '#1E2A1A', accent: '#6A8D3A', accent2: '#C9D5AE', pop: '#E85D3F',
    eyebrow: 'Fjell Pro · Spring offer', headline: 'Fresh legs for spring.', discount: '−30%', price: '€41.99 / year', code: 'BLOOM27', note: 'until 31 March', watermark: 'MAR',
  },
  terracotta: { background: '#F1E4D3', surface: '#E5CDB2', ink: '#3B1F14', accent: '#C8553D', accent2: '#E8C3A6', pop: '#4F6D58', font: 'fraunces' },
  'no-code': { code: '', oldPrice: '', discount: '1 week free', price: 'then €4.99 / month' },
};

type P = z.infer<typeof schema>;

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 120;
};

// Beat map
const B = {
  words: T.beats(0.5),
  phone: T.bars(1), // phone rises on bar 2
  ringStart: T.bars(1) + T.beats(1),
  close: T.bars(2), // ring closes on the downbeat of bar 3 → flash
  price: T.bars(2) + T.beats(1),
  features: T.bars(2) + T.beats(2.5),
  cta: T.bars(3),
  code: T.bars(3) + T.beats(1),
  note: T.bars(3) + T.beats(2),
};

function Snow({ frame, W, H, color: c, dark }: { frame: number; W: number; H: number; color: string; dark: boolean }) {
  return (
    <>
      {Array.from({ length: 80 }, (_, i) => {
        const depth = 0.35 + rand(i * 3.3) * 0.65;
        const s = 2 + depth * 7;
        const y = ((rand(i * 7.1) * (H + 40) + frame * (0.5 + depth * 1.3)) % (H + 40)) - 20;
        const x = rand(i * 1.7) * W + Math.sin(frame / (40 + rand(i) * 40) + i) * 18 * depth;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x,
              top: y,
              width: s,
              height: s,
              borderRadius: '50%',
              background: c,
              opacity: (dark ? 0.55 : 0.95) * depth,
              boxShadow: dark ? undefined : `0 0 0 1px ${hexA('#17242E', 0.05)}`,
              filter: depth > 0.85 ? 'blur(1.5px)' : undefined,
            }}
          />
        );
      })}
    </>
  );
}

function Ridges({ W, H, p, frame }: { W: number; H: number; p: P; frame: number }) {
  const layer = (seed: number, base: number, amp: number, n: number) => {
    const pts: string[] = [`0,${H}`];
    for (let i = 0; i <= n; i++) {
      const x = (i / n) * W;
      const y = H - base - (i % 2 ? amp * (0.55 + rand(seed + i) * 0.45) : amp * 0.12 * rand(seed + i * 3));
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    pts.push(`${W},${H}`);
    return pts.join(' ');
  };
  const rise = (d: number) => mix(260, 0, prog(frame, d, 70, ease.out));
  return (
    <svg style={{ position: 'absolute', inset: 0 }} width={W} height={H}>
      <g transform={`translate(${-frame * 0.08} ${rise(0)})`}>
        <polygon points={layer(5, 150, 230, 11)} fill={p.accent2} opacity={0.5} />
      </g>
      <g transform={`translate(${-frame * 0.18} ${rise(8)})`}>
        <polygon points={layer(13, 70, 180, 15)} fill={p.surface} />
      </g>
      <g transform={`translate(${-frame * 0.3} ${rise(16)})`}>
        <polygon points={layer(29, 0, 120, 9)} fill={p.accent} opacity={0.2} />
      </g>
    </svg>
  );
}

/** The built-in Fjell "Today" screen: a streak ring that closes on the downbeat. */
function AppScreen({ p, frame, w, h }: { p: P; frame: number; w: number; h: number }) {
  const fill = prog(frame, B.ringStart, B.close - B.ringStart, ease.inOut);
  const r = w * 0.32;
  const cx = w / 2;
  const cy = h * 0.36;
  const C = 2 * Math.PI * r;
  const closed = frame >= B.close;
  const pop = keys(frame, [B.close, B.close + 8, B.close + 30], [1, 1.18, 1], [ease.out, ease.inOutSoft]);
  const head = fill * Math.PI * 2;
  const rows = [
    ['Heart rate', '142 bpm'],
    ['Active', '24 min'],
    ['Burned', '318 kcal'],
  ];
  const paper = isDark(p.background) ? '#16262F' : '#F7FAFB';
  return (
    <div style={{ position: 'absolute', inset: 0, background: paper, color: p.ink }}>
      <div style={{ position: 'absolute', left: 36, top: 70, fontFamily: FONTS.familjen, fontWeight: 700, fontSize: 36 }}>Today</div>
      <div style={{ position: 'absolute', right: 36, top: 76, fontFamily: FONTS.familjen, fontSize: 26, opacity: 0.6 }}>Fri 1 Jan</div>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={w} height={h}>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={hexA(p.accent2, 0.5)} strokeWidth={34} />
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke={p.accent}
          strokeWidth={34}
          strokeLinecap="round"
          opacity={fill > 0.005 ? 1 : 0}
          strokeDasharray={`${C * fill} ${C}`}
          transform={`rotate(-90 ${cx} ${cy})`}
        />
        {fill > 0.01 && <circle cx={cx + Math.sin(head) * r} cy={cy - Math.cos(head) * r} r={13} fill={p.pop} stroke={paper} strokeWidth={5} />}
      </svg>
      <div style={{ position: 'absolute', left: 0, width: w, top: cy - 84, textAlign: 'center' }}>
        <div style={{ ...displayFace(p.font), fontSize: 120, lineHeight: 1, letterSpacing: '-0.04em', color: closed ? p.pop : p.accent, scale: String(pop) }}>{closed ? p.streak + 1 : p.streak}</div>
        <div style={{ fontFamily: FONTS.familjen, fontWeight: 700, fontSize: 24, letterSpacing: '0.24em', textTransform: 'uppercase', opacity: 0.7, marginTop: 6 }}>day streak</div>
      </div>
      {rows.map(([k, v], i) => {
        const t = prog(frame, B.phone + 30 + i * 6, 26);
        return (
          <div
            key={k}
            style={{
              position: 'absolute',
              left: 32,
              right: 32,
              top: h * 0.64 + i * 92,
              height: 76,
              borderRadius: 22,
              background: hexA(p.surface, 0.7),
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '0 26px',
              fontFamily: FONTS.familjen,
              fontSize: 28,
              opacity: t,
              translate: `0 ${(1 - t) * 24}px`,
            }}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <span style={{ width: 14, height: 14, borderRadius: '50%', background: i === 0 ? p.pop : p.accent }} />
              {k}
            </span>
            <span style={{ fontWeight: 700 }}>{v}</span>
          </div>
        );
      })}
    </div>
  );
}

export default function NewYearPromo(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const end = video.durationInFrames;
  const dark = isDark(p.background);
  const outro = prog(frame, end - 36, 36, ease.inOut);
  const push = mix(1, 1.04, prog(frame, 0, end, ease.inOutSoft));

  // Phone geometry
  const PW = 470;
  const PH = 930;
  const PX = 1210;
  const PY = 75;
  const rise = prog(frame, B.phone, 54, ease.out);
  const phoneY = mix(1150, 0, rise) + Math.sin(frame / 50) * 6 * rise;
  const phoneRot = mix(-10, -3, rise);
  const ringCx = PX + PW / 2;
  const ringCy = PY + PH * 0.36;

  const flash = keys(frame, [B.close - 2, B.close + 3, B.close + 34], [0, 1, 0], [ease.out, ease.outSoft]);
  const shock = prog(frame, B.close, 54, ease.out);
  const shake = frame >= B.close && frame < B.close + 14 ? Math.sin(frame * 2.3) * (1 - (frame - B.close) / 14) * 6 : 0;
  const plusOne = prog(frame, B.close + 4, 30, ease.backOut);
  const plusOut = prog(frame, B.close + 70, 24, ease.in);

  const priceT = prog(frame, B.price, 26, ease.backOut);
  const ctaT = prog(frame, B.cta, 26, ease.backOut);
  const codeT = prog(frame, B.code, 24, ease.backOut);
  const noteT = prog(frame, B.note, 34, ease.inOutSoft);
  const glow = 0.5 + 0.5 * Math.sin(frame / 40);

  return (
    <AbsoluteFill style={{ background: p.background, color: p.ink, overflow: 'hidden' }}>
      {/* sky lift + cold glow */}
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${dark ? hexA('#FFFFFF', 0.03) : hexA('#FFFFFF', 0.7)} 0%, transparent 60%)` }} />
      <div style={{ position: 'absolute', left: ringCx - 700, top: ringCy - 700, width: 1400, height: 1400, borderRadius: '50%', background: `radial-gradient(circle, ${hexA(p.accent2, 0.35 + glow * 0.15)} 0%, transparent 62%)` }} />

      <AbsoluteFill style={{ scale: String(push), translate: `${shake}px ${shake * 0.6}px`, opacity: 1 - outro }}>
        {/* huge outline watermark drifting behind */}
        <div
          style={{
            position: 'absolute',
            left: 60 - frame * 0.12,
            top: 40,
            ...displayFace(p.font),
            fontSize: 620,
            lineHeight: 1,
            letterSpacing: '-0.04em',
            color: 'transparent',
            WebkitTextStroke: `3px ${hexA(p.accent, dark ? 0.3 : 0.26)}`,
            opacity: prog(frame, 0, 60),
            whiteSpace: 'nowrap',
          }}
        >
          {p.watermark}
        </div>

        <Ridges W={W} H={H} p={p} frame={frame} />
        <Snow frame={frame} W={W} H={H} color={dark ? '#E9EEF1' : '#FFFFFF'} dark={dark} />

        {/* Copy column */}
        <div
          style={{
            position: 'absolute',
            left: 150,
            top: 170,
            fontFamily: FONTS.familjen,
            fontWeight: 700,
            fontSize: 32,
            letterSpacing: '0.3em',
            textTransform: 'uppercase',
            color: p.accent,
            opacity: prog(frame, 6, 24),
            translate: `${mix(-30, 0, prog(frame, 6, 30))}px 0`,
          }}
        >
          {p.eyebrow}
        </div>
        <WordsIn
          text={p.headline}
          frame={frame}
          start={B.words}
          stagger={6}
          dur={28}
          rise={36}
          style={{ position: 'absolute', left: 150, top: 205, width: 780, ...displayFace(p.font), fontSize: 132, lineHeight: 1.0, letterSpacing: '-0.035em', color: p.ink }}
        />

        {/* price block */}
        <div style={{ position: 'absolute', left: 150, top: 500, display: 'flex', alignItems: 'center', gap: 40, opacity: clamp(priceT * 2), scale: String(mix(0.85, 1, priceT)), transformOrigin: 'left center' }}>
          <div style={{ ...displayFace(p.font), fontSize: p.discount.length > 5 ? 104 : 150, lineHeight: 1, letterSpacing: '-0.04em', color: p.pop }}>{p.discount}</div>
          <div style={{ fontFamily: FONTS.familjen }}>
            <div style={{ fontWeight: 700, fontSize: 56, lineHeight: 1.1 }}>{p.price}</div>
            {p.oldPrice && (
              <div style={{ position: 'relative', display: 'inline-block', fontSize: 44, opacity: 0.6 }}>
                {p.oldPrice}
                <div style={{ position: 'absolute', left: -4, right: -4, top: '52%', height: 4, background: p.pop, rotate: '-6deg', scale: `${prog(frame, B.price + 14, 18, ease.inOutSoft)} 1`, transformOrigin: 'left' }} />
              </div>
            )}
          </div>
        </div>
        <WordsIn text={p.features} frame={frame} start={B.features} stagger={4} style={{ position: 'absolute', left: 150, top: 690, width: 1000, fontFamily: FONTS.familjen, fontSize: 44, color: p.ink, opacity: 0.85 }} />

        {/* CTA + code */}
        <div style={{ position: 'absolute', left: 150, top: 775, display: 'flex', alignItems: 'center', gap: 28 }}>
          <div
            style={{
              fontFamily: FONTS.familjen,
              fontWeight: 700,
              fontSize: 44,
              padding: '22px 44px',
              borderRadius: 999,
              color: dark ? p.background : '#F7FAFB',
              background: dark ? p.accent : p.ink,
              boxShadow: `8px 8px 0 ${p.pop}`,
              whiteSpace: 'nowrap',
              scale: String(ctaT),
              opacity: clamp(ctaT * 3),
            }}
          >
            {p.cta} →
          </div>
          {p.code && (
            <div
              style={{
                fontFamily: FONTS.familjen,
                fontSize: 44,
                padding: '18px 32px',
                borderRadius: 22,
                border: `3px dashed ${p.accent}`,
                background: hexA(p.surface, 0.6),
                whiteSpace: 'nowrap',
                scale: String(codeT),
                opacity: clamp(codeT * 3),
              }}
            >
              code <b style={{ letterSpacing: '0.08em' }}>{p.code}</b>
            </div>
          )}
        </div>
        {p.note && (
          <div style={{ position: 'absolute', left: 170, top: 892, fontFamily: FONTS.caveat, fontWeight: 700, fontSize: 60, color: p.pop, rotate: '-3deg', whiteSpace: 'nowrap', opacity: noteT, clipPath: `inset(-20% ${100 - noteT * 100}% -20% -5%)` }}>
            {p.note}
          </div>
        )}

        {/* Phone */}
        <div style={{ position: 'absolute', left: PX, top: PY, width: PW, height: PH, translate: `0 ${phoneY}px`, rotate: `${phoneRot}deg` }}>
          <div style={{ position: 'absolute', inset: -30, borderRadius: 90, background: hexA(p.ink, dark ? 0.5 : 0.18), filter: 'blur(40px)', translate: '24px 40px' }} />
          <div style={{ position: 'absolute', inset: 0, borderRadius: 70, background: p.ink, boxShadow: `inset 0 0 0 3px ${hexA('#FFFFFF', 0.15)}` }} />
          <div style={{ position: 'absolute', inset: 16, borderRadius: 56, overflow: 'hidden' }}>
            {p.screenshot ? <Img src={p.screenshot} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <AppScreen p={p} frame={frame} w={PW - 32} h={PH - 32} />}
            <div style={{ position: 'absolute', left: '50%', top: 18, width: 130, height: 36, marginLeft: -65, borderRadius: 20, background: p.ink }} />
          </div>
        </div>

        {/* the moment: shockwave + "+1 day" */}
        <svg style={{ position: 'absolute', inset: 0 }} width={W} height={H}>
          <circle cx={ringCx} cy={ringCy} r={190 + shock * 520} fill="none" stroke={p.pop} strokeWidth={mix(10, 1, shock)} opacity={frame >= B.close ? (1 - shock) * 0.7 : 0} />
          <circle cx={ringCx} cy={ringCy} r={180 + prog(frame, B.close + 5, 60) * 360} fill="none" stroke={p.accent} strokeWidth={3} opacity={frame >= B.close + 5 ? (1 - prog(frame, B.close + 5, 60)) * 0.5 : 0} />
        </svg>
        <div
          style={{
            position: 'absolute',
            left: PX - 210,
            top: PY + 210 - plusOne * 50,
            padding: '14px 30px',
            borderRadius: 999,
            background: p.pop,
            color: '#FFF7F2',
            fontFamily: FONTS.caveat,
            fontWeight: 700,
            fontSize: 64,
            rotate: '-8deg',
            scale: String(plusOne * (1 - plusOut * 0.3)),
            opacity: clamp(plusOne * 3) * (1 - plusOut),
            boxShadow: `0 20px 40px ${hexA(p.pop, 0.35)}`,
          }}
        >
          +1 day!
        </div>
      </AbsoluteFill>

      {/* ember flash, screen-blended */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at ${ringCx}px ${ringCy}px, ${hexA('#FFFFFF', flash * 0.9)} 0%, ${hexA(p.pop, flash * 0.45)} 18%, transparent 45%)`,
          mixBlendMode: dark ? 'screen' : 'normal',
        }}
      />
      <FilmOverlay grain={dark ? 0.06 : 0.045} vignette={dark ? 0.45 : 0.12} frame={frame} />
    </AbsoluteFill>
  );
}
