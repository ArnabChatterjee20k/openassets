import type { CSSProperties } from 'react';
import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, image, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, Dust, FilmOverlay, Glint, WordsIn, clamp, ease, hexA, keys, mix, prog, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Kerf Live Workshop',
  category: 'event',
  description:
    'Vertical story invite for a live workshop: a blueprint sheet draws itself, the 3D word LIVE slams in on the beat, then the session title, date and time chips, the speaker card and an RSVP button land bar by bar over a scrolling short-link ticker.',
  tags: ['event', 'webinar', 'workshop', 'story', 'invite', 'blueprint'],
};

// 60 fps on a 120 BPM grid: 1 beat = 30 frames, 1 bar = 120. 5 bars = 10 s.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1080, height: 1920, fps: FPS, durationInFrames: T.bars(5) };

export const schema = z.object({
  brand: text('Brand').default('KERF'),
  episode: text('Series label').default('Workshop 03'),
  hero: text('Hero word (3D type)').default('LIVE'),
  title: text('Session title').default('Link hygiene 101'),
  subtitle: text('Subtitle').default('Stop phishing links before they ship.'),
  date: text('Date chip').default('Thu · Dec 17'),
  time: text('Time chip').default('18:00 CET · 45 min'),
  speakerName: text('Speaker name').default('Priya Raman'),
  speakerRole: text('Speaker role').default('Head of Trust, Kerf'),
  speakerPhoto: image('Speaker photo (optional)').default(''),
  cta: text('Call to action').default('RSVP · kerf.to/live'),
  ticker: text('Short link').default('kerf.to/live'),
  longUrl: text('Long URL (intro)').default('events.kerf.to/workshops/03-link-hygiene?utm_source=story&utm_medium=social&utm_campaign=dec'),
  background: color().default('#0F3B8C'),
  surface: color('Panel').default('#134AA8'),
  textColor: color('Text').default('#EAF2FF'),
  line: color('Drafting lines').default('#FFFFFF'),
  accent2: color('Grid / secondary').default('#7FB2FF'),
  pop: color('Highlight').default('#FFDD00'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'night-shift': { background: '#0A1630', surface: '#11244D', accent2: '#4F7CC4' },
  cherry: { background: '#2A0A10', surface: '#3F1019', textColor: '#FFE8E0', line: '#F5C6AA', accent2: '#E3173E', pop: '#F7B32B', title: 'Ship safe QR menus', subtitle: 'Short links for restaurants that never break.' },
  moss: { background: '#0E1A14', surface: '#18291F', textColor: '#EAF2DC', line: '#EAF2DC', accent2: '#4E8A5B', pop: '#B5E550', hero: 'AMA', episode: 'Office hours', title: 'Ask the Kerf team', subtitle: 'Bring your messiest UTM links.' },
};

type P = z.infer<typeof schema>;

const W = 1080;
const H = 1920;
const L = 84; // side margin

/** Dimension line drawing itself from the centre out, with arrowheads and a label. */
function Dim({ x1, x2, y, t, label, p, fs = 24 }: { x1: number; x2: number; y: number; t: number; label: string; p: P; fs?: number }) {
  const cx = (x1 + x2) / 2;
  const half = ((x2 - x1) / 2) * t;
  const lw = label.length * fs + 28;
  const a = 14;
  return (
    <svg width={W} height={H} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
      <g stroke={p.line} strokeWidth={2.4} fill="none" opacity={clamp(t * 3)}>
        <line x1={cx - half} y1={y - 16} x2={cx - half} y2={y + 16} />
        <line x1={cx + half} y1={y - 16} x2={cx + half} y2={y + 16} />
        {half > lw / 2 && (
          <>
            <line x1={cx - half} y1={y} x2={cx - lw / 2} y2={y} />
            <line x1={cx + lw / 2} y1={y} x2={cx + half} y2={y} />
          </>
        )}
        <path d={`M${cx - half + a * 1.5},${y - a * 0.55} L${cx - half},${y} L${cx - half + a * 1.5},${y + a * 0.55}`} fill={p.line} />
        <path d={`M${cx + half - a * 1.5},${y - a * 0.55} L${cx + half},${y} L${cx + half - a * 1.5},${y + a * 0.55}`} fill={p.line} />
        <text x={cx} y={y + fs * 0.45} textAnchor="middle" fill={p.line} stroke="none" fontFamily={FONTS.pressstart} fontSize={fs} opacity={clamp((t - 0.6) * 3)}>
          {label}
        </text>
      </g>
    </svg>
  );
}

/** A chip that pops in on a beat with a little overshoot. */
function Chip({ label, frame, at, p, style }: { label: string; frame: number; at: number; p: P; style?: CSSProperties }) {
  if (!label) return null;
  const t = prog(frame, at, 22, ease.backOut);
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 18,
        padding: '22px 28px',
        fontFamily: FONTS.pressstart,
        fontSize: 32,
        lineHeight: 1,
        color: p.textColor,
        background: p.surface,
        border: `3px solid ${p.line}`,
        boxShadow: `10px 10px 0 ${hexA('#000000', 0.3)}`,
        textTransform: 'uppercase',
        whiteSpace: 'nowrap',
        scale: String(mix(0.6, 1, t)),
        opacity: clamp(prog(frame, at, 8)),
        transformOrigin: 'left center',
        ...style,
      }}
    >
      <span style={{ width: 18, height: 18, background: p.pop, flex: 'none' }} />
      {label}
    </div>
  );
}

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('');

export default function KerfLiveWorkshop(p: P) {
  const frame = useCurrentFrame();
  useVideoConfig();
  const end = video.durationInFrames;

  const HIT = T.beats(3); // the 3D word slams on beat 4 of bar 1
  const TITLE = T.bars(1);
  const SPEAKER = T.bars(2);
  const CTA = T.bars(3);

  const sheet = prog(frame, 0, T.bars(1), ease.inOutSoft); // grid draw-in
  const flash = keys(frame, [HIT - 2, HIT + 2, HIT + 24], [0, 1, 0], [ease.out, ease.outSoft]);
  const shock = prog(frame, HIT, 54, ease.out);
  const shake = frame >= HIT && frame < HIT + 14 ? Math.sin(frame * 2.7) * (1 - (frame - HIT) / 14) * 10 : 0;
  const push = mix(1, 1.045, prog(frame, 0, end, ease.inOutSoft));
  const outro = prog(frame, end - 30, 30, ease.in);

  const heroSize = p.hero.length > 5 ? 230 : 300;
  const heroIn = prog(frame, HIT, 18, ease.out);
  const heroY = 262;

  const titleTop = heroY + heroSize + 60;

  // Bar 1 build: a long URL types in, gets measured, cut, and collapses to the short link.
  const shortLabel = p.ticker.replace(/^https?:\/\//, '');
  const typedLen = Math.floor(p.longUrl.length * prog(frame, 8, 46, ease.inOutSoft));
  const cutAt = T.beats(2) + 6;
  const cut = prog(frame, cutAt, 14, ease.out);
  const preOut = prog(frame, HIT - 8, 12, ease.in);
  const stripW = mix(W - L * 2, Math.max(360, shortLabel.length * 34 + 80), cut);
  const stripY = 900;
  const titleSize = p.title.length > 22 ? 70 : 84;

  // Grid: minor + major lines that draw down the sheet, drifting slowly.
  const drift = frame * 0.25;
  const gridMask = `linear-gradient(180deg, black ${sheet * 110 - 10}%, transparent ${sheet * 110 + 6}%)`;
  const grid: CSSProperties = {
    position: 'absolute',
    inset: -60,
    backgroundImage: [
      `linear-gradient(${hexA(p.accent2, 0.32)} 2px, transparent 2px)`,
      `linear-gradient(90deg, ${hexA(p.accent2, 0.32)} 2px, transparent 2px)`,
      `linear-gradient(${hexA(p.accent2, 0.14)} 1px, transparent 1px)`,
      `linear-gradient(90deg, ${hexA(p.accent2, 0.14)} 1px, transparent 1px)`,
    ].join(','),
    backgroundSize: '240px 240px, 240px 240px, 48px 48px, 48px 48px',
    backgroundPosition: `0 ${drift}px, 0 ${drift}px, 0 ${drift}px, 0 ${drift}px`,
    maskImage: gridMask,
    WebkitMaskImage: gridMask,
  };

  const tick = `${p.ticker}  ✓ SAFE   ·   `;
  const tickW = tick.length * 22;

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, color: p.textColor, overflow: 'hidden' }}>
      <Backdrop
        base={p.background}
        frame={frame}
        grid={false}
        glows={[
          { x: W / 2, y: heroY + heroSize / 2, size: 1500, color: hexA(p.accent2, 0.35), opacity: 0.5 + 0.5 * heroIn + 0.08 * Math.sin(frame / 40) },
          { x: 0, y: H, size: 1400, color: hexA(p.line, 0.12), opacity: 0.7 },
        ]}
        grain={0}
        vignette={0.5}
      >
        <div style={grid} />
      </Backdrop>

      <AbsoluteFill style={{ scale: String(push), translate: `${shake}px ${shake * 0.4}px`, opacity: 1 - outro }}>
        <Dust frame={frame} width={W} height={H} count={40} color={p.accent2} seed={8} speed={0.7} opacity={0.35} maxSize={5} />

        {/* sheet header: brand + series in a title block that draws in */}
        <div
          style={{
            position: 'absolute',
            left: L,
            right: L,
            top: 120,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '20px 0',
            borderTop: `3px solid ${p.line}`,
            borderBottom: `1.5px solid ${hexA(p.line, 0.6)}`,
            fontFamily: FONTS.pressstart,
            fontSize: 30,
            letterSpacing: '0.04em',
            textTransform: 'uppercase',
            clipPath: `inset(0 ${(1 - prog(frame, 6, 40, ease.inOutSoft)) * 100}% 0 0)`,
          }}
        >
          <span>
            <span style={{ color: p.pop }}>■</span> {p.brand}
          </span>
          <span style={{ color: p.accent2 }}>{p.episode}</span>
        </div>

        {/* bar 1 build: long URL → measured → cut → short link */}
        {preOut < 1 && (
          <div style={{ position: 'absolute', inset: 0, opacity: 1 - preOut, scale: String(mix(1, 0.6, preOut)), transformOrigin: `50% ${stripY}px` }}>
            <Dim x1={L} x2={W - L} y={stripY - 60} t={prog(frame, 30, 36, ease.inOutSoft) * (1 - cut)} label={`${p.longUrl.length} CHARS`} p={p} />
            <div
              style={{
                position: 'absolute',
                left: (W - stripW) / 2,
                width: stripW,
                top: stripY - 4,
                height: 92,
                border: `3px solid ${p.line}`,
                background: hexA(p.surface, 0.9),
                boxShadow: `10px 10px 0 ${hexA('#000000', 0.3)}`,
                overflow: 'hidden',
                display: 'flex',
                alignItems: 'center',
                padding: '0 26px',
                fontFamily: FONTS.pressstart,
                whiteSpace: 'nowrap',
                opacity: clamp(prog(frame, 4, 10)),
              }}
            >
              {cut < 0.5 ? (
                <span style={{ fontSize: 24, opacity: 1 - cut * 2, maskImage: 'linear-gradient(90deg, black 85%, transparent)' }}>
                  {p.longUrl.slice(0, typedLen)}
                  <span style={{ opacity: Math.floor(frame / 8) % 2 ? 1 : 0, color: p.pop }}>▌</span>
                </span>
              ) : (
                <span style={{ width: '100%', textAlign: 'center', fontSize: 34, opacity: (cut - 0.5) * 2 }}>{shortLabel}</span>
              )}
            </div>
            {/* the yellow kerf line drops through the strip */}
            <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
              <line
                x1={W * 0.62}
                y1={stripY - 40}
                x2={W * 0.62}
                y2={mix(stripY - 40, stripY + 130, prog(frame, cutAt - 10, 10, ease.in))}
                stroke={p.pop}
                strokeWidth={5}
                strokeDasharray="14 10"
                opacity={frame >= cutAt - 10 ? 1 - cut : 0}
              />
            </svg>
            {cut > 0 && cut < 1 && (
              <div style={{ position: 'absolute', left: 0, width: W, top: stripY + 120, textAlign: 'center', fontFamily: FONTS.pressstart, fontSize: 30, color: p.pop, opacity: keys(frame, [cutAt, cutAt + 4, cutAt + 20], [0, 1, 0]) }}>
                SNIP!
              </div>
            )}
          </div>
        )}

        {/* shockwave ring outside the hero word */}
        <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
          <circle cx={W / 2} cy={heroY + heroSize * 0.5} r={360 + shock * 700} fill="none" stroke={p.line} strokeWidth={mix(8, 1, shock)} opacity={frame >= HIT ? (1 - shock) * 0.7 : 0} />
          <circle cx={W / 2} cy={heroY + heroSize * 0.5} r={300 + prog(frame, HIT + 5, 60) * 520} fill="none" stroke={p.pop} strokeWidth={3} opacity={frame >= HIT + 5 ? (1 - prog(frame, HIT + 5, 60)) * 0.6 : 0} />
        </svg>

        {/* the hero word in 3D arcade type: slams from oversized + blurred */}
        {frame >= HIT - 2 && (
          <div
            style={{
              position: 'absolute',
              left: 0,
              width: W,
              top: heroY,
              textAlign: 'center',
              fontFamily: FONTS.nabla,
              fontSize: heroSize,
              lineHeight: 1,
              scale: String(mix(1.5, 1, heroIn)),
              opacity: clamp(heroIn * 2),
              filter: heroIn < 1 ? `blur(${(1 - heroIn) * 18}px)` : undefined,
              translate: `0 ${Math.sin(frame / 36) * 6}px`,
            }}
          >
            {p.hero}
          </div>
        )}
        <Glint frame={frame} start={CTA + T.beats(2)} dur={44} style={{ position: 'absolute', left: 0, width: W, top: heroY, textAlign: 'center', fontFamily: FONTS.nabla, fontSize: heroSize, lineHeight: 1 }}>
          {p.hero}
        </Glint>

        {/* session title + dimension line measuring it */}
        <WordsIn
          text={p.title.toUpperCase()}
          frame={frame}
          start={TITLE}
          stagger={6}
          rise={30}
          style={{ position: 'absolute', left: L, width: W - L * 2, top: titleTop, fontFamily: FONTS.rubikmono, fontSize: titleSize, lineHeight: 1.08, letterSpacing: '-0.02em' }}
        />
        <Dim x1={L} x2={W - L} y={titleTop + titleSize * 2.35} t={prog(frame, TITLE + 16, 40, ease.inOutSoft)} label="SESSION 45:00" p={p} />
        <WordsIn
          text={p.subtitle}
          frame={frame}
          start={TITLE + 24}
          stagger={3}
          style={{ position: 'absolute', left: L, width: W - L * 2, top: titleTop + titleSize * 2.35 + 54, fontFamily: FONTS.pressstart, fontSize: 32, lineHeight: 1.55, color: p.accent2 }}
        />

        {/* date + time chips on beats 3 and 4 of bar 2 */}
        <div style={{ position: 'absolute', left: L, top: titleTop + titleSize * 2.35 + 200, display: 'flex', flexDirection: 'column', gap: 26, alignItems: 'flex-start' }}>
          <Chip label={p.date} frame={frame} at={TITLE + T.beats(2)} p={p} />
          <Chip label={p.time} frame={frame} at={TITLE + T.beats(3)} p={p} />
        </div>

        {/* speaker card slides in on bar 3 */}
        {(() => {
          const t = prog(frame, SPEAKER, 34, ease.out);
          const top = titleTop + titleSize * 2.35 + 430;
          return (
            <div
              style={{
                position: 'absolute',
                left: L,
                right: L,
                top,
                display: 'flex',
                alignItems: 'center',
                gap: 34,
                padding: 28,
                background: hexA(p.surface, 0.92),
                border: `3px solid ${p.line}`,
                boxShadow: `12px 12px 0 ${hexA('#000000', 0.3)}`,
                translate: `${mix(W, 0, t)}px 0`,
                opacity: clamp(t * 2),
              }}
            >
              <div style={{ width: 168, height: 168, flex: 'none', border: `3px solid ${p.line}`, background: p.background, overflow: 'hidden', display: 'grid', placeItems: 'center' }}>
                {p.speakerPhoto ? (
                  <Img src={p.speakerPhoto} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <span style={{ fontFamily: FONTS.rubikmono, fontSize: 68, color: p.pop }}>{initials(p.speakerName)}</span>
                )}
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontFamily: FONTS.pressstart, fontSize: 22, color: p.accent2, letterSpacing: '0.06em', marginBottom: 18 }}>HOSTED BY</div>
                <div style={{ fontFamily: FONTS.rubikmono, fontSize: p.speakerName.length > 14 ? 44 : 52, lineHeight: 1.1, textTransform: 'uppercase' }}>{p.speakerName}</div>
                <div style={{ fontFamily: FONTS.pressstart, fontSize: 26, lineHeight: 1.5, marginTop: 14, opacity: 0.85 }}>{p.speakerRole}</div>
              </div>
            </div>
          );
        })()}

        {/* RSVP button on bar 4 downbeat */}
        {(() => {
          const t = prog(frame, CTA, 26, ease.backOut);
          const press = keys(frame, [CTA + T.beats(4), CTA + T.beats(4) + 5, CTA + T.beats(4) + 16], [0, 1, 0], [ease.out, ease.outSoft]);
          return (
            <div
              style={{
                position: 'absolute',
                left: L,
                right: L,
                bottom: 200,
                display: 'flex',
                justifyContent: 'center',
                scale: String(mix(0.5, 1, t)),
                opacity: clamp(prog(frame, CTA, 8)),
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 22,
                  padding: '34px 44px',
                  fontFamily: FONTS.pressstart,
                  fontSize: 38,
                  textTransform: 'uppercase',
                  whiteSpace: 'nowrap',
                  color: p.background,
                  background: p.line,
                  boxShadow: `${14 - press * 10}px ${14 - press * 10}px 0 ${p.pop}`,
                  translate: `${press * 10}px ${press * 10}px`,
                }}
              >
                {p.cta} <span style={{ color: p.background }}>→</span>
              </div>
            </div>
          );
        })()}

        {/* scrolling short-link ticker along the sheet's bottom edge */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 104,
            height: 56,
            borderTop: `1.5px solid ${hexA(p.line, 0.5)}`,
            borderBottom: `1.5px solid ${hexA(p.line, 0.5)}`,
            overflow: 'hidden',
            opacity: prog(frame, 20, 40),
          }}
        >
          <div style={{ position: 'absolute', top: 17, left: -((frame * 2.4) % tickW), whiteSpace: 'pre', fontFamily: FONTS.pressstart, fontSize: 22, color: p.accent2 }}>
            {tick.repeat(Math.ceil((W * 2) / tickW) + 1)}
          </div>
        </div>
      </AbsoluteFill>

      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 22%, ${hexA('#ffffff', flash * 0.9)} 0%, ${hexA(p.accent2, flash * 0.5)} 30%, transparent 65%)`, mixBlendMode: 'screen' }} />
      <FilmOverlay grain={0.06} vignette={0.4} frame={frame} />
    </AbsoluteFill>
  );
}
