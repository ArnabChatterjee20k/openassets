import type { CSSProperties } from 'react';
import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, font, image, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, Dust, FilmOverlay, Glint, Streaks, SweepReveal, WordsIn, clamp, displayFace, ease, gradientText, hexA, keys, mix, prog, rand, tempo, typed } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Feature Announcement',
  category: 'announcement',
  description:
    'HUD brackets lock onto a document, a scan line reads it, the signature traces itself and the seal slams down on the beat; then the headline, three feature chips and the CTA land. For announcing a new product feature.',
  tags: ['announcement', 'feature', 'legal', 'hud', 'document', 'saas'],
};

// 60 fps on a 120 BPM grid: 1 beat = 30 frames, 1 bar = 120 frames. 4 bars = 8 s.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1920, height: 1080, fps: FPS, durationInFrames: T.bars(4) };

export const schema = z.object({
  eyebrow: text().default('new in sigil'),
  headline: text().default('Apostille, now online.'),
  tagline: textarea().default('Legalise notarised documents for use abroad, without the embassy queue.'),
  chip1: text('Feature 1').default('Valid in 120+ countries'),
  chip2: text('Feature 2').default('Issued in 24 h'),
  chip3: text('Feature 3').default('€39 per document'),
  cta: text('Call to action').default('sigil.app/apostille'),
  docTitle: text('Document title').default('Birth Certificate'),
  signer: text('Signer name').default('Marco Bellini'),
  docImage: image('Document page (optional)').default(''),
  font: font('Headline font').default('chakra'),
  background: color().default('#0D1B1E'),
  surface: color('Panels').default('#16302F'),
  accent: color().default('#D4FF3A'),
  accent2: color('HUD lines').default('#3FA7A0'),
  pop: color('Live dot').default('#FF5A36'),
  textColor: color('Text').default('#EAF4EF'),
  paper: color('Paper').default('#EAF4EF'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  blueprint: { background: '#0F3B8C', surface: '#134AA8', accent: '#FFDD00', accent2: '#7FB2FF', textColor: '#EAF2FF' },
  'ink-gold': { font: 'bodoni', headline: 'Sealed for the world.', background: '#0D0D0F', surface: '#1C1C20', accent: '#C9A45C', accent2: '#6E6A62', textColor: '#F3EDE2', paper: '#F3EDE2', pop: '#E8D9B5' },
  lava: { background: '#1A0A06', surface: '#2E120B', accent: '#FF4D00', accent2: '#FFB000', textColor: '#FFEDE0', pop: '#FF2E63', headline: 'E-sign, now in 30 s.', eyebrow: 'just shipped', chip1: 'Qualified eIDAS signature', chip2: 'Audit trail included', chip3: 'Free on every plan', cta: 'sigil.app/sign' },
  minimal: { chip1: '', chip2: '', chip3: '', tagline: '' },
};

type P = z.infer<typeof schema>;

// Beat map.
const LOCK = 8; // brackets close in
const SCAN = T.beats(1.5);
const SIGN = T.bars(1); // bar 2 downbeat: signature traces
const HIT = T.bars(1) + T.beats(2); // bar 2 beat 3: the seal slams
const MOVE = HIT + 24; // document slides right
const TITLE = T.bars(2); // bar 3 downbeat
const CTA = T.bars(3); // bar 4 downbeat
const END = T.bars(4);

const DOC_H = 640;
const DOC_W = DOC_H * 0.74;

function Seal({ size, p }: { size: number; p: P }) {
  const ink = p.accent2;
  return (
    <svg width={size} height={size} viewBox="-100 -100 200 200" style={{ overflow: 'visible' }}>
      <defs>
        <path id="fa-ring" d="M0,-80 A80,80 0 1 1 -0.01,-80" />
      </defs>
      <circle r="98" fill={p.paper} stroke={ink} strokeWidth="2.5" />
      <circle r="90" fill="none" stroke={ink} strokeWidth="1" />
      <text fontFamily={FONTS.majormono} fontSize="11.5" letterSpacing="3.2" fill={ink}>
        <textPath href="#fa-ring">sigil · notarised · sigil · notarised ·</textPath>
      </text>
      <g fill="none" stroke={ink} strokeWidth="0.8">
        {Array.from({ length: 18 }, (_, i) => (
          <ellipse key={i} rx="64" ry="22" transform={`rotate(${i * 10})`} />
        ))}
        {Array.from({ length: 12 }, (_, i) => (
          <ellipse key={`b${i}`} rx="40" ry="16" transform={`rotate(${i * 15 + 7})`} />
        ))}
      </g>
      <circle r="27" fill={p.accent} stroke={p.background} strokeWidth="2" />
      <path d="M-12,1 L-3,10 L13,-9" fill="none" stroke={p.background} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** The document, drawn in its own 100-unit space (u = DOC_H / 100). */
function Doc({ frame, p }: { frame: number; p: P }) {
  const u = DOC_H / 100;
  const ink = '#16302F';
  const line = (top: number, width: number, i: number) => {
    const t = prog(frame, 14 + i * 3, 20);
    return <div key={i} style={{ position: 'absolute', left: 9 * u, top: top * u, width: width * u * t, height: 1.6 * u, borderRadius: u, background: hexA(ink, 0.26) }} />;
  };
  const scanT = prog(frame, SCAN, T.beats(2.4), ease.inOutSoft);
  const scanO = keys(frame, [SCAN, SCAN + 8, SCAN + T.beats(2.2), SCAN + T.beats(2.6)], [0, 1, 1, 0]);
  const sign = prog(frame, SIGN, T.beats(1.6), ease.inOutSoft);
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        borderRadius: 1.6 * u,
        background: `linear-gradient(165deg, ${p.paper} 0%, ${p.paper} 62%, ${hexA(p.accent2, 0.2)} 140%)`,
        boxShadow: `0 ${4 * u}px ${12 * u}px rgba(0,0,0,0.5), 0 0 0 1px ${hexA('#ffffff', 0.25)} inset`,
        overflow: 'hidden',
      }}
    >
      <div style={{ position: 'absolute', left: 9 * u, top: 7.5 * u, fontFamily: FONTS.majormono, fontSize: 2.6 * u, letterSpacing: '0.2em', color: hexA(ink, 0.6) }}>doc · 7f3a-92c1</div>
      <div style={{ position: 'absolute', left: 9 * u, top: 12 * u, width: 56 * u, ...displayFace('chakra'), fontSize: (p.docTitle.length > 16 ? 4.4 : 5.6) * u, lineHeight: 1, textTransform: 'uppercase', color: ink, whiteSpace: 'nowrap', overflow: 'hidden' }}>
        {p.docTitle}
      </div>
      {p.docImage ? (
        <Img src={p.docImage} style={{ position: 'absolute', left: 9 * u, top: 21 * u, width: 56 * u, height: 34 * u, objectFit: 'cover', borderRadius: u }} />
      ) : (
        [25, 30, 35, 40, 48, 53].map((top, i) => line(top, [54, 48, 52, 34, 50, 44][i], i))
      )}
      <svg viewBox="0 0 100 40" style={{ position: 'absolute', left: 8 * u, top: 60 * u, width: 40 * u, height: 16 * u, overflow: 'visible' }}>
        <path
          d="M4 30 C 8 12, 14 4, 18 8 S 12 34, 8 36 C 16 26, 24 14, 30 16 S 26 30, 32 28 S 40 14, 46 18 S 44 30, 52 26 S 62 12, 66 20 S 70 30, 78 24 S 92 18, 98 20"
          fill="none"
          stroke={ink}
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength={1}
          strokeDasharray="1 1"
          strokeDashoffset={1 - sign}
        />
      </svg>
      {/* pen tip glow riding the signature */}
      {sign > 0 && sign < 1 && <div style={{ position: 'absolute', left: (8 + 40 * sign) * u - 10, top: 68 * u - 10, width: 20, height: 20, borderRadius: '50%', background: p.accent, boxShadow: `0 0 30px ${p.accent}` }} />}
      <div style={{ position: 'absolute', left: 9 * u, top: 77 * u, width: 40 * u * prog(frame, SIGN - 10, 24), height: 0.8 * u, background: p.accent2 }} />
      <div style={{ position: 'absolute', left: 9 * u, top: 79.5 * u, fontFamily: FONTS.majormono, fontSize: 2.4 * u, letterSpacing: '0.12em', color: hexA(ink, 0.7), whiteSpace: 'nowrap', opacity: prog(frame, SIGN + 30, 20) }}>
        {p.signer.toLowerCase()}
      </div>
      {/* scan beam */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: (mix(-14, 92, scanT) - 14) * u, height: 14 * u, opacity: scanO, background: `linear-gradient(180deg, transparent, ${hexA(p.accent, 0.3)} 85%, ${hexA(p.accent, 0.9)} 100%)` }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: mix(-14, 92, scanT) * u, height: 3, opacity: scanO, background: p.accent, boxShadow: `0 0 ${2 * u}px ${p.accent}` }} />
    </div>
  );
}

function Chip({ label, frame, at, p, style }: { label: string; frame: number; at: number; p: P; style: CSSProperties }) {
  if (!label) return null;
  const t = prog(frame, at, 22, ease.out);
  const c = 18;
  return (
    <div
      style={{
        position: 'absolute',
        display: 'flex',
        alignItems: 'center',
        gap: 18,
        padding: '18px 30px 18px 26px',
        clipPath: `polygon(${c}px 0, 100% 0, 100% calc(100% - ${c}px), calc(100% - ${c}px) 100%, 0 100%, 0 ${c}px)`,
        ...displayFace('chakra'),
        fontSize: 40,
        letterSpacing: '0.03em',
        textTransform: 'uppercase',
        whiteSpace: 'nowrap',
        color: p.textColor,
        background: hexA(p.surface, 0.95),
        borderLeft: `6px solid ${p.accent}`,
        boxShadow: '0 30px 60px rgba(0,0,0,0.4)',
        opacity: clamp(t * 1.5),
        translate: `0 ${(1 - t) * 36}px`,
        filter: t < 1 ? `blur(${(1 - t) * 10}px)` : undefined,
        ...style,
      }}
    >
      <span style={{ width: 16, height: 16, background: p.accent, rotate: '45deg', boxShadow: `0 0 16px ${p.accent}` }} />
      {label}
    </div>
  );
}

export default function FeatureAnnouncement(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();

  const move = prog(frame, MOVE, 40, ease.inOut);
  const docX = mix(W / 2, 1400, move);
  const docY = H / 2;
  const docScale = mix(1.14, 0.88, move);
  const enter = prog(frame, 0, 34, ease.out);
  const slam = prog(frame, HIT - 12, 12, ease.in);
  const flash = keys(frame, [HIT - 1, HIT + 2, HIT + 28], [0, 1, 0], [ease.out, ease.outSoft]);
  const shock = prog(frame, HIT, 54, ease.out);
  const shakeK = frame >= HIT ? Math.exp(-(frame - HIT) / 6) : 0;
  const shake = { x: (rand(frame * 1.7) - 0.5) * 26 * shakeK, y: (rand(frame * 3.1 + 9) - 0.5) * 26 * shakeK };
  const push = mix(1, 1.04, prog(frame, 0, END, ease.inOutSoft));
  const outro = prog(frame, END - 30, 30, ease.inOut);

  // Seal position on screen (for streaks + rings), before the move.
  const sealLocal = { x: DOC_W * 0.76 - DOC_W / 2, y: DOC_H * 0.8 - DOC_H / 2 };
  const sealX = docX + sealLocal.x * docScale;
  const sealY = docY + sealLocal.y * docScale;

  const lockOff = mix(120, 26, prog(frame, LOCK, 36, ease.out));
  const lockO = prog(frame, LOCK, 16);
  const bracket = (sx: number, sy: number) => {
    const len = 70;
    const t = 7;
    return (
      <div
        key={`${sx}${sy}`}
        style={{
          position: 'absolute',
          width: len,
          height: len,
          left: sx < 0 ? -lockOff : undefined,
          right: sx > 0 ? -lockOff : undefined,
          top: sy < 0 ? -lockOff : undefined,
          bottom: sy > 0 ? -lockOff : undefined,
          borderLeft: sx < 0 ? `${t}px solid ${p.accent}` : undefined,
          borderRight: sx > 0 ? `${t}px solid ${p.accent}` : undefined,
          borderTop: sy < 0 ? `${t}px solid ${p.accent}` : undefined,
          borderBottom: sy > 0 ? `${t}px solid ${p.accent}` : undefined,
          opacity: lockO,
          filter: `drop-shadow(0 0 10px ${hexA(p.accent, 0.7)})`,
        }}
      />
    );
  };

  const titleLen = p.headline.length;
  const TITLE_SIZE = titleLen > 24 ? 104 : 124;
  const gradient = `linear-gradient(160deg, ${p.textColor} 0%, ${p.textColor} 55%, ${p.accent} 140%)`;
  const titleStyle: CSSProperties = {
    position: 'absolute',
    left: 140,
    top: 292,
    width: 900,
    ...displayFace(p.font),
    fontSize: TITLE_SIZE,
    lineHeight: 0.94,
    letterSpacing: p.font === 'chakra' ? '-0.02em' : '-0.01em',
    textTransform: p.font === 'chakra' ? 'uppercase' : undefined,
  };
  const headline = p.headline.replace(/ (\S+) (\S+)$/, ' $1\u00A0$2');
  const secs = Math.floor(frame / FPS);
  const ff = String(frame % FPS).padStart(2, '0');

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, color: p.textColor, fontFamily: FONTS.sora }}>
      <Backdrop
        base={p.background}
        frame={frame}
        grid={{ opacity: 0.08, size: 44, y: -frame * 0.15, color: '234,244,239' }}
        glows={[
          { x: docX, y: docY, size: 1300, color: hexA(p.accent2, 0.4), opacity: 0.75 + 0.15 * Math.sin(frame / 40) },
          { x: sealX, y: sealY, size: mix(400, 1100, shock), color: hexA(p.accent, 0.35), opacity: frame >= HIT ? 0.9 * (1 - shock * 0.5) : 0 },
          { x: 200, y: 1000, size: 1200, color: hexA(p.accent2, 0.22), opacity: 0.6 },
        ]}
        grain={0}
        vignette={0.5}
      />

      <AbsoluteFill style={{ scale: String(push), translate: `${shake.x}px ${shake.y}px`, opacity: 1 - outro, filter: outro > 0 ? `blur(${outro * 12}px)` : undefined }}>
        <Dust frame={frame} width={W} height={H} count={60} color={p.accent} seed={7} opacity={0.35} />

        {/* HUD crosshair + orbit ring around the document */}
        <svg style={{ position: 'absolute', inset: 0 }} width={W} height={H}>
          <line x1={docX} y1={0} x2={docX} y2={H} stroke={hexA(p.accent2, 0.28 * enter)} strokeDasharray="2 10" />
          <line x1={0} y1={docY} x2={W} y2={docY} stroke={hexA(p.accent2, 0.28 * enter)} strokeDasharray="2 10" />
          <circle cx={docX} cy={docY} r={DOC_H * 0.66 * docScale} fill="none" stroke={hexA(p.accent2, 0.3)} strokeWidth={1.5} strokeDasharray={`${prog(frame, 0, 60) * 2600} 4000`} transform={`rotate(${frame * 0.15 - 90} ${docX} ${docY})`} />
          {/* impact rings start outside the seal */}
          {frame >= HIT && (
            <>
              <circle cx={sealX} cy={sealY} r={110 + shock * 900} fill="none" stroke={p.accent} strokeWidth={mix(10, 1, shock)} opacity={(1 - shock) * 0.85} />
              <circle cx={sealX} cy={sealY} r={110 + prog(frame, HIT + 5, 60) * 600} fill="none" stroke="#ffffff" strokeWidth={2} opacity={(1 - prog(frame, HIT + 5, 60)) * 0.5} />
            </>
          )}
        </svg>
        <Streaks frame={frame} start={HIT - T.beats(2)} dur={T.beats(2)} direction="in" count={120} width={W} height={H} cx={sealX} cy={sealY} seed={4} intensity={0.7} color={p.accent} highlight="#ffffff" />
        <Streaks frame={frame} start={HIT} dur={44} direction="out" count={160} width={W} height={H} cx={sealX} cy={sealY} seed={12} intensity={1.1} color={p.accent} highlight="#ffffff" />

        {/* Document in lock-on brackets */}
        <div
          style={{
            position: 'absolute',
            left: docX - DOC_W / 2,
            top: docY - DOC_H / 2,
            width: DOC_W,
            height: DOC_H,
            scale: String(docScale * mix(0.92, 1, enter)),
            rotate: `${mix(-8, -3, enter)}deg`,
            opacity: clamp(enter * 1.4),
            translate: `0 ${(1 - enter) * 80 + Math.sin(frame / 34) * 5}px`,
          }}
        >
          <Doc frame={frame} p={p} />
          <div style={{ position: 'absolute', left: DOC_W * 0.76 - 96, top: DOC_H * 0.8 - 96, width: 192, height: 192, opacity: clamp(slam * 3), scale: String(mix(2.4, 1, slam)) }}>
            <Seal size={192} p={p} />
          </div>
          {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy]) => bracket(sx, sy))}
          <div style={{ position: 'absolute', left: -lockOff, top: -lockOff - 52, fontFamily: FONTS.majormono, fontSize: 26, letterSpacing: '0.2em', color: p.accent, opacity: prog(frame, LOCK + 30, 14), whiteSpace: 'nowrap' }}>
            {frame < HIT ? 'locked · scanning' : 'sealed · verified'}
          </div>
        </div>

        {/* Eyebrow: typed on, top-left */}
        <div style={{ position: 'absolute', left: 140, top: 210, display: 'flex', alignItems: 'center', gap: 18, fontFamily: FONTS.majormono, fontSize: 34, letterSpacing: '0.26em', color: p.accent }}>
          <span style={{ width: 16, height: 16, borderRadius: '50%', background: p.pop, boxShadow: `0 0 18px ${p.pop}`, opacity: 0.5 + 0.5 * Math.round((Math.sin(frame / 9) + 1) / 2) }} />
          {typed(frame, 16, FPS, 18, p.eyebrow)}
        </div>

        {/* Headline (bar 3), glint on bar 4 beat 3 */}
        {frame >= TITLE - 4 && (
          <>
            <SweepReveal frame={frame} start={TITLE} dur={34} style={titleStyle}>
              <span style={gradientText(gradient, TITLE_SIZE)}>{headline}</span>
            </SweepReveal>
            <Glint frame={frame} start={CTA + T.beats(2)} dur={44} style={titleStyle}>
              {headline}
            </Glint>
          </>
        )}
        {p.tagline && (
          <WordsIn
            text={p.tagline}
            frame={frame}
            start={TITLE + 18}
            stagger={3}
            style={{ position: 'absolute', left: 140, top: 292 + TITLE_SIZE * 2 + 30, width: 860, fontSize: 44, lineHeight: 1.35, opacity: 0.85 }}
          />
        )}

        {/* Feature chips around the document, one per beat */}
        <Chip label={p.chip1} frame={frame} at={TITLE + T.beats(1)} p={p} style={{ left: 1400 - DOC_W * 0.88 * 0.72, top: docY - DOC_H * 0.88 * 0.34 }} />
        <Chip label={p.chip2} frame={frame} at={TITLE + T.beats(2)} p={p} style={{ right: W - (1400 + DOC_W * 0.88 * 0.7), top: docY - DOC_H * 0.88 * 0.04 }} />
        <Chip label={p.chip3} frame={frame} at={TITLE + T.beats(3)} p={p} style={{ left: 1400 - DOC_W * 0.88 * 0.5, top: docY + DOC_H * 0.88 * 0.5 + 52 }} />

        {/* CTA on the bar-4 downbeat */}
        <div
          style={{
            position: 'absolute',
            left: 140,
            top: 292 + TITLE_SIZE * 2 + (p.tagline ? 190 : 50),
            padding: '24px 40px',
            clipPath: 'polygon(20px 0, 100% 0, 100% calc(100% - 20px), calc(100% - 20px) 100%, 0 100%, 0 20px)',
            ...displayFace('chakra'),
            fontSize: 44,
            letterSpacing: '0.03em',
            color: p.background,
            background: p.accent,
            whiteSpace: 'nowrap',
            scale: String(prog(frame, CTA, 24, ease.backOut)),
            transformOrigin: 'left center',
            opacity: clamp(prog(frame, CTA, 8)),
          }}
        >
          {p.cta} →
        </div>

        {/* REC timecode readout */}
        <div style={{ position: 'absolute', left: 140, bottom: 90, display: 'flex', gap: 16, alignItems: 'center', fontFamily: FONTS.majormono, fontSize: 24, letterSpacing: '0.2em', color: hexA(p.textColor, 0.6), opacity: enter }}>
          <span style={{ width: 12, height: 12, borderRadius: '50%', background: p.pop }} />
          rec 00:0{secs}:{ff} · session 4471
        </div>
      </AbsoluteFill>

      <AbsoluteFill style={{ background: `radial-gradient(circle at ${(sealX / W) * 100}% ${(sealY / H) * 100}%, ${hexA('#ffffff', flash * 0.9)} 0%, ${hexA(p.accent, flash * 0.5)} 20%, transparent 55%)`, mixBlendMode: 'screen' }} />
      <FilmOverlay grain={0.06} vignette={0.45} frame={frame} />
    </AbsoluteFill>
  );
}
