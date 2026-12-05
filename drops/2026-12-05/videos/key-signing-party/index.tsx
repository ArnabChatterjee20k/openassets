import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, font, image, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, Dust, FilmOverlay, Glint, Streaks, clamp, displayFace, ease, hexA, keys, mix, prog, rand, tempo, typed } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Key Signing Party',
  category: 'event',
  description:
    'Rave-flyer event promo with a HUD feel: the date rolls in on the beats under a targeting reticle, the title slams in on the drop, then time, venue and lineup type in and the RSVP pops. Optional venue photo goes duotone in a bracketed frame.',
  tags: ['event', 'meetup', 'party', 'invite', 'hud', 'rave'],
};

// 60 fps on a 120 BPM grid: 1 beat = 30 frames, 1 bar = 120 frames. 4 bars = 8 s.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1920, height: 1080, fps: FPS, durationInFrames: T.bars(4) };

export const schema = z.object({
  eyebrow: text().default('Deadbolt presents'),
  title1: text('Title line 1').default('Key Signing'),
  title2: text('Title line 2 (accent)').default('Party 01'),
  day: text('Day').default('Fri'),
  date: text('Date').default('18 Dec'),
  year: text('Year').default('2026'),
  time: text('Time').default('19:00 – 02:00'),
  venue: text('Venue').default('Halle 4 · Kreuzberg, Berlin'),
  lineup: text('Lineup').default('Agent grants live demo · DJ 0xResident'),
  cta: text('Call to action').default('RSVP · deadbolt.dev/party'),
  ticker: text('Ticker').default('bring your public key · fingerprints checked at the door · free entry · 18+'),
  venueImage: image('Venue / host photo (optional)').default(''),
  font: font('Display font').default('chakra'),
  background: color().default('#0B0B0B'),
  surface: color().default('#1A1A1A'),
  textColor: color('Text').default('#F0FFE0'),
  accent: color().default('#C6FF00'),
  accent2: color('Second colour').default('#FF00E5'),
  pop: color('HUD cyan').default('#00F0FF'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  ultraviolet: { background: '#12001F', surface: '#24003D', textColor: '#FBEFFF', accent: '#B026FF', accent2: '#FF2E88', pop: '#FFD600' },
  lava: { background: '#1A0A06', surface: '#2E120B', textColor: '#FFEDE0', accent: '#FF4D00', accent2: '#FFB000', pop: '#FF2E63', font: 'anton' },
  meetup: { eyebrow: 'Deadbolt community', title1: 'Agents & Keys', title2: 'Meetup 03', day: 'Thu', date: '14 Jan', year: '2027', time: '18:30 – 21:30', venue: 'The Foundry · Shoreditch, London', lineup: 'Talks: scoped grants · rotating keys at scale', cta: 'Grab a seat · deadbolt.dev/meetup', ticker: 'pizza + talks · bring a laptop · free · limited seats' },
};

type P = z.infer<typeof schema>;

const IMPACT = T.bars(1);
const INFO = T.bars(2);
const CTA = T.bars(3);
// Right-column reticle after the drop; its bracket stays above the long line-up row.
const RX = 1510;
const RY = 420;
const RR = 235;

/** HUD corner brackets that snap from wide to their box. */
function Brackets({ x, y, w, h, s, c, t, k }: { x: number; y: number; w: number; h: number; s: number; c: string; t: number; k: number }) {
  const g = mix(60, 0, k);
  const o = clamp(k * 2);
  const path = (d: string, i: number) => <path key={i} d={d} fill="none" stroke={c} strokeWidth={t} opacity={o} />;
  return (
    <g>
      {path(`M${x - g},${y - g + s} V${y - g} H${x - g + s}`, 0)}
      {path(`M${x + w + g - s},${y - g} H${x + w + g} V${y - g + s}`, 1)}
      {path(`M${x + w + g},${y + h + g - s} V${y + h + g} H${x + w + g - s}`, 2)}
      {path(`M${x - g + s},${y + h + g} H${x - g} V${y + h + g - s}`, 3)}
    </g>
  );
}

/** Targeting reticle with a glowing keyhole: rotating dashed rings, ticks, a magenta sweep. */
function Reticle({ cx, cy, r, frame, p, pulse, keyhole }: { cx: number; cy: number; r: number; frame: number; p: P; pulse: number; keyhole: number }) {
  const rot = frame * 0.35;
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={hexA(p.textColor, 0.25)} strokeWidth={2} />
      <circle cx={cx} cy={cy} r={r * 0.82} fill="none" stroke={p.accent} strokeWidth={3} strokeDasharray="4 18" transform={`rotate(${rot} ${cx} ${cy})`} opacity={0.8} />
      <circle cx={cx} cy={cy} r={r * 0.62} fill="none" stroke={hexA(p.pop, 0.6)} strokeWidth={1.5} strokeDasharray="80 30 10 30" transform={`rotate(${-rot * 1.6} ${cx} ${cy})`} />
      {Array.from({ length: 72 }, (_, i) => {
        const a = (i / 72) * Math.PI * 2;
        const l = i % 6 === 0 ? r * 0.08 : r * 0.03;
        return <line key={i} x1={cx + Math.cos(a) * r} y1={cy + Math.sin(a) * r} x2={cx + Math.cos(a) * (r + l)} y2={cy + Math.sin(a) * (r + l)} stroke={hexA(p.textColor, i % 6 === 0 ? 0.6 : 0.3)} strokeWidth={i % 6 === 0 ? 2 : 1} />;
      })}
      {/* magenta sweep arc */}
      <path
        d={`M${cx + r * 0.92},${cy} A${r * 0.92},${r * 0.92} 0 0 1 ${cx + r * 0.92 * Math.cos(1.1)},${cy + r * 0.92 * Math.sin(1.1)}`}
        fill="none"
        stroke={p.accent2}
        strokeWidth={8}
        strokeLinecap="round"
        transform={`rotate(${frame * 1.2} ${cx} ${cy})`}
        style={{ filter: `drop-shadow(0 0 12px ${p.accent2})` }}
      />
      <line x1={cx - r * 1.25} y1={cy} x2={cx - r * 0.7} y2={cy} stroke={hexA(p.textColor, 0.4)} strokeWidth={1.5} />
      <line x1={cx + r * 0.7} y1={cy} x2={cx + r * 1.25} y2={cy} stroke={hexA(p.textColor, 0.4)} strokeWidth={1.5} />
      {/* keyhole: revealed on the drop, so the bar-1 date reads cleanly over the reticle */}
      <g opacity={keyhole} style={{ filter: `drop-shadow(0 0 ${14 + pulse * 30}px ${p.accent})` }}>
        <circle cx={cx} cy={cy - r * 0.08} r={r * 0.13} fill={p.accent} />
        <path d={`M${cx - r * 0.06},${cy - r * 0.02} L${cx + r * 0.06},${cy - r * 0.02} L${cx + r * 0.1},${cy + r * 0.26} L${cx - r * 0.1},${cy + r * 0.26} Z`} fill={p.accent} />
      </g>
    </g>
  );
}

export default function KeySigningParty(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const end = video.durationInFrames;
  const hasImg = !!p.venueImage;

  // Build → drop → info → CTA → exit.
  const build = prog(frame, 0, IMPACT, ease.inSoft);
  const flash = keys(frame, [IMPACT - 2, IMPACT + 2, IMPACT + 28], [0, 1, 0], [ease.out, ease.outSoft]);
  const shock = prog(frame, IMPACT, 60, ease.out);
  const shake = frame >= IMPACT && frame < IMPACT + 18 ? (1 - (frame - IMPACT) / 18) * 10 : 0;
  const sx = shake * (rand(frame * 1.7) - 0.5) * 2;
  const sy = shake * (rand(frame * 3.1) - 0.5) * 2;
  const push = mix(1, 1.04, prog(frame, 0, end, ease.inOutSoft));
  const outro = prog(frame, end - 30, 30, ease.in);
  const move = prog(frame, IMPACT - 6, 34, ease.inOut);
  const beatPulse = Math.max(0, 1 - ((frame % T.beat) / T.beat) * 2.5) * (frame < CTA + T.bar ? 1 : 0);

  // Reticle travels from centre stage to the right column on the drop.
  const rcx = mix(W / 2, RX, move);
  const rcy = mix(H / 2, RY, move);
  const rr = mix(360, RR, move);

  // Bar 1: date parts land on beats 1–3 (big, centred).
  const dateParts = [p.day, p.date, p.year];
  const dateOut = prog(frame, IMPACT - 8, 16, ease.in);

  const TITLE = Math.max(p.title1.length, p.title2.length) > 9 ? 148 : 176;
  const titleIn = (d: number) => prog(frame, IMPACT + d, 22, ease.out);
  const L = 140; // left margin

  const rows = [
    { k: 'when', v: `${p.day} ${p.date} ${p.year} · ${p.time}` },
    { k: 'where', v: p.venue },
    { k: 'line-up', v: p.lineup },
  ];

  const tick = `${p.ticker}   ✦   `.repeat(6);

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, color: p.textColor, overflow: 'hidden' }}>
      <Backdrop
        base={p.background}
        frame={frame}
        grid={{ opacity: 0.06 + build * 0.04, size: 48, y: -frame * 0.15, color: '240,255,224' }}
        lift="rgba(240,255,224,0.04)"
        glows={[
          { x: rcx, y: rcy, size: mix(900, 1500, build), color: hexA(p.accent2, 0.35), opacity: 0.6 + 0.25 * Math.sin(frame / 40) },
          { x: 300, y: H + 100, size: 1400, color: hexA(p.accent, 0.22), opacity: keys(frame, [0, IMPACT, IMPACT + 40, end], [0.2, 0.5, 1, 0.8]) },
        ]}
        grain={0}
        vignette={0.5}
      />

      <AbsoluteFill style={{ scale: String(push), translate: `${sx}px ${sy}px`, opacity: 1 - outro }}>
        <Dust frame={frame} width={W} height={H} count={50} color={p.accent} seed={9} speed={mix(0.5, 1.2, build)} opacity={0.35} maxSize={4} />
        <Streaks frame={frame} start={0} dur={IMPACT} direction="in" count={120} width={W} height={H} cx={rcx} cy={rcy} seed={4} intensity={0.35 + build * 0.6} color={p.accent} highlight={p.pop} />

        {/* venue photo: duotone inside a clipped HUD frame (right column, from the drop) */}
        {hasImg && (
          <div
            style={{
              position: 'absolute',
              left: RX - RR * 1.05,
              top: RY - RR * 1.05,
              width: RR * 2.1,
              height: RR * 2.1,
              clipPath: 'polygon(40px 0, 100% 0, 100% calc(100% - 40px), calc(100% - 40px) 100%, 0 100%, 0 40px)',
              opacity: prog(frame, IMPACT + 10, 30),
              scale: String(mix(1.08, 1, prog(frame, IMPACT + 10, 50))),
            }}
          >
            <Img src={p.venueImage} style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'grayscale(1) contrast(1.25) brightness(1.05)' }} />
            <div style={{ position: 'absolute', inset: 0, background: p.accent2, mixBlendMode: 'multiply' }} />
            <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(160deg, ${hexA(p.accent, 0.5)}, transparent 60%)`, mixBlendMode: 'screen' }} />
            <div style={{ position: 'absolute', inset: 0, backgroundImage: `repeating-linear-gradient(0deg, ${hexA(p.background, 0.35)} 0 2px, transparent 2px 6px)` }} />
          </div>
        )}

        <svg style={{ position: 'absolute', inset: 0 }} width={W} height={H}>
          <g opacity={hasImg ? mix(1, 0.55, move) : 1}>
            <Reticle cx={rcx} cy={rcy} r={rr} frame={frame} p={p} pulse={beatPulse} keyhole={prog(frame, IMPACT, 14, ease.backOut)} />
          </g>
          {/* brackets snap in on beats 0 and 1, then frame the right column */}
          <Brackets x={rcx - rr * 1.15} y={rcy - rr * 1.15} w={rr * 2.3} h={rr * 2.3} s={60} c={p.accent} t={4} k={prog(frame, 0, 16, ease.snap)} />
          {/* drop shockwaves */}
          <circle cx={rcx} cy={rcy} r={rr + 20 + shock * 900} fill="none" stroke={p.accent} strokeWidth={mix(10, 1, shock)} opacity={frame >= IMPACT ? (1 - shock) * 0.8 : 0} />
          <circle cx={rcx} cy={rcy} r={rr + 20 + prog(frame, IMPACT + 5, 70) * 700} fill="none" stroke={p.accent2} strokeWidth={3} opacity={frame >= IMPACT + 5 ? (1 - prog(frame, IMPACT + 5, 70)) * 0.6 : 0} />
          {/* the key line: a horizontal scan crossing the frame in bar 1, then resting under the title */}
          <rect x={0} y={mix(H * 0.1, H * 0.9, prog(frame, 0, IMPACT, ease.inOutSoft))} width={W} height={2} fill={p.accent} opacity={frame < IMPACT ? 0.7 : 0} style={{ filter: `drop-shadow(0 0 10px ${p.accent})` }} />
        </svg>

        {/* Bar 1: the date, part by part, on the beats */}
        {frame < IMPACT + 10 && (
          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 44, opacity: 1 - dateOut, filter: `blur(${dateOut * 14}px)` }}>
            {dateParts.map((d, i) => {
              const at = 4 + i * T.beat;
              const k = prog(frame, at, 14, ease.out);
              return (
                <div
                  key={i}
                  style={{
                    ...displayFace(p.font),
                    fontSize: 200,
                    lineHeight: 1,
                    letterSpacing: '-0.03em',
                    textTransform: 'uppercase',
                    color: i === 1 ? p.accent : p.textColor,
                    WebkitTextStroke: i === 2 ? `3px ${p.textColor}` : undefined,
                    ...(i === 2 ? { color: 'transparent' } : {}),
                    opacity: k,
                    translate: `0 ${mix(50, 0, k)}px`,
                    filter: `blur(${mix(14, 0, k)}px)`,
                    textShadow: i === 1 ? `0 0 40px ${hexA(p.accent, 0.5)}` : undefined,
                  }}
                >
                  {d}
                </div>
              );
            })}
          </div>
        )}
        {frame < IMPACT && (
          <div style={{ position: 'absolute', width: W, top: H / 2 + 150, textAlign: 'center', fontFamily: FONTS.majormono, fontSize: 34, letterSpacing: '0.3em', color: p.pop, opacity: prog(frame, 10, 20) * (1 - dateOut) }}>
            {typed(frame, 10, FPS, 22, 'save the date')}
          </div>
        )}

        {/* Bar 2: eyebrow + slammed title */}
        {frame >= IMPACT && (
          <>
            <div
              style={{
                position: 'absolute',
                left: L,
                top: 146,
                fontFamily: FONTS.majormono,
                fontSize: 34,
                letterSpacing: '0.3em',
                color: p.accent,
                opacity: prog(frame, IMPACT + 6, 20),
                translate: `${mix(-30, 0, prog(frame, IMPACT + 6, 24))}px 0`,
              }}
            >
              ⌐ {p.eyebrow.toLowerCase()}
            </div>
            {[p.title1, p.title2].map((t, i) => {
              const k = titleIn(i * 5);
              const style = {
                position: 'absolute' as const,
                left: L,
                top: 205 + i * TITLE * 0.92,
                ...displayFace(p.font),
                fontSize: TITLE,
                lineHeight: 1,
                letterSpacing: '-0.03em',
                textTransform: 'uppercase' as const,
                whiteSpace: 'nowrap' as const,
              };
              return (
                <div key={i}>
                  {/* outline echo, offset, lags behind */}
                  <div style={{ ...style, color: 'transparent', WebkitTextStroke: `2px ${i ? p.accent2 : hexA(p.textColor, 0.35)}`, translate: `${mix(80, 12, titleIn(i * 5 + 4))}px ${mix(0, 10, titleIn(i * 5 + 4))}px`, opacity: titleIn(i * 5 + 4) * 0.9 }}>{t}</div>
                  <div
                    style={{
                      ...style,
                      color: i ? p.accent : p.textColor,
                      scale: String(mix(1.5, 1, k)),
                      transformOrigin: 'left center',
                      opacity: clamp(k * 1.5),
                      filter: `blur(${mix(18, 0, k)}px)`,
                      textShadow: i ? `0 0 50px ${hexA(p.accent, 0.4)}` : undefined,
                    }}
                  >
                    {t}
                  </div>
                  {i === 1 && (
                    <Glint frame={frame} start={CTA + T.beats(1)} dur={44} style={style}>
                      {t}
                    </Glint>
                  )}
                </div>
              );
            })}
            {/* key line under the title */}
            <div style={{ position: 'absolute', left: L, top: 213 + TITLE * 1.95, width: 760, height: 3, background: `linear-gradient(90deg, ${p.accent}, transparent)`, scale: `${prog(frame, IMPACT + 20, 40, ease.inOutSoft)} 1`, transformOrigin: 'left', boxShadow: `0 0 16px ${p.accent}` }} />
          </>
        )}

        {/* Bar 3: info rows type in, one per beat */}
        {rows.map((r, i) => {
          const at = INFO + i * T.beat;
          const k = prog(frame, at, 20, ease.out);
          return (
            <div key={i} style={{ position: 'absolute', left: L, top: 262 + TITLE * 1.95 + i * 74, display: 'flex', alignItems: 'baseline', gap: 28, opacity: k, translate: `${mix(-24, 0, k)}px 0` }}>
              <span style={{ width: 200, flex: 'none', whiteSpace: 'nowrap', fontFamily: FONTS.majormono, fontSize: 30, letterSpacing: '0.2em', color: i === 2 ? p.accent2 : p.pop }}>{r.k}</span>
              <span style={{ fontFamily: FONTS.sora, fontWeight: 600, fontSize: 46, whiteSpace: 'nowrap' }}>
                {typed(frame, at, FPS, 60, r.v)}
                {frame >= at && frame < at + T.beat && Math.floor(frame / 8) % 2 === 0 && <span style={{ color: p.accent }}>▌</span>}
              </span>
            </div>
          );
        })}

        {/* Bar 4: CTA lands on the downbeat */}
        <div style={{ position: 'absolute', left: L, top: 262 + TITLE * 1.95 + 3 * 74 + 26, display: 'flex', transformOrigin: 'left center' }}>
          <div
            style={{
              fontFamily: FONTS.chakra,
              fontWeight: 700,
              fontSize: 46,
              letterSpacing: '0.03em',
              textTransform: 'uppercase',
              padding: '22px 40px',
              color: p.background,
              background: p.accent,
              clipPath: 'polygon(22px 0, 100% 0, 100% calc(100% - 22px), calc(100% - 22px) 100%, 0 100%, 0 22px)',
              boxShadow: `0 0 60px ${hexA(p.accent, 0.5)}`,
              whiteSpace: 'nowrap',
              scale: String(prog(frame, CTA, 24, ease.backOut)),
              opacity: clamp(prog(frame, CTA, 8) * 1.2),
            }}
          >
            {p.cta}
          </div>
        </div>

        {/* ticker: keeps the bottom alive the whole time */}
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 74, background: p.accent, color: p.background, overflow: 'hidden', display: 'flex', alignItems: 'center', opacity: prog(frame, IMPACT + 12, 20), translate: `0 ${mix(74, 0, prog(frame, IMPACT + 12, 26))}px` }}>
          <div style={{ fontFamily: FONTS.majormono, fontSize: 36, letterSpacing: '0.12em', whiteSpace: 'nowrap', translate: `${-frame * 3}px 0` }}>{tick}</div>
        </div>
      </AbsoluteFill>

      <AbsoluteFill style={{ background: `radial-gradient(circle at ${(rcx / W) * 100}% ${(rcy / H) * 100}%, ${hexA('#ffffff', flash)} 0%, ${hexA(p.accent, flash * 0.6)} 25%, transparent 62%)`, mixBlendMode: 'screen' }} />
      <FilmOverlay grain={0.07} vignette={0.45} frame={frame} />
    </AbsoluteFill>
  );
}
