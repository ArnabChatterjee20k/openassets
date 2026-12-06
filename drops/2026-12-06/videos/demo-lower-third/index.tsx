import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, font, image, text, toggle } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, Dust, FilmOverlay, Glint, SweepReveal, clamp, displayFace, ease, hexA, mix, prog, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Demo Lower Third',
  category: 'lower-third',
  description:
    'Lower third for Lull demo videos and interviews: a cherry rule draws in, a blinking-colon badge (or headshot) pops, the name sweeps in in editorial italic, then role and a live tag. Retracts cleanly on bar 4.',
  tags: ['lower third', 'name', 'interview', 'demo', 'title', 'lull'],
};

// 60 fps on a 120 BPM grid: 1 beat = 30 frames, 1 bar = 120 frames. 8 s.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1920, height: 1080, fps: FPS, durationInFrames: T.bars(4) };

export const schema = z.object({
  name: text('Name').default('Maya Okafor'),
  role: text('Role').default('Head of Product, Lull'),
  tag: text('Tag (empty to hide)').default('Live demo · Alarms 2.0'),
  font: font('Name font').default('instrument'),
  accent: color('Accent / LED').default('#E3173E'),
  textColor: color('Text').default('#FFE8E0'),
  surface: color('Badge').default('#3F1019'),
  background: color('Sample background').default('#2A0A10'),
  glow: color('Lamp glow').default('#F5C6AA'),
  pop: color('Tag dot').default('#F7B32B'),
  headshot: image('Headshot (optional)').default(''),
  footage: image('Footage still (optional, preview only)').default(''),
  scrim: toggle('Legibility scrim').default(true),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  founder: { name: 'Jonas Lindqvist', role: 'Co-founder & CEO, Lull', tag: 'Founder interview' },
  'ink-gold': { accent: '#C9A45C', textColor: '#F3EDE2', surface: '#1C1C20', background: '#0D0D0F', glow: '#6E6A62', pop: '#E8D9B5', font: 'bodoni' },
  'deep-sea': { accent: '#2EF2C4', textColor: '#E6FFFA', surface: '#06303F', background: '#021B26', glow: '#1B7FA6', pop: '#FF7A59', name: 'Priya Raman', role: 'Android Engineer, Lull', tag: 'Under the hood' },
};

type P = z.infer<typeof schema>;

// Timeline (frames)
const RULE = T.beats(1); // rule draws + badge pops
const NAME = T.beats(2);
const ROLE = T.beats(3);
const TAG = T.beats(4);
const GLINT = T.bars(2) + T.beats(2);
const OUT = T.bars(3); // exit begins on bar 4

export default function DemoLowerThird(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();

  const L = 132; // safe left
  const base = H - 150; // baseline of the stack
  const badge = 156;
  const textX = L + badge + 44;
  const NAMESIZE = p.name.length > 18 ? 96 : 118;

  const out = (d: number, dur = 22) => prog(frame, OUT + d, dur, ease.in);
  const badgeIn = prog(frame, RULE, 26, ease.backOut);
  const badgeOut = out(36, 24);
  const ruleIn = prog(frame, RULE, 40, ease.inOutSoft);
  const ruleOut = out(26, 30);
  const ruleW = 960 * ruleIn * (1 - ruleOut);
  const nameOut = out(12);
  const roleIn = prog(frame, ROLE, 26);
  const roleOut = out(6);
  const tagIn = prog(frame, TAG, 22, ease.backOut);
  const tagOut = out(0, 18);
  // The colon blinks once a second (on 30 frames, off 30), the motif of the kit.
  const colonOn = Math.floor(frame / 30) % 2 === 0 ? 1 : 0.18;
  const nameBlock = {
    position: 'absolute' as const,
    left: textX,
    top: base - 210,
    ...displayFace(p.font, { italic: true, weight: 400 }),
    fontSize: NAMESIZE,
    lineHeight: 1.05,
    letterSpacing: '-0.015em',
    whiteSpace: 'nowrap' as const,
    color: p.textColor,
    paddingBottom: 12,
  };

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, color: p.textColor, fontFamily: FONTS.familjen }}>
      {/* Sample "footage": an out-of-focus bedroom at night, or the user's still */}
      {p.footage ? (
        <Img src={p.footage} style={{ position: 'absolute', inset: 0, width: W, height: H, objectFit: 'cover', scale: String(mix(1.02, 1.06, frame / video.durationInFrames)) }} />
      ) : (
        <Backdrop
          base={p.background}
          frame={frame}
          grid={false}
          lift={hexA(p.glow, 0.06)}
          glows={[
            { x: W * 0.78, y: H * 0.36, size: 1100, color: hexA(p.glow, 0.5), opacity: 0.55 + 0.08 * Math.sin(frame / 50) },
            { x: W * 0.62, y: H * 0.62, size: 700, color: hexA(p.accent, 0.55), opacity: 0.5 },
            { x: W * 0.2, y: H * 0.2, size: 900, color: hexA(p.accent, 0.25), opacity: 0.4 },
          ]}
          grain={0}
          vignette={0.4}
        >
          <Dust frame={frame} width={W} height={H} count={26} color={p.glow} seed={4} speed={0.35} opacity={0.35} maxSize={46} />
        </Backdrop>
      )}

      {/* Legibility scrim under the third */}
      {p.scrim && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: `linear-gradient(12deg, ${hexA('#000000', 0.62)} 0%, ${hexA('#000000', 0.3)} 32%, transparent 55%)`,
            opacity: clamp(prog(frame, 0, 30) - out(40, 40)),
          }}
        />
      )}

      {/* Badge: blinking LED colon, or a round headshot with a cherry ring */}
      <div
        style={{
          position: 'absolute',
          left: L,
          top: base - badge - 30,
          width: badge,
          height: badge,
          scale: String(badgeIn * (1 - badgeOut)),
          opacity: clamp(badgeIn * 2) * (1 - badgeOut),
          borderRadius: p.headshot ? '50%' : 36,
          background: `linear-gradient(160deg, ${p.surface} 0%, ${hexA('#000000', 0.5)} 140%)`,
          border: `3px solid ${p.headshot ? p.accent : hexA(p.textColor, 0.12)}`,
          boxShadow: `0 24px 60px rgba(0,0,0,0.5), 0 0 ${40 + 10 * colonOn}px ${hexA(p.accent, 0.35)}`,
          overflow: 'hidden',
          display: 'grid',
          placeItems: 'center',
        }}
      >
        {p.headshot ? (
          <Img src={p.headshot} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 26, alignItems: 'center' }}>
            {[0, 1].map((i) => (
              <span key={i} style={{ width: 30, height: 30, borderRadius: '50%', background: p.accent, opacity: colonOn, boxShadow: `0 0 ${24 * colonOn}px ${p.accent}, 0 0 ${60 * colonOn}px ${hexA(p.accent, 0.6)}` }} />
            ))}
          </div>
        )}
      </div>
      {p.headshot && (
        <div style={{ position: 'absolute', left: L + badge - 30, top: base - 62, display: 'flex', flexDirection: 'column', gap: 10, opacity: badgeIn * (1 - badgeOut) }}>
          {[0, 1].map((i) => (
            <span key={i} style={{ width: 16, height: 16, borderRadius: '50%', background: p.accent, opacity: colonOn, boxShadow: `0 0 ${18 * colonOn}px ${p.accent}` }} />
          ))}
        </div>
      )}

      {/* Name: mask sweep + blur, glint on bar 3 */}
      {frame >= NAME - 2 && (
        <div style={{ opacity: 1 - nameOut, translate: `${-40 * nameOut}px 0`, filter: nameOut > 0 ? `blur(${nameOut * 10}px)` : undefined }}>
          <SweepReveal frame={frame} start={NAME} dur={36} blur={14} scaleFrom={1.03} style={{ ...nameBlock, transformOrigin: 'left center' }}>
            {p.name}
          </SweepReveal>
          <Glint frame={frame} start={GLINT} dur={50} style={nameBlock}>
            {p.name}
          </Glint>
        </div>
      )}

      {/* Rule draws from the left; a bright head travels along it */}
      <div style={{ position: 'absolute', left: textX, top: base - 70, width: ruleW, height: 3, background: `linear-gradient(90deg, ${p.accent}, ${hexA(p.accent, 0.7)} 70%, transparent)`, boxShadow: `0 0 18px ${hexA(p.accent, 0.6)}` }} />
      <div style={{ position: 'absolute', left: textX + ruleW * 0.7 - 6, top: base - 74, width: 12, height: 12, borderRadius: '50%', background: p.textColor, opacity: ruleIn > 0.02 && ruleIn < 0.98 ? 0.9 : 0, boxShadow: `0 0 20px ${p.accent}` }} />

      {/* Role */}
      <div
        style={{
          position: 'absolute',
          left: textX,
          top: base - 48,
          fontSize: 48,
          fontWeight: 500,
          letterSpacing: '-0.005em',
          whiteSpace: 'nowrap',
          opacity: roleIn * (1 - roleOut),
          translate: `0 ${mix(22, 0, roleIn) + roleOut * 14}px`,
          filter: roleIn < 1 ? `blur(${(1 - roleIn) * 8}px)` : undefined,
        }}
      >
        {p.role}
      </div>

      {/* Tag chip, right of the name line */}
      {p.tag && (
        <div
          style={{
            position: 'absolute',
            left: textX,
            top: base - 300,
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            padding: '12px 22px',
            borderRadius: 999,
            fontFamily: FONTS.spacemono,
            fontSize: 30,
            letterSpacing: '0.2em',
            textTransform: 'uppercase',
            color: p.textColor,
            background: hexA(p.surface, 0.85),
            border: `1px solid ${hexA(p.accent, 0.5)}`,
            scale: String(tagIn * (1 - tagOut)),
            transformOrigin: 'left center',
            opacity: clamp(tagIn * 2) * (1 - tagOut),
          }}
        >
          <span style={{ width: 14, height: 14, borderRadius: '50%', background: p.pop, boxShadow: `0 0 ${10 + 10 * colonOn}px ${p.pop}`, opacity: 0.55 + 0.45 * colonOn }} />
          {p.tag}
        </div>
      )}

      <FilmOverlay grain={0.05} vignette={0.25} frame={frame} />
    </AbsoluteFill>
  );
}
