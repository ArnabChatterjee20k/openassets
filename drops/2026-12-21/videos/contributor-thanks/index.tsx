import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, font, image, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, Dust, FilmOverlay, Glint, SweepReveal, WordsIn, clamp, displayFace, ease, gradientText, hexA, keys, mix, prog, rand, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Contributor Thanks',
  category: 'thank-you',
  description:
    'Square thank-you for an open-source contributor or sponsor: a losing rank grid flips to all-#1 from the centre out, then “Thank you” hits with their avatar, name and what they shipped.',
  tags: ['thank you', 'open source', 'contributor', 'sponsor', 'community', 'square'],
};

const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1080, height: 1080, fps: FPS, durationInFrames: T.bars(4) };

export const schema = z.object({
  eyebrow: text().default('Rankfront v2.3 · Release notes'),
  title: textarea('Title (line breaks kept)').default('Thank\nyou'),
  name: text('Their name').default('Maya Okafor'),
  handle: text('Handle / detail').default('@mayaokafor · first PR'),
  message: textarea().default('PR #482 shipped Bulk CSV export to 3,100 self-hosters.'),
  from: text('Signed').default('— the Rankfront maintainers'),
  photo: image('Avatar (optional)').default(''),
  font: font('Title font').default('climate'),
  background: color().default('#0D1B1E'),
  surface: color('Panel').default('#16302F'),
  accent: color('#1 colour / accent').default('#D4FF3A'),
  accent2: color('Mid ranks').default('#3FA7A0'),
  pop: color('Low ranks').default('#FF5A36'),
  textColor: color('Text').default('#EAF4EF'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  sponsor: { eyebrow: 'GitHub Sponsors · December', name: 'Northside Plumbing Co.', handle: 'Gold sponsor since 2025', message: 'Your sponsorship funds our free hosted scanner for 1,200 small shops.', title: 'Thanks,\nfriends' },
  riso: { background: '#F4EFE6', surface: '#EAE2D3', accent: '#FF48B0', accent2: '#0078BF', pop: '#FFB000', textColor: '#1F2A6B', font: 'anton', title: 'THANK\nYOU!' },
  lava: { background: '#1A0A06', surface: '#2E120B', accent: '#FFB000', accent2: '#FF4D00', pop: '#FF2E63', textColor: '#FFEDE0' },
};

type P = z.infer<typeof schema>;

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 140;
};

const N = 7;
const FLIP = T.beats(2); // beat 3: everything flips to #1
const HIT = T.bars(1);

/** Background grid that starts as a losing heatmap and flips to all #1 from the centre outwards. */
function FlipGrid({ frame, p, W, H }: { frame: number; p: P; W: number; H: number }) {
  const recede = prog(frame, HIT - 8, 26, ease.inOut);
  const step = mix(124, 150, recede);
  const r = step * 0.3;
  const cx = W / 2, cy = H / 2 + mix(30, 40, recede);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: mix(1, 0.13, recede), filter: recede > 0.01 ? `blur(${recede * 5}px)` : undefined }}>
      {Array.from({ length: N * N }, (_, k) => {
        const i = k % N, j = Math.floor(k / N);
        const d = Math.hypot(i - 3, j - 3);
        const start = Math.max(2, Math.round(3 + d * 2.6 + rand(k * 2.3) * 6));
        const inAt = 4 + d * 8 + rand(k) * 6;
        const s = prog(frame, inAt, 20, ease.backOut);
        const flipAt = FLIP + d * 7;
        const f = prog(frame, flipAt, 12, ease.inOut);
        const flipped = f >= 0.5;
        const c = flipped ? p.accent : start > 10 ? p.pop : p.accent2;
        const squash = Math.abs(Math.cos(f * Math.PI)); // card-flip on the x axis
        const pop = keys(frame, [flipAt + 6, flipAt + 12, flipAt + 26], [1, 1.22, 1], [ease.out, ease.inOut]);
        return (
          <div
            key={k}
            style={{
              position: 'absolute',
              left: cx + (i - 3) * step - r,
              top: cy + (j - 3) * step - r,
              width: r * 2,
              height: r * 2,
              borderRadius: '50%',
              background: c,
              scale: `${s * pop} ${s * pop * Math.max(0.05, squash)}`,
              display: 'grid',
              placeItems: 'center',
              fontFamily: FONTS.spacemono,
              fontWeight: 700,
              fontSize: r * 0.95,
              color: isDark(c) ? '#ffffff' : '#0D1B1E',
              boxShadow: flipped ? `0 0 ${r * 1.5}px ${hexA(c, 0.75)}` : 'none',
            }}
          >
            {flipped ? 1 : start}
          </div>
        );
      })}
    </div>
  );
}

/** Spark ring around the avatar on bar 3. */
function Sparks({ frame, at, cx, cy, R, colors }: { frame: number; at: number; cx: number; cy: number; R: number; colors: string[] }) {
  const t = prog(frame, at, 50, ease.out);
  if (frame < at || t >= 1) return null;
  return (
    <svg style={{ position: 'absolute', inset: 0, overflow: 'visible' }} width="100%" height="100%">
      {Array.from({ length: 18 }, (_, i) => {
        const a = (i / 18) * Math.PI * 2 + 0.2;
        const r0 = R + 10 + t * 30;
        const r1 = R + 26 + t * (70 + rand(i) * 40);
        return (
          <line
            key={i}
            x1={cx + Math.cos(a) * r0}
            y1={cy + Math.sin(a) * r0}
            x2={cx + Math.cos(a) * r1}
            y2={cy + Math.sin(a) * r1}
            stroke={colors[i % colors.length]}
            strokeWidth={mix(9, 2, t)}
            strokeLinecap="round"
            opacity={1 - t}
          />
        );
      })}
    </svg>
  );
}

export default function ContributorThanks(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const end = video.durationInFrames;
  const dark = isDark(p.background);

  const flash = keys(frame, [HIT - 2, HIT + 2, HIT + 26], [0, 0.8, 0], [ease.out, ease.outSoft]);
  const flipFlash = keys(frame, [FLIP, FLIP + 6, FLIP + 30], [0, 0.25, 0], [ease.out, ease.outSoft]);
  const push = mix(1, 1.04, prog(frame, HIT, end - HIT, ease.inOutSoft));
  const outro = prog(frame, end - 30, 30, ease.inOut);

  const lines = p.title.split('\n');
  const longest = Math.max(...lines.map((l) => l.length), 3);
  const isClimate = p.font === 'climate';
  const TITLE = Math.min(160,900 / (longest * (isClimate ? 0.98 : p.font === 'anton' ? 0.5 : 0.7)));
  const lh = isClimate ? 0.96 : 0.9;

  const avR = 92;
  const avCy = 214;
  const avIn = prog(frame, HIT + 6, 30, ease.backOut);
  const titleTop = avCy + avR + 50;
  const titleBlock = {
    position: 'absolute' as const,
    left: 0,
    width: W,
    top: titleTop,
    textAlign: 'center' as const,
    ...displayFace(p.font),
    fontSize: TITLE,
    lineHeight: lh,
    letterSpacing: isClimate ? '-0.02em' : '-0.01em',
    textTransform: 'uppercase' as const,
    whiteSpace: 'pre' as const,
  };
  const below = titleTop + TITLE * lines.length * lh + 28;
  const initials = p.name.split(' ').map((w) => w[0] ?? '').join('').slice(0, 2).toUpperCase();

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, color: p.textColor, fontFamily: FONTS.familjen }}>
      <Backdrop
        base={p.background}
        frame={frame}
        grid={{ opacity: dark ? 0.05 : 0.1, size: 40, y: -frame * 0.15, color: dark ? '255,255,255' : '31,42,107' }}
        glows={[
          { x: W / 2, y: H / 2, size: 1300, color: hexA(p.accent, dark ? 0.3 : 0.25), opacity: keys(frame, [0, FLIP, FLIP + 30, end], [0.2, 0.3, 0.9, 0.7]) },
          { x: 120, y: 980, size: 900, color: hexA(p.accent2, 0.4), opacity: 0.6 + 0.2 * Math.sin(frame / 40) },
          { x: 980, y: 80, size: 800, color: hexA(p.pop, 0.25), opacity: 0.5 },
        ]}
        grain={0}
        vignette={dark ? 0.45 : 0.08}
      />
      <FlipGrid frame={frame} p={p} W={W} H={H} />
      <Dust frame={frame} width={W} height={H} count={40} color={p.accent} seed={12} opacity={dark ? 0.45 : 0.25} speed={0.7} />

      {/* Opening eyebrow over the grid, then it settles at the top */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          width: W,
          top: 58,
          textAlign: 'center',
          fontFamily: FONTS.spacemono,
          fontWeight: 700,
          fontSize: 30,
          letterSpacing: '0.24em',
          textTransform: 'uppercase',
          color: dark ? p.accent : p.textColor,
          opacity: prog(frame, 10, 20) * (1 - outro),
        }}
      >
        {p.eyebrow}
      </div>

      <AbsoluteFill style={{ scale: String(push), opacity: 1 - outro }}>
        {/* Avatar */}
        <div
          style={{
            position: 'absolute',
            left: W / 2 - avR,
            top: avCy - avR,
            width: avR * 2,
            height: avR * 2,
            borderRadius: '50%',
            padding: 7,
            background: `conic-gradient(from ${frame * 1.5}deg, ${p.accent}, ${p.accent2}, ${p.pop}, ${p.accent})`,
            boxShadow: `0 0 60px ${hexA(p.accent, 0.4)}`,
            scale: String(avIn),
            opacity: clamp(avIn * 3),
          }}
        >
          {p.photo ? (
            <Img src={p.photo} style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover', border: `6px solid ${p.background}` }} />
          ) : (
            <div style={{ width: '100%', height: '100%', borderRadius: '50%', background: p.surface, border: `6px solid ${p.background}`, display: 'grid', placeItems: 'center', fontFamily: FONTS.spacemono, fontWeight: 700, fontSize: 64, color: p.textColor }}>{initials}</div>
          )}
        </div>
        {/* #1 badge on the avatar */}
        <div
          style={{
            position: 'absolute',
            left: W / 2 + avR * 0.5,
            top: avCy + avR * 0.35,
            padding: '6px 14px',
            borderRadius: 10,
            background: p.accent,
            color: isDark(p.accent) ? '#ffffff' : '#0D1B1E',
            fontFamily: FONTS.spacemono,
            fontWeight: 700,
            fontSize: 30,
            boxShadow: `5px 5px 0 ${p.textColor}`,
            scale: String(prog(frame, HIT + 20, 22, ease.backOut)),
            rotate: '-8deg',
          }}
        >
          #1
        </div>
        <Sparks frame={frame} at={T.bars(2)} cx={W / 2} cy={avCy} R={avR} colors={[p.accent, p.accent2, p.pop]} />

        {frame >= HIT && (
          <>
            <SweepReveal frame={frame} start={HIT} dur={30} style={titleBlock}>
              <span style={gradientText(`linear-gradient(165deg, ${p.textColor} 40%, ${p.accent} 120%)`, TITLE)}>{p.title}</span>
            </SweepReveal>
            <Glint frame={frame} start={T.bars(2) + 8} dur={46} style={titleBlock}>
              {p.title}
            </Glint>
          </>
        )}

        <div
          style={{
            position: 'absolute',
            width: W,
            top: below,
            textAlign: 'center',
            fontSize: 56,
            fontWeight: 700,
            opacity: prog(frame, HIT + 20, 24),
            translate: `0 ${mix(24, 0, prog(frame, HIT + 20, 30))}px`,
          }}
        >
          {p.name}
        </div>
        <div
          style={{
            position: 'absolute',
            width: W,
            top: below + 74,
            textAlign: 'center',
            fontFamily: FONTS.spacemono,
            fontSize: 30,
            letterSpacing: '0.06em',
            opacity: prog(frame, HIT + 30, 24) * 0.75,
          }}
        >
          {p.handle}
        </div>
        <WordsIn
          text={p.message}
          frame={frame}
          start={T.bars(2) + 6}
          stagger={4}
          style={{ position: 'absolute', left: 110, width: W - 220, top: below + 140, justifyContent: 'center', textAlign: 'center', fontSize: 44, lineHeight: 1.3 }}
        />
        <div
          style={{
            position: 'absolute',
            width: W,
            top: H - 110,
            textAlign: 'center',
            fontFamily: FONTS.spacemono,
            fontSize: 28,
            letterSpacing: '0.08em',
            color: dark ? p.accent : p.textColor,
            opacity: prog(frame, T.bars(3), 30) * 0.9,
          }}
        >
          {p.from}
        </div>
      </AbsoluteFill>

      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 50%, ${hexA('#ffffff', Math.max(flash, flipFlash))} 0%, ${hexA(p.accent, flash * 0.5)} 25%, transparent 62%)`, mixBlendMode: dark ? 'screen' : 'multiply', pointerEvents: 'none' }} />
      <FilmOverlay grain={0.05} vignette={dark ? 0.35 : 0.08} frame={frame} />
    </AbsoluteFill>
  );
}
