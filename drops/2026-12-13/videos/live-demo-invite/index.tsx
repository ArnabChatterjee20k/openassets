import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, image, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, Dust, FilmOverlay, Glint, Streaks, SweepReveal, clamp, ease, hexA, keys, mix, prog, tempo, typed } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Live Demo Invite',
  category: 'event',
  description:
    'Launch-day livestream invite in a CRT terminal style: the screen boots, a command types itself, the event title hits on the downbeat, then date, host card, agenda and a save-your-seat CTA. Powers off at the end.',
  tags: ['event', 'livestream', 'webinar', 'invite', 'terminal', 'crt'],
};

// 60 fps on a 120 BPM grid: 1 beat = 30 frames, 1 bar = 120 frames. 4 bars = 8 s.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1920, height: 1080, fps: FPS, durationInFrames: T.bars(4) };

export const schema = z.object({
  command: text('Terminal command').default('farside --live'),
  title: text('Event title').default('FARSIDE LIVE'),
  date: text('Date').default('THU DEC 18'),
  time: text('Time').default('10:00 PT · 18:00 GMT'),
  hostName: text('Host name').default('Maya Okafor'),
  hostRole: text('Host role').default('Head of Product'),
  hostPhoto: image('Host photo (optional)').default(''),
  agenda1: text('Agenda 1').default('Pair an iPad in 20 seconds'),
  agenda2: text('Agenda 2').default('Edit 4K video from the couch'),
  agenda3: text('Agenda 3').default('Live Q&A + 500 beta invites'),
  cta: text('Call to action').default('Save your seat → farside.app/live'),
  background: color().default('#2A0A10'),
  surface: color().default('#3F1019'),
  accent: color().default('#E3173E'),
  glow: color('Phosphor glow').default('#F5C6AA'),
  cursor: color('Cursor').default('#F7B32B'),
  textColor: color('Text').default('#FFE8E0'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'green-screen': { background: '#06140C', surface: '#0C2416', accent: '#3DFF7A', glow: '#B8FFCF', cursor: '#3DFF7A', textColor: '#E6FFEE' },
  blueprint: { background: '#0F3B8C', surface: '#134AA8', accent: '#FFFFFF', glow: '#7FB2FF', cursor: '#FFDD00', textColor: '#EAF2FF' },
  'office-hours': { title: 'OFFICE HOURS', command: 'farside --office-hours', date: 'EVERY FRIDAY', time: '17:00 CET · 30 MIN', agenda1: 'Your setup, fixed live', agenda2: 'Keyboard shortcuts deep-dive', agenda3: 'Roadmap sneak peek', hostName: 'Jonas Berg', hostRole: 'Support Lead' },
};

type P = z.infer<typeof schema>;

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('');

/** Blinking block cursor: on for the first half of every beat. */
const blinkOn = (frame: number) => frame % T.beat < T.beat / 2;

export default function LiveDemoInvite(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const cx = W / 2;
  const end = video.durationInFrames;

  const HIT = T.bars(1); // title downbeat
  const BAR3 = T.bars(2); // layout shift + details
  const BAR4 = T.bars(3); // CTA

  // CRT boot: a bright line opens into the full screen. Power-off at the end collapses it.
  const bootY = prog(frame, 4, 22, ease.out);
  const bootX = prog(frame, 0, 10, ease.out);
  const offY = prog(frame, end - 26, 14, ease.in);
  const offX = prog(frame, end - 14, 12, ease.in);
  const screenScaleY = Math.max(0.004, bootY * (1 - offY));
  const screenScaleX = Math.max(0.002, bootX * (1 - offX * 0.995));

  const flash = keys(frame, [HIT - 2, HIT + 2, HIT + 28], [0, 1, 0], [ease.out, ease.outSoft]);
  const shift = prog(frame, BAR3, 36, ease.inOut);
  const push = mix(1, 1.04, prog(frame, 0, end, ease.inOutSoft));
  const shake = frame >= HIT && frame < HIT + 14 ? Math.sin(frame * 2.3) * (1 - (frame - HIT) / 14) * 7 : 0;

  // Title sizing: VT323 is ~0.5em per glyph.
  const TITLE = Math.round(Math.min(300, 1640 / (Math.max(6, p.title.length) * 0.5)));
  const titleY = mix(400, 170, shift);
  const titleScale = mix(1, 0.56, shift);
  const chipsY = mix(650, 395, shift);

  const typedCmd = typed(frame, 22, FPS, 22, p.command);
  const cmdDone = typedCmd.length >= p.command.length;
  const cmdOpacity = 1 - prog(frame, HIT - 4, 14, ease.in);

  const agenda = [p.agenda1, p.agenda2, p.agenda3].filter(Boolean);
  const titleBlock = {
    position: 'absolute' as const,
    left: 0,
    width: W,
    top: 400 - TITLE / 2,
    textAlign: 'center' as const,
    fontFamily: FONTS.vt323,
    fontSize: TITLE,
    lineHeight: 1,
    letterSpacing: '0.02em',
    whiteSpace: 'nowrap' as const,
  };
  const bootLog = ['FARSIDE BIOS v1.0 · (C) 2026', 'MEM CHECK 65536K ........ OK', 'HELPER  mac-studio.local .. OK', 'LINK    e2e · 38 ms ...... OK'];

  const chip = (label: string, at: number, accent: boolean) => {
    const t = prog(frame, at, 22, ease.backOut);
    return (
      <div
        style={{
          fontFamily: FONTS.silkscreen,
          fontSize: 44,
          letterSpacing: '0.08em',
          padding: '18px 30px',
          color: accent ? p.background : p.textColor,
          background: accent ? p.cursor : hexA(p.textColor, 0.08),
          border: accent ? 'none' : `2px solid ${hexA(p.textColor, 0.3)}`,
          boxShadow: accent ? `8px 8px 0 ${p.accent}` : undefined,
          whiteSpace: 'nowrap',
          scale: String(mix(0.6, 1, t)),
          opacity: clamp(prog(frame, at, 8)),
        }}
      >
        {label}
      </div>
    );
  };

  const hostT = prog(frame, BAR3 + 14, 34, ease.out);
  const ctaT = prog(frame, BAR4, 26, ease.backOut);

  return (
    <AbsoluteFill style={{ backgroundColor: '#050203' }}>
      {/* The whole programme sits on a CRT "screen" that boots and powers off. */}
      <AbsoluteFill style={{ scale: `${screenScaleX} ${screenScaleY}`, filter: frame < 24 || frame > end - 26 ? `brightness(${1 + (1 - bootY) * 2 + offY * 2})` : undefined }}>
        <Backdrop
          base={p.background}
          frame={frame}
          grid={{ opacity: 0.07, size: 40, y: -frame * 0.15, color: '255,232,224' }}
          lift={hexA(p.glow, 0.08)}
          glows={[
            { x: cx, y: 420, size: mix(900, 1700, prog(frame, HIT - 40, 60)), color: hexA(p.accent, 0.45), opacity: 0.6 + 0.2 * Math.sin(frame / 40) },
            { x: 260, y: 900, size: 1100, color: hexA(p.glow, 0.25), opacity: 0.5 },
            { x: 1700, y: 160, size: 900, color: hexA(p.cursor, 0.18), opacity: prog(frame, HIT, 60) * 0.7 },
          ]}
          grain={0}
          vignette={0.45}
        />

        <AbsoluteFill style={{ scale: String(push), translate: `${shake}px 0` }}>
          <Dust frame={frame} width={W} height={H} count={50} color={p.glow} seed={4} speed={0.8} opacity={0.35} maxSize={5} />
          <Streaks frame={frame} start={HIT - T.beats(2)} dur={T.beats(2)} direction="in" count={120} width={W} height={H} cy={400} seed={7} intensity={0.6} color={p.accent} highlight={p.glow} />
          <Streaks frame={frame} start={HIT} dur={46} direction="out" count={170} width={W} height={H} cy={400} seed={13} intensity={1} color={p.accent} highlight={p.cursor} />

          {/* Bar 1: boot log, then the prompt types itself, cursor blinks on the beat */}
          {cmdOpacity > 0 && (
            <div style={{ position: 'absolute', left: 120, top: 110, fontFamily: FONTS.mono, fontSize: 30, lineHeight: 1.6, color: hexA(p.glow, 0.55), opacity: cmdOpacity, whiteSpace: 'pre' }}>
              {bootLog.map((l, i) => (
                <div key={i} style={{ opacity: frame >= 6 + i * 7 ? 1 : 0 }}>
                  {l}
                </div>
              ))}
            </div>
          )}
          {cmdOpacity > 0 && (
            <div style={{ position: 'absolute', left: 0, width: W, top: 420, textAlign: 'center', fontFamily: FONTS.vt323, fontSize: 120, color: p.glow, opacity: cmdOpacity, textShadow: `0 0 24px ${hexA(p.glow, 0.6)}`, whiteSpace: 'pre' }}>
              <span style={{ color: p.accent }}>&gt; </span>
              {typedCmd}
              <span style={{ display: 'inline-block', width: 52, height: 96, marginLeft: 8, verticalAlign: '-0.08em', background: p.cursor, opacity: blinkOn(frame) || !cmdDone ? 1 : 0, boxShadow: `0 0 22px ${p.cursor}` }} />
            </div>
          )}
          {frame < HIT && (
            <div style={{ position: 'absolute', left: 0, width: W, top: 600, textAlign: 'center', fontFamily: FONTS.silkscreen, fontSize: 36, letterSpacing: '0.3em', color: hexA(p.textColor, 0.6), opacity: prog(frame, 70, 20) * cmdOpacity }}>
              CONNECTING · {Math.min(100, Math.round(prog(frame, 70, 46, ease.inOut) * 100))}%
            </div>
          )}

          {/* Bar 2: impact ring + title */}
          <svg style={{ position: 'absolute', inset: 0 }} width={W} height={H}>
            {[0, 6].map((d) => {
              const s = prog(frame, HIT + d, 60, ease.out);
              return <rect key={d} x={cx - 700 - s * 500} y={400 - 200 - s * 300} width={1400 + s * 1000} height={400 + s * 600} fill="none" stroke={d ? p.glow : p.accent} strokeWidth={mix(8, 1, s)} opacity={frame >= HIT + d ? (1 - s) * 0.7 : 0} />;
            })}
          </svg>
          {frame >= HIT && (
            <div style={{ position: 'absolute', inset: 0, transformOrigin: '50% 400px', translate: `0 ${titleY - 400}px`, scale: String(titleScale) }}>
              <SweepReveal frame={frame} start={HIT + 2} dur={30} style={titleBlock}>
                <span style={{ color: p.textColor, textShadow: `0 0 40px ${hexA(p.glow, 0.55)}, 10px 10px 0 ${p.accent}` }}>{p.title}</span>
              </SweepReveal>
              <Glint frame={frame} start={BAR4 + 16} dur={44} style={titleBlock}>
                {p.title}
              </Glint>
            </div>
          )}
          {frame >= HIT && (
            <div style={{ position: 'absolute', left: 0, width: W, top: chipsY, display: 'flex', justifyContent: 'center', gap: 28 }}>
              {chip(p.date, HIT + T.beat, true)}
              {chip(p.time, HIT + T.beats(2), false)}
            </div>
          )}

          {/* Bar 3: host card (left) + agenda (right) */}
          {frame >= BAR3 && (
            <div style={{ position: 'absolute', left: 160, top: 540, width: 700, height: 300, display: 'flex', alignItems: 'center', gap: 44, opacity: hostT, translate: `${mix(-60, 0, hostT)}px 0`, filter: hostT < 1 ? `blur(${(1 - hostT) * 10}px)` : undefined }}>
              <div style={{ position: 'relative', width: 230, height: 230, flex: 'none' }}>
                <div style={{ position: 'absolute', inset: 0, background: p.accent, translate: '12px 12px' }} />
                <div style={{ position: 'absolute', inset: 0, background: p.surface, border: `4px solid ${p.glow}`, overflow: 'hidden', display: 'grid', placeItems: 'center' }}>
                  {p.hostPhoto ? (
                    <Img src={p.hostPhoto} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <span style={{ fontFamily: FONTS.vt323, fontSize: 150, color: p.glow, lineHeight: 1 }}>{initials(p.hostName)}</span>
                  )}
                  <div style={{ position: 'absolute', inset: 0, backgroundImage: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.22) 0 2px, transparent 2px 6px)' }} />
                </div>
                <div style={{ position: 'absolute', left: 12, top: 12, display: 'flex', alignItems: 'center', gap: 8, padding: '6px 10px', background: p.accent, fontFamily: FONTS.silkscreen, fontSize: 22, color: p.textColor }}>
                  <span style={{ width: 12, height: 12, borderRadius: '50%', background: p.textColor, opacity: blinkOn(frame) ? 1 : 0.3 }} />
                  LIVE
                </div>
              </div>
              <div>
                <div style={{ fontFamily: FONTS.silkscreen, fontSize: 28, letterSpacing: '0.24em', color: p.cursor }}>HOSTED BY</div>
                <div style={{ fontFamily: FONTS.vt323, fontSize: 92, lineHeight: 0.95, color: p.textColor, marginTop: 8 }}>{p.hostName}</div>
                <div style={{ fontFamily: FONTS.mono, fontSize: 44, color: hexA(p.textColor, 0.75), marginTop: 6 }}>{p.hostRole}</div>
              </div>
            </div>
          )}
          {frame >= BAR3 &&
            agenda.map((a, i) => {
              const at = BAR3 + 30 + i * 20;
              const t = prog(frame, at, 24, ease.out);
              const txt = typed(frame, at, FPS, 60, a);
              return (
                <div key={i} style={{ position: 'absolute', left: 980, top: 560 + i * 92, display: 'flex', alignItems: 'baseline', gap: 26, opacity: clamp(t * 1.5), translate: `${mix(30, 0, t)}px 0`, whiteSpace: 'nowrap' }}>
                  <span style={{ fontFamily: FONTS.silkscreen, fontSize: 32, color: p.accent === '#FFFFFF' ? p.cursor : p.accent }}>{String(i + 1).padStart(2, '0')}</span>
                  <span style={{ fontFamily: FONTS.mono, fontSize: 46, color: p.textColor }}>
                    {txt}
                    {txt.length < a.length && <span style={{ display: 'inline-block', width: 22, height: 40, background: p.cursor, marginLeft: 4 }} />}
                  </span>
                </div>
              );
            })}
          {frame >= BAR3 && (
            <div style={{ position: 'absolute', left: 940, top: 548, width: 4, height: mix(0, 270, prog(frame, BAR3 + 20, 40, ease.inOut)), background: hexA(p.glow, 0.35) }} />
          )}

          {/* Bar 4: CTA lands on the downbeat */}
          {frame >= BAR4 && (
            <div style={{ position: 'absolute', left: 0, width: W, top: 880, display: 'flex', justifyContent: 'center' }}>
              <div
                style={{
                  fontFamily: FONTS.mono,
                  fontWeight: 700,
                  fontSize: 46,
                  padding: '22px 44px',
                  color: p.accent === '#FFFFFF' ? p.background : p.textColor,
                  background: p.accent,
                  boxShadow: `10px 10px 0 ${p.cursor}`,
                  whiteSpace: 'pre',
                  scale: String(mix(0.5, 1, ctaT)),
                  opacity: clamp(prog(frame, BAR4, 8)),
                }}
              >
                {p.cta}
              </div>
            </div>
          )}
        </AbsoluteFill>

        {/* Impact flash */}
        <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 37%, ${hexA('#ffffff', flash * 0.9)} 0%, ${hexA(p.accent, flash * 0.6)} 25%, transparent 62%)`, mixBlendMode: 'screen' }} />
        {/* CRT: rolling bar + scanlines */}
        <AbsoluteFill style={{ background: `linear-gradient(180deg, transparent ${((frame * 4) % 1400) - 300}px, ${hexA(p.glow, 0.06)} ${((frame * 4) % 1400) - 150}px, transparent ${(frame * 4) % 1400}px)` }} />
        <AbsoluteFill style={{ backgroundImage: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.18) 0 2px, transparent 2px 5px)', pointerEvents: 'none' }} />
        <FilmOverlay grain={0.06} vignette={0.5} frame={frame} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
}
