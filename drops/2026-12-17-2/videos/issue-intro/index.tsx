import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, font, image, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, Dust, FilmOverlay, Glint, Streaks, SweepReveal, clamp, displayFace, ease, hexA, keys, mix, prog, rand, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Issue Intro',
  category: 'intro',
  description: 'Opener for a newsletter’s video edition or podcast: an envelope slides in, the wax seal cracks on the beat, the letter rises and your newsletter name, issue number and author photo are revealed under a postmark.',
  tags: ['intro', 'newsletter', 'opener', 'podcast', 'youtube', 'envelope'],
};

// 60 fps, 120 BPM: beat = 30 frames, bar = 120. 3 bars = 6 s.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1920, height: 1080, fps: FPS, durationInFrames: T.bars(3) };

export const schema = z.object({
  newsletter: text('Newsletter name').default('The Slow Kitchen'),
  issue: text('Issue line').default('Issue #112 · Sunday, Dec 21'),
  topic: text('This issue').default('Winter citrus, three ways'),
  byline: text('Byline').default('with Ana Ruiz'),
  photo: image('Author photo (optional)').default(''),
  font: font('Title font').default('fraunces'),
  background: color().default('#2B1B2E'),
  envelope: color('Envelope').default('#45293F'),
  paper: color('Letter paper').default('#FFE9D6'),
  ink: color('Letter ink').default('#2B1B2E'),
  accent: color().default('#FF8E5E'),
  seal: color('Wax seal').default('#E5487A'),
  pop: color('Spark').default('#FFD27F'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  terracotta: { background: '#E5CDB2', envelope: '#C8553D', paper: '#FFF6EA', ink: '#3B1F14', accent: '#C8553D', seal: '#4F6D58', pop: '#F2A541' },
  'tech-brief': { newsletter: 'Pull Request', issue: 'Issue #48 · Friday build notes', topic: 'Why we deleted our queue', byline: 'with Sam Okafor', font: 'youngserif', background: '#021B26', envelope: '#06303F', paper: '#E6FFFA', ink: '#021B26', accent: '#1B7FA6', seal: '#FF7A59', pop: '#2EF2C4' },
  'mid-century': { background: '#2C7873', envelope: '#E6D3B3', paper: '#F4E9D8', ink: '#2E2A24', accent: '#D96C3D', seal: '#D96C3D', pop: '#E9B44C' },
};

type P = z.infer<typeof schema>;

const shade = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k));
  return `rgb(${c.join(',')})`;
};

/** Default stamp art when no photo is supplied: dusk sun over dunes. */
function StampArt({ p }: { p: P }) {
  return (
    <svg viewBox="0 0 100 120" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" style={{ display: 'block' }}>
      <defs>
        <linearGradient id="ii-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.seal} />
          <stop offset="0.6" stopColor={p.accent} />
          <stop offset="1" stopColor={p.pop} />
        </linearGradient>
      </defs>
      <rect width="100" height="120" fill="url(#ii-sky)" />
      <circle cx="56" cy="74" r="26" fill={p.pop} />
      <path d="M0 88 C 30 74 56 84 76 92 C 88 96 96 92 100 90 L100 120 L0 120 Z" fill={p.envelope} />
      <path d="M0 104 C 26 94 50 98 70 108 C 84 114 94 110 100 106 L100 120 L0 120 Z" fill={p.background} />
    </svg>
  );
}

export default function IssueIntro(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const end = video.durationInFrames;

  const CRACK = T.beats(2); // seal cracks on beat 3
  const RISE = T.beats(3); // letter rises
  const TITLE = T.beats(4); // bar 2 downbeat: name sweeps in
  const MARK = T.beats(6); // postmark waves draw across
  const GLINT = T.bars(2);

  // Envelope: slides in from the left, settles; drops out of frame as the letter takes over.
  const slideIn = prog(frame, 0, 40, ease.out);
  const dropOut = prog(frame, RISE + 12, 40, ease.in);
  const envX = mix(-1100, 0, slideIn);
  const envY = mix(0, 900, dropOut);
  const envRot = mix(-10, 0, slideIn) + mix(0, 8, dropOut);

  // Flap opens after the crack (rotateX past 90° moves it behind the letter).
  const flapT = prog(frame, CRACK + 4, 26, ease.inOutSoft);
  const flapAngle = mix(0, 180, flapT);
  // Letter rises out, then scales up to become the title card.
  const rise = prog(frame, RISE - 10, 40, ease.inOutSoft);
  const grow = prog(frame, RISE + 14, 44, ease.out);
  const outro = prog(frame, end - 30, 30, ease.in);

  const flash = keys(frame, [CRACK - 1, CRACK + 2, CRACK + 24], [0, 1, 0], [ease.out, ease.outSoft]);
  const titleFlash = keys(frame, [TITLE - 1, TITLE + 2, TITLE + 30], [0, 0.6, 0], [ease.out, ease.outSoft]);
  const push = mix(1, 1.05, prog(frame, 0, end, ease.inOutSoft));
  const shake = frame >= CRACK && frame < CRACK + 14 ? Math.sin(frame * 2.1) * (1 - (frame - CRACK) / 14) * 10 : 0;

  const EW = 900;
  const EH = 560;
  const ex = W / 2 - EW / 2 + envX;
  const ey = H / 2 - EH / 2 + 40 + envY;

  // The letter card: inside the envelope at first, then centred and enlarged.
  const LW = 1280;
  const LH = 640;
  const startScale = (EW - 80) / LW;
  const letterScale = mix(startScale, 1, grow);
  const letterCx = mix(W / 2 + envX, W / 2, clamp(rise * 1.2));
  const letterCy = mix(ey + EH / 2 + 30, H / 2, grow) - mix(0, 260, rise) * (1 - grow);
  const hasPhoto = !!p.photo;
  const NAME = p.newsletter.length > 18 ? 104 : 132;
  const behindFlap = flapAngle > 90;
  // The letter stays tucked under the front pocket until it has risen clear of it.
  const letterTop = frame > RISE + 8;
  const envOpacity = 1 - prog(frame, RISE + 20, 30);

  const sealHalf = (dir: number) => {
    const t = prog(frame, CRACK, 30, ease.out);
    return { translate: `${dir * t * 90}px ${t * 120 + t * t * 200}px`, rotate: `${dir * t * 50}deg`, opacity: 1 - prog(frame, CRACK + 10, 24) };
  };

  const letter = (
    <div
      style={{
        position: 'absolute',
        left: letterCx - LW / 2,
        top: letterCy - LH / 2,
        width: LW,
        height: LH,
        scale: String(letterScale * (1 - outro * 0.04)),
        rotate: `${mix(0, -1.2, grow)}deg`,
        background: p.paper,
        borderRadius: 18,
        boxShadow: `0 ${mix(10, 50, grow)}px ${mix(30, 120, grow)}px rgba(0,0,0,${mix(0.25, 0.45, grow)})`,
        color: p.ink,
        overflow: 'hidden',
        opacity: 1 - outro,
        translate: `0 ${-outro * 80}px`,
      }}
    >
      {/* airmail border */}
      <div style={{ position: 'absolute', inset: 0, borderRadius: 18, padding: 18, background: `repeating-linear-gradient(-45deg, ${p.seal} 0 30px, ${p.paper} 30px 60px, ${p.accent} 60px 90px, ${p.paper} 90px 120px)` }}>
        <div style={{ width: '100%', height: '100%', borderRadius: 8, background: p.paper }} />
      </div>
      {/* content */}
      <div style={{ position: 'absolute', left: 110, top: 0, bottom: 0, width: LW - 520, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <div style={{ fontFamily: FONTS.caveat, fontWeight: 700, fontSize: 60, color: p.accent, rotate: '-2deg', transformOrigin: 'left', opacity: prog(frame, TITLE + 14, 24), translate: `${mix(-20, 0, prog(frame, TITLE + 14, 30))}px 0` }}>
          {p.issue}
        </div>
        <div style={{ position: 'relative', marginTop: 8 }}>
          {frame >= TITLE - 2 && (
            <SweepReveal frame={frame} start={TITLE} dur={34} style={{ ...displayFace(p.font), fontSize: NAME, lineHeight: 0.98, letterSpacing: '-0.035em', color: p.ink }}>
              {p.newsletter}
            </SweepReveal>
          )}
          <Glint frame={frame} start={GLINT} dur={44} style={{ position: 'absolute', inset: 0, ...displayFace(p.font), fontSize: NAME, lineHeight: 0.98, letterSpacing: '-0.035em' }}>
            {p.newsletter}
          </Glint>
        </div>
        <div style={{ fontFamily: FONTS.outfit, fontWeight: 500, fontSize: 48, marginTop: 26, opacity: prog(frame, TITLE + 26, 24), translate: `0 ${mix(20, 0, prog(frame, TITLE + 26, 30))}px` }}>
          {p.topic}
        </div>
        <div style={{ fontFamily: FONTS.outfit, fontWeight: 300, fontSize: 44, marginTop: 10, opacity: 0.75 * prog(frame, TITLE + 34, 24) }}>{p.byline}</div>
      </div>
      {/* stamp with author photo (or dusk art) */}
      <div
        style={{
          position: 'absolute',
          right: 120,
          top: 110,
          width: 260,
          height: 316,
          rotate: `${mix(12, 4, prog(frame, TITLE + 8, 30, ease.backOut))}deg`,
          scale: String(prog(frame, TITLE + 8, 26, ease.backOut)),
          filter: 'drop-shadow(0 14px 22px rgba(0,0,0,0.22))',
        }}
      >
        {/* perforated paper: holes only around the edge */}
        <svg viewBox="0 0 260 316" width={260} height={316} style={{ position: 'absolute', inset: 0 }}>
          <defs>
            <mask id="ii-perf">
              <rect width="260" height="316" fill="#fff" />
              {Array.from({ length: 14 }, (_, i) => [10 + i * 18.5, 0]).concat(Array.from({ length: 14 }, (_, i) => [10 + i * 18.5, 316]), Array.from({ length: 17 }, (_, i) => [0, 10 + i * 18.5]), Array.from({ length: 17 }, (_, i) => [260, 10 + i * 18.5])).map(([x, y], i) => (
                <circle key={i} cx={x} cy={y} r="6.5" fill="#000" />
              ))}
            </mask>
          </defs>
          <rect width="260" height="316" fill="#FFF8EE" mask="url(#ii-perf)" />
        </svg>
        <div style={{ position: 'absolute', left: 18, top: 18, right: 18, bottom: 18, overflow: 'hidden' }}>{hasPhoto ? <Img src={p.photo} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <StampArt p={p} />}</div>
      </div>
      {/* postmark ring + waves draw across the stamp's corner */}
      <svg viewBox="0 0 560 200" width={560} height={200} style={{ position: 'absolute', right: 30, top: 360, overflow: 'visible' }}>
        <g fill="none" stroke={p.seal} strokeLinecap="round" opacity={0.85}>
          <circle cx="110" cy="100" r="78" strokeWidth="7" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - prog(frame, MARK, 26, ease.inOutSoft)} />
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M200 ${62 + i * 38} q 28 -18 56 0 t 56 0 t 56 0 t 56 0 t 56 0`} strokeWidth="8" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - prog(frame, MARK + 6 + i * 4, 28, ease.inOutSoft)} />
          ))}
        </g>
        <text x="110" y="110" textAnchor="middle" fontFamily={FONTS.outfit} fontWeight={800} fontSize="21" letterSpacing="1.5" fill={p.seal} opacity={0.85 * prog(frame, MARK + 10, 20)}>
          {p.issue.split('·')[0].trim().toUpperCase().slice(0, 12)}
        </text>
      </svg>
    </div>
  );

  const flap = (
    <div style={{ position: 'absolute', left: 0, top: 0, width: EW, height: EH * 0.62, transformOrigin: '50% 0', transform: `perspective(1600px) rotateX(${flapAngle}deg)` }}>
      <svg viewBox="0 0 900 350" width={EW} height={EH * 0.62} style={{ display: 'block', overflow: 'visible' }}>
        <path d="M8 0 L892 0 L470 336 Q450 350 430 336 Z" fill={behindFlap ? shade(p.envelope, -0.25) : shade(p.envelope, 0.08)} stroke={hexA('#000000', 0.15)} strokeWidth="2" />
      </svg>
    </div>
  );

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, overflow: 'hidden' }}>
      <Backdrop
        base={p.background}
        frame={frame}
        grid={{ opacity: 0.06, size: 46, y: -frame * 0.15, color: '255,233,214' }}
        glows={[
          { x: W / 2, y: H * 0.55, size: mix(900, 1700, prog(frame, CRACK, 90)), color: hexA(p.accent, 0.4), opacity: 0.8 + 0.15 * Math.sin(frame / 40) },
          { x: W * 0.12, y: H * 0.1, size: 1200, color: hexA(p.seal, 0.35), opacity: 0.6 },
          { x: W * 0.9, y: H * 0.95, size: 1100, color: hexA(p.pop, 0.22), opacity: 0.6 },
        ]}
        grain={0}
        vignette={0.5}
      />
      <AbsoluteFill style={{ scale: String(push), translate: `${shake}px ${shake * 0.5}px` }}>
        <Dust frame={frame} width={W} height={H} count={70} color={p.pop} seed={9} speed={0.8} opacity={0.4} />
        {/* faint drifting envelopes far back */}
        {Array.from({ length: 6 }, (_, i) => {
          const r = (k: number) => rand(i * 5.3 + k);
          const x = ((r(1) * W + frame * (0.6 + r(2))) % (W + 300)) - 150;
          return <div key={i} style={{ position: 'absolute', left: x, top: r(3) * H * 0.9, width: 110, height: 72, borderRadius: 8, border: `2px solid ${hexA(p.paper, 0.12)}`, rotate: `${(r(4) - 0.5) * 30}deg` }} />;
        })}

        <Streaks frame={frame} start={CRACK} dur={40} direction="out" count={110} width={W} height={H} cx={W / 2 + envX} cy={ey + EH * 0.56} seed={5} intensity={0.9} color={p.pop} highlight="#ffffff" />

        {/* Envelope: back, (flap when behind), letter, pocket, (flap when in front), seal */}
        <div style={{ position: 'absolute', left: ex, top: ey, width: EW, height: EH, rotate: `${envRot}deg`, opacity: envOpacity }}>
          <div style={{ position: 'absolute', inset: 0, borderRadius: 16, background: shade(p.envelope, -0.3) }} />
          {behindFlap && flap}
        </div>
        {!letterTop && frame >= RISE - 12 && letter}
        {frame >= CRACK && frame < RISE - 12 && (
          <div style={{ position: 'absolute', left: ex + 40, top: ey + 30, width: EW - 80, height: EH - 60, borderRadius: 8, background: p.paper, rotate: `${envRot}deg`, opacity: 0.95 }} />
        )}
        <div style={{ position: 'absolute', left: ex, top: ey, width: EW, height: EH, rotate: `${envRot}deg`, pointerEvents: 'none', opacity: envOpacity }}>
          {/* front pocket with the classic diagonal folds */}
          <svg viewBox="0 0 900 560" width={EW} height={EH} style={{ position: 'absolute', inset: 0 }}>
            <path d="M0 16 Q0 0 16 0 L0 0 Z" fill="none" />
            <path d="M0 40 L450 330 L900 40 L900 544 Q900 560 884 560 L16 560 Q0 560 0 544 Z" fill={p.envelope} />
            <path d="M0 560 L380 290 M900 560 L520 290" stroke={hexA('#000000', 0.18)} strokeWidth="3" />
            <path d="M0 40 L450 330 L900 40" fill="none" stroke={hexA('#ffffff', 0.06)} strokeWidth="2" />
            {/* address lines + a corner stamp so the envelope reads at a glance */}
            <rect x="680" y="400" width="150" height="16" rx="8" fill={hexA(p.paper, 0.35)} />
            <rect x="620" y="440" width="210" height="16" rx="8" fill={hexA(p.paper, 0.25)} />
            <rect x="660" y="480" width="170" height="16" rx="8" fill={hexA(p.paper, 0.2)} />
          </svg>
          {!behindFlap && flap}
          {/* wax seal: whole, then two halves flying apart */}
          {frame < CRACK ? (
            <div style={{ position: 'absolute', left: EW / 2 - 62, top: EH * 0.6 - 62, width: 124, height: 124, borderRadius: '50%', background: `radial-gradient(circle at 35% 30%, ${shade(p.seal, 0.3)}, ${p.seal} 55%, ${shade(p.seal, -0.3)})`, boxShadow: `0 8px 20px rgba(0,0,0,0.35), 0 0 ${mix(0, 60, prog(frame, CRACK - 24, 24, ease.in))}px ${p.pop}`, scale: String(1 + keys(frame, [CRACK - 10, CRACK - 2], [0, 0.12], ease.in)), display: 'grid', placeItems: 'center', color: shade(p.seal, -0.4), ...displayFace(p.font), fontSize: 64 }}>
              {p.newsletter.trim().charAt(0)}
            </div>
          ) : (
            [-1, 1].map((d) => (
              <div key={d} style={{ position: 'absolute', left: EW / 2 - 62 + (d > 0 ? 62 : 0), top: EH * 0.6 - 62, width: 62, height: 124, borderRadius: d < 0 ? '62px 0 0 62px' : '0 62px 62px 0', background: p.seal, ...sealHalf(d) }} />
            ))
          )}
        </div>
        {letterTop && frame >= RISE - 12 && letter}
      </AbsoluteFill>

      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 58%, ${hexA('#ffffff', flash * 0.8)} 0%, ${hexA(p.pop, flash * 0.6)} 20%, transparent 55%)`, mixBlendMode: 'screen' }} />
      <AbsoluteFill style={{ background: `radial-gradient(circle at 40% 45%, ${hexA(p.accent, titleFlash)} 0%, transparent 50%)`, mixBlendMode: 'screen' }} />
      <FilmOverlay grain={0.06} vignette={0.45} frame={frame} />
    </AbsoluteFill>
  );
}
