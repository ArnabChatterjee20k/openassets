import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, font, image, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, Dust, FilmOverlay, Glint, SweepReveal, WordsIn, clamp, displayFace, ease, hexA, mix, prog, tempo, typed } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Webinar Lower Third',
  category: 'lower-third',
  description:
    'Speaker lower third for Doorlist Live webinars and conference talks: an ultraviolet bar wipes in, a scalloped "verified" seal stamps the headshot onto the frame, the name sweeps in in a sculpted serif and a topic chip pops on the beat. Retracts on the beat.',
  tags: ['lower third', 'speaker', 'webinar', 'name', 'conference', 'security'],
};

// 60 fps on a 120 BPM grid: 1 beat = 30 frames, 1 bar = 120 frames. 8 s.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1920, height: 1080, fps: FPS, durationInFrames: T.bars(4) };

export const schema = z.object({
  name: text('Name').default('Amara Lindqvist'),
  role: text('Role').default('Head of Agent Security, Doorlist'),
  eyebrow: text('Show line').default('Doorlist Live · Ep. 12'),
  topic: text('Topic chip (empty to hide)').default('Stopping runaway agent spend'),
  initials: text('Initials (no headshot)').default('AL'),
  headshot: image('Headshot (optional)').default(''),
  footage: image('Footage still (optional)').default(''),
  font: font('Name font').default('gloock'),
  plate: color('Name plate').default('#24003D'),
  accent: color('Seal / bar').default('#B026FF'),
  accent2: color('Underline / chip').default('#FF2E88'),
  pop: color('Live dot').default('#FFD600'),
  textColor: color('Text').default('#FBEFFF'),
  stage: color('Placeholder stage').default('#12001F'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  guest: { name: 'Tomás Okonkwo-Reyes', role: 'Staff Engineer, Ledgerline Payments', initials: 'TO', topic: 'Scoped keys in production' },
  acid: { plate: '#1A1A1A', accent: '#C6FF00', accent2: '#FF00E5', pop: '#00F0FF', textColor: '#F0FFE0', stage: '#0B0B0B', font: 'syne' },
  'ink-gold': { plate: '#1C1C20', accent: '#C9A45C', accent2: '#E5487A', pop: '#E8D9B5', textColor: '#F3EDE2', stage: '#0D0D0F', font: 'bodoni' },
  'no-topic': { topic: '' },
};

type P = z.infer<typeof schema>;

/** Scalloped seal path in a 200 box. */
const SEAL = Array.from({ length: 241 }, (_, i) => {
  const a = (i / 240) * Math.PI * 2;
  const r = 94 + 5 * Math.cos(a * 14);
  return `${i ? 'L' : 'M'}${(100 + Math.cos(a) * r).toFixed(2)} ${(100 + Math.sin(a) * r).toFixed(2)}`;
}).join('') + 'Z';

export default function WebinarLowerThird(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();

  // Beat map: 0 bar wipes · beat 1 seal stamps · beat 2 plate + name · beat 3 role + show line · bar 2 chip · bar 3 glint · bar 4 beat 1 exit.
  const OUT = T.bars(3) + T.beats(1);
  const exit = (k: number) => prog(frame, OUT + k * 5, 24, ease.in);

  const X = 140;
  const R = 118; // seal radius
  const cx = X + R;
  const cy = H - 315;
  const nameSize = p.name.length > 18 ? 84 : 100;
  const plateLeft = cx + R * 0.55;
  const plateW = Math.min(1240, R + 160 + Math.max(p.name.length * nameSize * 0.5, p.role.length * 25, 520));
  const plateH = 250;
  const plateTop = cy - plateH / 2;

  // Seal stamp: drops from 1.5x with a twist, overshoots, ring shockwave on contact.
  const stamp = prog(frame, T.beat, 18, ease.backOut);
  const stampOut = exit(3);
  const sealScale = mix(1.6, 1, stamp) * (1 - stampOut);
  const sealOn = frame >= T.beat - 2;
  const ring = prog(frame, T.beat + 8, 40, ease.out);
  const ringText = frame * 0.25;

  // Plate: clip-wipe out of the seal.
  const plateIn = prog(frame, T.beats(2) - 4, 30, ease.out) * (1 - exit(1));
  const barIn = prog(frame, 0, 24, ease.out) * (1 - exit(4));
  const under = prog(frame, T.beats(2) + 18, 34, ease.inOutSoft) * (1 - exit(0));
  const chipT = prog(frame, T.bars(1), 22, ease.backOut) * (1 - exit(0));
  const textOut = exit(0);
  const showLine = typed(frame, T.beats(3), FPS, 34, p.eyebrow.toUpperCase());
  const scan = ((frame - T.bars(1)) % T.bars(1)) / T.bars(1);
  const live = 0.5 + 0.5 * Math.sin(frame / 9);

  const hasFootage = !!p.footage;

  return (
    <AbsoluteFill style={{ backgroundColor: p.stage, color: p.textColor, fontFamily: FONTS.syne }}>
      {hasFootage ? (
        <Img src={p.footage} style={{ position: 'absolute', inset: 0, width: W, height: H, objectFit: 'cover', scale: String(mix(1.02, 1.06, frame / video.durationInFrames)) }} />
      ) : (
        <Backdrop
          base={p.stage}
          frame={frame}
          grid={{ opacity: 0.05, size: 40, y: -frame * 0.12 }}
          lift={hexA(p.accent, 0.1)}
          glows={[
            { x: W * 0.72, y: H * 0.3, size: 1500, color: hexA(p.accent, 0.4), opacity: 0.7 + 0.15 * Math.sin(frame / 40) },
            { x: W * 0.18, y: H * 0.95, size: 1200, color: hexA(p.accent2, 0.3), opacity: 0.6 },
          ]}
          grain={0}
          vignette={0.5}
        />
      )}
      {/* placeholder stage: club light cones and a soft stage-floor line, so the template previews well without footage */}
      {!hasFootage &&
        [0.58, 0.76, 0.92].map((k, i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: W * k - 260,
              top: -120,
              width: 520,
              height: H * 1.15,
              background: `linear-gradient(180deg, ${hexA(i === 1 ? p.accent2 : p.accent, 0.28)}, transparent 80%)`,
              clipPath: 'polygon(46% 0, 54% 0, 100% 100%, 0 100%)',
              rotate: `${(i - 1) * 14 + Math.sin(frame / 50 + i) * 3}deg`,
              transformOrigin: '50% 0',
              mixBlendMode: 'screen',
              filter: 'blur(18px)',
            }}
          />
        ))}
      {!hasFootage && <Dust frame={frame} width={W} height={H} count={40} color={p.accent} seed={4} speed={0.6} opacity={0.35} />}

      {/* legibility gradient behind the block */}
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 560, background: `linear-gradient(180deg, transparent, ${hexA('#05000A', 0.55)})`, opacity: Math.max(plateIn, barIn) }} />

      {/* ultraviolet bar: runs from the left edge into the seal */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: cy - 5,
          width: cx * barIn,
          height: 10,
          background: `linear-gradient(90deg, transparent, ${p.accent})`,
          boxShadow: `0 0 24px ${hexA(p.accent, 0.7)}`,
        }}
      />

      {/* name plate */}
      <div
        style={{
          position: 'absolute',
          left: plateLeft,
          top: plateTop,
          width: plateW,
          height: plateH,
          borderRadius: `0 ${plateH / 2}px ${plateH / 2}px 0`,
          background: `linear-gradient(100deg, ${hexA(p.plate, 0.96)} 0%, ${hexA(p.plate, 0.9)} 70%, ${hexA(p.plate, 0.7)} 100%)`,
          border: `1px solid ${hexA(p.textColor, 0.12)}`,
          boxShadow: `0 30px 80px ${hexA('#000000', 0.45)}, 0 0 60px ${hexA(p.accent, 0.18)}, inset 0 1px 0 ${hexA('#ffffff', 0.08)}`,
          clipPath: `inset(0 ${(1 - plateIn) * 100}% 0 0 round 0 ${plateH / 2}px ${plateH / 2}px 0)`,
          overflow: 'hidden',
        }}
      >
        {/* scanline sweeping across the plate once per bar during the hold */}
        {frame > T.bars(1) && frame < OUT && (
          <div style={{ position: 'absolute', top: 0, bottom: 0, left: mix(-200, plateW + 200, ease.inOut(scan)), width: 160, background: `linear-gradient(90deg, transparent, ${hexA(p.accent, 0.22)}, transparent)` }} />
        )}
      </div>

      {/* text inside the plate */}
      <div style={{ position: 'absolute', left: plateLeft + R * 0.62, top: plateTop + 28, width: plateW - R, opacity: 1 - textOut, translate: `${-textOut * 30}px 0` }}>
        <div style={{ fontFamily: FONTS.spacemono, fontSize: 26, letterSpacing: '0.28em', color: p.accent, display: 'flex', alignItems: 'center', gap: 14, height: 32 }}>
          {frame >= T.beats(3) && <span style={{ width: 12, height: 12, borderRadius: '50%', background: p.pop, boxShadow: `0 0 ${10 + live * 10}px ${p.pop}`, opacity: 0.6 + live * 0.4 }} />}
          <span style={{ filter: `brightness(1.35)` }}>{showLine}</span>
        </div>
        <div style={{ position: 'relative', height: nameSize * 1.05, marginTop: 4 }}>
          {frame >= T.beats(2) && (
            <>
              <SweepReveal frame={frame} start={T.beats(2) + 2} dur={30} blur={14} style={{ position: 'absolute', left: 0, top: 0, ...displayFace(p.font), fontSize: nameSize, lineHeight: 1, letterSpacing: '-0.03em', whiteSpace: 'nowrap', color: p.textColor }}>
                {p.name}
              </SweepReveal>
              <Glint frame={frame} start={T.bars(2)} dur={44} style={{ position: 'absolute', left: 0, top: 0, ...displayFace(p.font), fontSize: nameSize, lineHeight: 1, letterSpacing: '-0.03em', whiteSpace: 'nowrap' }}>
                {p.name}
              </Glint>
            </>
          )}
        </div>
        <div style={{ height: 3, width: 220, marginTop: 6, background: `linear-gradient(90deg, ${p.accent2}, transparent)`, scale: `${under} 1`, transformOrigin: '0 50%' }} />
        <WordsIn text={p.role} frame={frame} start={T.beats(3)} stagger={3} style={{ marginTop: 10, fontSize: 44, fontWeight: 700, opacity: 0.9, letterSpacing: '-0.01em' }} />
      </div>

      {/* topic chip, hangs below the plate's right end */}
      {p.topic && (
        <div
          style={{
            position: 'absolute',
            left: plateLeft + R * 0.62,
            top: plateTop + plateH + 18,
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            padding: '12px 24px',
            borderRadius: 999,
            fontFamily: FONTS.spacemono,
            fontSize: 30,
            letterSpacing: '0.04em',
            color: p.textColor,
            background: hexA(p.accent2, 0.9),
            boxShadow: `0 10px 40px ${hexA(p.accent2, 0.45)}`,
            scale: String(Math.max(0, chipT)),
            transformOrigin: '0 50%',
            opacity: clamp(chipT * 2),
            whiteSpace: 'nowrap',
          }}
        >
          <span style={{ fontWeight: 700, letterSpacing: '0.2em', fontSize: 24 }}>TOPIC</span>
          <span style={{ width: 2, height: 26, background: hexA(p.textColor, 0.5) }} />
          {p.topic}
        </div>
      )}

      {/* the seal: scalloped badge holding the headshot or initials */}
      {sealOn && (
        <>
          <svg style={{ position: 'absolute', inset: 0 }} width={W} height={H}>
            <circle cx={cx} cy={cy} r={R * 1.05 + ring * 190} fill="none" stroke={p.accent} strokeWidth={mix(8, 0.5, ring)} opacity={frame >= T.beat + 8 ? (1 - ring) * 0.8 : 0} />
          </svg>
          <div
            style={{
              position: 'absolute',
              left: cx - R,
              top: cy - R,
              width: R * 2,
              height: R * 2,
              scale: String(sealScale),
              rotate: `${mix(-25, 0, stamp) + (stampOut > 0 ? stampOut * 30 : 0)}deg`,
              opacity: clamp(stamp * 3) * (1 - stampOut),
              filter: `drop-shadow(0 18px 30px ${hexA('#000000', 0.5)}) drop-shadow(0 0 ${30 + 10 * Math.sin(frame / 20)}px ${hexA(p.accent, 0.6)})`,
            }}
          >
            <svg viewBox="0 0 200 200" width={R * 2} height={R * 2} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
              <defs>
                <radialGradient id="wlt-shine" cx="0.3" cy="0.25" r="0.9">
                  <stop offset="0" stopColor="#ffffff" stopOpacity="0.5" />
                  <stop offset="0.55" stopColor="#ffffff" stopOpacity="0" />
                </radialGradient>
                <path id="wlt-ring" d="M100 100 m-82 0 a82 82 0 1 1 164 0 a82 82 0 1 1 -164 0" />
              </defs>
              <path d={SEAL} fill={p.accent} />
              <path d={SEAL} fill="url(#wlt-shine)" />
              <g transform={`rotate(${ringText} 100 100)`}>
                <text fontFamily={FONTS.spacemono} fontSize="11" fontWeight={700} letterSpacing="2.6" fill={p.stage}>
                  <textPath href="#wlt-ring">VERIFIED SPEAKER · DOORLIST LIVE · VERIFIED ·</textPath>
                </text>
              </g>
            </svg>
            <div
              style={{
                position: 'absolute',
                left: R * 0.3,
                top: R * 0.3,
                width: R * 1.4,
                height: R * 1.4,
                borderRadius: '50%',
                overflow: 'hidden',
                background: `radial-gradient(circle at 35% 30%, ${p.plate}, ${p.stage})`,
                border: `3px solid ${p.stage}`,
                display: 'grid',
                placeItems: 'center',
              }}
            >
              {p.headshot ? (
                <Img src={p.headshot} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <span style={{ ...displayFace(p.font), fontSize: R * 0.62, letterSpacing: '-0.04em', color: p.textColor, marginTop: -R * 0.04 }}>{p.initials}</span>
              )}
            </div>
          </div>
        </>
      )}

      <FilmOverlay grain={0.05} vignette={hasFootage ? 0.2 : 0.35} frame={frame} />
    </AbsoluteFill>
  );
}
