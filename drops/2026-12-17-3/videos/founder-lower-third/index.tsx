import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, font, image, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, Dust, FilmOverlay, Glint, SweepReveal, WordsIn, clamp, displayFace, ease, hexA, mix, prog, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Founder Lower-Third',
  category: 'lower-third',
  description: 'Transit-sign lower-third for demo videos and talks: a gold route bullet (avatar or initials) pops in, an enamel plate wipes open, name and role land on the beat, then it wipes away.',
  tags: ['lower third', 'name', 'interview', 'talk', 'demo', 'signage'],
};

// 60 fps on a 120 BPM grid: 1 beat = 30 frames, 1 bar = 120. Three bars = 6 s.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1920, height: 1080, fps: FPS, durationInFrames: T.bars(3) };

export const schema = z.object({
  name: text('Name').default('Maya Okafor'),
  role: text('Role').default('Founder & CEO, Lapel'),
  tag: text('Tag (empty to hide)').default('Live demo'),
  handle: text('Handle line (empty to hide)').default('@mayabuilds · lapel.app'),
  initials: text('Initials (if no photo)').default('MO'),
  avatar: image('Photo (optional)').default(''),
  footage: image('Background still (optional)').default(''),
  font: font('Name font').default('shoulders'),
  plate: color('Plate').default('#1C1C20'),
  accent: color('Gold').default('#C9A45C'),
  textColor: color('Text').default('#F3EDE2'),
  muted: color('Secondary').default('#A39E93'),
  background: color('Background').default('#0D0D0F'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  swiss: { plate: '#F5F5F0', accent: '#E3000F', textColor: '#0A0A0A', muted: '#5C5C58', background: '#2A2A2A', name: 'Jonas Weber', role: 'Head of Design, Lapel', initials: 'JW', handle: '' },
  blueprint: { plate: '#134AA8', accent: '#FFDD00', textColor: '#EAF2FF', muted: '#9CC2FF', background: '#0F3B8C', name: 'Priya Raman', role: 'iOS Engineer · Widgets team', initials: 'PR', tag: 'Talk' },
  cola: { plate: '#3F1019', accent: '#F7B32B', textColor: '#FFE8E0', muted: '#F5C6AA', background: '#2A0A10', font: 'anton', tag: 'Interview' },
  minimal: { tag: '', handle: '' },
};

type P = z.infer<typeof schema>;

export default function FounderLowerThird(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();

  // Beat grid
  const BULLET = T.beats(0.5); // route bullet pops
  const PLATE = T.beats(0.75); // plate wipes open
  const NAME = T.beats(1); // name sweeps in
  const ROLE = T.beats(2); // role words rise
  const META = T.beats(3); // tag + handle
  const GLINT = T.bars(1) + T.beats(1);
  const OUT = T.bars(2) + T.beats(2); // exit starts
  const end = video.durationInFrames;

  const exit = prog(frame, OUT, 34, ease.in);
  const bulletOut = prog(frame, OUT + 18, 24, ease.in);

  // Layout (safe area: 120 px from the left, 130 px from the bottom)
  const left = 120;
  const D = 176; // route bullet diameter
  const NAME_SIZE = p.name.length > 16 ? 82 : 104;
  const plateH = 220;
  const plateW = Math.max(p.name.length * NAME_SIZE * 0.5, p.role.length * 26, 560) + D * 0.5 + 130;
  const plateX = left + D * 0.5;
  const plateY = H - 130 - plateH - (p.handle ? 56 : 0);
  const cy = plateY + plateH / 2;

  const pop = prog(frame, BULLET, 22, ease.backOut);
  const ring = prog(frame, BULLET, 46, ease.out);
  const open = prog(frame, PLATE, 32, ease.inOutSoft);
  const wipe = open * (1 - exit); // 0..1 visible fraction from the left
  const breathe = 0.5 + 0.5 * Math.sin(frame / 22);
  const scan = ((frame - NAME) % T.bars(1)) / T.bars(1);

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, fontFamily: FONTS.outfit }}>
      {/* Stand-in footage: the user's still, or a softly lit stage */}
      {p.footage ? (
        <Img src={p.footage} style={{ position: 'absolute', inset: 0, width: W, height: H, objectFit: 'cover', scale: String(mix(1.04, 1, frame / end)) }} />
      ) : (
        <Backdrop
          base={p.background}
          frame={frame}
          grid={{ opacity: 0.05, size: 40, y: -frame * 0.12 }}
          glows={[
            { x: W * 0.72, y: H * 0.32, size: 1300, color: hexA(p.accent, 0.3), opacity: 0.6 + 0.15 * Math.sin(frame / 50) },
            { x: W * 0.2, y: H * 0.2, size: 900, color: hexA(p.muted, 0.25), opacity: 0.5 },
          ]}
          grain={0}
          vignette={0.5}
        >
          {/* soft-focus stand-in for demo footage: a phone with gold widgets, far out of focus */}
          <div style={{ position: 'absolute', left: W * 0.6, top: H * 0.1 - frame * 0.08, width: 420, height: 840, rotate: '-8deg', borderRadius: 64, background: '#151518', boxShadow: `0 0 0 10px ${hexA(p.accent, 0.5)}`, filter: 'blur(22px)', opacity: 0.75 }}>
            <div style={{ position: 'absolute', left: 40, top: 80, width: 340, height: 180, borderRadius: 30, background: p.accent }} />
            <div style={{ position: 'absolute', left: 40, top: 290, width: 160, height: 160, borderRadius: 30, background: hexA(p.textColor, 0.6) }} />
            <div style={{ position: 'absolute', left: 220, top: 290, width: 160, height: 160, borderRadius: 30, background: hexA(p.textColor, 0.35) }} />
          </div>
          <Dust frame={frame} width={W} height={H} count={40} color={p.accent} seed={7} speed={0.6} opacity={0.35} maxSize={5} />
        </Backdrop>
      )}
      {/* scrim so the plate reads over any footage */}
      <AbsoluteFill style={{ background: `linear-gradient(0deg, rgba(0,0,0,${0.55 * (1 - exit * 0.6)}) 0%, transparent 45%)` }} />

      {/* ── Plate ── */}
      <div
        style={{
          position: 'absolute',
          left: plateX,
          top: plateY,
          width: plateW,
          height: plateH,
          clipPath: `inset(-40px ${(1 - wipe) * 100}% -40px 0)`,
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: '0 26px 26px 0',
            background: `linear-gradient(180deg, ${p.plate}, ${hexA(p.plate, 0.92)})`,
            boxShadow: `inset 0 0 0 2px ${hexA(p.accent, 0.55)}, 0 30px 80px rgba(0,0,0,0.5)`,
          }}
        />
        {/* inner hairline: the gilded frame */}
        <div style={{ position: 'absolute', inset: 12, left: D * 0.5 + 12, borderRadius: '0 16px 16px 0', boxShadow: `inset 0 0 0 1px ${hexA(p.accent, 0.28)}` }} />
        {/* travelling scanline glint */}
        <div style={{ position: 'absolute', top: 0, bottom: 0, left: `${mix(-20, 120, scan)}%`, width: 160, background: `linear-gradient(90deg, transparent, ${hexA(p.accent, 0.12)}, transparent)`, opacity: frame > NAME ? 1 : 0 }} />

        <div style={{ position: 'absolute', left: D * 0.5 + 48, top: 34, right: 40 }}>
          {frame >= NAME - 2 && (
            <div style={{ position: 'relative', height: NAME_SIZE * 0.95 }}>
              <SweepReveal frame={frame} start={NAME} dur={30} blur={12} scaleFrom={1.04} style={{ position: 'absolute', left: 0, top: 0, transformOrigin: 'left center' }}>
                <div style={{ ...displayFace(p.font), fontSize: NAME_SIZE, lineHeight: 0.95, textTransform: 'uppercase', letterSpacing: '0.005em', color: p.textColor, whiteSpace: 'nowrap' }}>{p.name}</div>
              </SweepReveal>
              <Glint frame={frame} start={GLINT} dur={40} style={{ position: 'absolute', left: 0, top: 0, ...displayFace(p.font), fontSize: NAME_SIZE, lineHeight: 0.95, textTransform: 'uppercase', letterSpacing: '0.005em', whiteSpace: 'nowrap' }}>
                {p.name}
              </Glint>
            </div>
          )}
          <WordsIn text={p.role} frame={frame} start={ROLE} stagger={4} dur={22} rise={18} style={{ marginTop: 18, fontSize: 46, fontWeight: 500, color: p.muted, whiteSpace: 'nowrap', flexWrap: 'nowrap' }} />
        </div>

      </div>

      {/* tag tab on the plate's top edge, like a line header on a station sign */}
      {p.tag && (
        <div
          style={{
            position: 'absolute',
            left: plateX + D * 0.5 + 40,
            top: plateY - 50,
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: '10px 20px',
            borderRadius: '14px 14px 0 0',
            background: p.accent,
            fontFamily: FONTS.mono,
            fontWeight: 700,
            fontSize: 24,
            letterSpacing: '0.28em',
            textTransform: 'uppercase',
            color: p.plate,
            opacity: prog(frame, META, 12) * (1 - exit),
            translate: `0 ${mix(40, 0, prog(frame, META, 24, ease.backOut))}px`,
            clipPath: 'inset(-20px -20px 0 -20px)',
          }}
        >
          <span style={{ width: 12, height: 12, borderRadius: 99, background: p.plate, opacity: Math.sin(frame / 9) > -0.3 ? 1 : 0.25 }} />
          {p.tag}
        </div>
      )}

      {/* handle strip under the plate, like a platform sub-sign */}
      {p.handle && (
        <div
          style={{
            position: 'absolute',
            left: plateX + D * 0.5 + 48,
            top: plateY + plateH + 18,
            fontFamily: FONTS.mono,
            fontSize: 30,
            letterSpacing: '0.16em',
            textTransform: 'uppercase',
            color: p.textColor,
            opacity: prog(frame, META + 6, 20) * (1 - exit) * 0.85,
            translate: `${mix(-24, 0, prog(frame, META + 6, 26))}px 0`,
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            whiteSpace: 'nowrap',
          }}
        >
          <span style={{ width: 40, height: 3, background: p.accent }} />
          {p.handle}
        </div>
      )}

      {/* ── Route bullet ── */}
      <svg style={{ position: 'absolute', inset: 0 }} width={W} height={H}>
        <circle cx={left + D / 2} cy={cy} r={D / 2 + 6 + ring * 120} fill="none" stroke={p.accent} strokeWidth={mix(5, 0.5, ring)} opacity={frame >= BULLET ? (1 - ring) * 0.7 : 0} />
      </svg>
      <div
        style={{
          position: 'absolute',
          left,
          top: cy - D / 2,
          width: D,
          height: D,
          borderRadius: '50%',
          background: `radial-gradient(circle at 35% 30%, ${hexA('#ffffff', 0.35)}, transparent 55%), ${p.accent}`,
          boxShadow: `0 0 0 6px ${p.background}, 0 0 0 8px ${hexA(p.accent, 0.6)}, 0 0 ${40 + breathe * 30}px ${hexA(p.accent, 0.45)}`,
          display: 'grid',
          placeItems: 'center',
          overflow: 'hidden',
          scale: String(pop * (1 - bulletOut)),
          opacity: clamp(pop * 3) * (1 - bulletOut),
        }}
      >
        {p.avatar ? (
          <Img src={p.avatar} style={{ width: D - 12, height: D - 12, borderRadius: '50%', objectFit: 'cover' }} />
        ) : (
          <span style={{ ...displayFace(p.font), fontSize: D * 0.5, lineHeight: 1, color: p.plate, letterSpacing: '0.02em', textTransform: 'uppercase' }}>{p.initials}</span>
        )}
      </div>

      <FilmOverlay grain={0.05} vignette={0.25} frame={frame} />
    </AbsoluteFill>
  );
}
