import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, font, image, text, toggle } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Dust, FilmOverlay, SweepReveal, clamp, displayFace, ease, hexA, mix, prog, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Speaker Lower Third',
  category: 'lower-third',
  description:
    'Lower third for videos recorded with Eyeline: a black notch pill rises, stretches into a name bar with a breathing red tally light (or your headshot), the name sweeps in, then the role, and a handwritten "recorded with Eyeline" note rides a red eyeline. Retracts back into the notch on bar 4.',
  tags: ['lower third', 'name', 'speaker', 'interview', 'demo', 'eyeline'],
};

// 60 fps on a 120 BPM grid: 1 beat = 30 frames, 1 bar = 120 frames. 8 s.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1920, height: 1080, fps: FPS, durationInFrames: T.bars(4) };

export const schema = z.object({
  name: text('Name').default('Dana Whitfield'),
  role: text('Role').default('Founder & CEO, Eyeline'),
  note: text('Handwritten note (empty to hide)').default('recorded with Eyeline'),
  font: font('Name font').default('fredoka'),
  pill: color('Bar').default('#0A0A0A'),
  textColor: color('Name').default('#F5F5F0'),
  muted: color('Role').default('#B4B4AE'),
  accent: color('Tally / eyeline').default('#E3000F'),
  background: color('Sample background').default('#E6E6E1'),
  headshot: image('Headshot (optional)').default(''),
  footage: image('Footage still (optional, preview only)').default(''),
  scrim: toggle('Legibility scrim').default(true),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'sales-call': { name: 'Marcus Oyelaran', role: 'Account Executive, Northwind', note: 'live from my desk' },
  frost: { pill: '#17242E', textColor: '#E9EEF1', muted: '#A7C4D4', accent: '#E4572E', background: '#D3DDE3', name: 'Ingrid Solberg', role: 'Design Lead, Eyeline' },
  'ink-gold': { pill: '#1C1C20', textColor: '#F3EDE2', muted: '#8F897E', accent: '#C9A45C', background: '#0D0D0F', font: 'fraunces', note: 'all-hands · Q4 review' },
  brutal: { pill: '#000000', textColor: '#FFFDF2', muted: '#FFE45C', accent: '#FF5C8A', background: '#FFE45C', note: '' },
};

type P = z.infer<typeof schema>;

// Timeline (frames)
const RISE = T.beats(1); // notch pill rises
const STRETCH = T.beats(2); // pill stretches into the bar, tally lights
const NAME = T.beats(3);
const ROLE = T.beats(4);
const NOTE = T.bars(1) + T.beats(2); // eyeline draws + note
const OUT = T.bars(3); // exit begins on bar 4

export default function SpeakerLowerThird(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();

  const L = 120; // safe left
  const bottom = H - 110; // bottom edge of the bar
  const barH = 176;
  const notchW = 260;
  const notchH = 64;
  const NAME_SIZE = p.name.length > 18 ? 74 : 88;
  const avatar = 132;
  const textX = 28 + avatar + 36;
  const fullW = Math.min(W - L * 2, Math.max(860, textX + Math.max(p.name.length * NAME_SIZE * 0.52, p.role.length * 44 * 0.5) + 230));

  const out = (d: number, dur = 22) => prog(frame, OUT + d, dur, ease.in);
  // Pill shape: rise as a notch, stretch to the bar, shrink back and drop.
  const rise = prog(frame, RISE, 26, ease.backOut);
  const stretch = prog(frame, STRETCH, 34, ease.inOutSoft) * (1 - prog(frame, OUT + 40, 28, ease.inOutSoft));
  const drop = prog(frame, OUT + 66, 26, ease.in);
  const pw = mix(notchW, fullW, stretch);
  const ph = mix(notchH, barH, stretch);
  const py = bottom - ph + mix(160, 0, rise) + drop * 200;

  const tally = prog(frame, STRETCH + 10, 24, ease.backOut) * (1 - out(40, 16));
  const breathe = 0.5 + 0.5 * Math.sin((frame / T.beat) * Math.PI); // one breath per two beats
  const nameIn = frame >= NAME - 2;
  const nameOut = out(16);
  const roleIn = prog(frame, ROLE, 26);
  const roleOut = out(8);
  const ruleIn = prog(frame, NOTE, 40, ease.inOutSoft);
  const ruleOut = out(0, 26);
  const noteIn = prog(frame, NOTE + 14, 26);
  const noteOut = out(0, 18);
  const push = mix(1, 1.04, prog(frame, 0, video.durationInFrames, ease.inOutSoft));

  // Sound-wave bars on the right of the bar, driven by deterministic "speech".
  const waveBars = Array.from({ length: 5 }, (_, i) => {
    const v = 0.35 + 0.65 * Math.abs(Math.sin(frame / (7 + i * 1.7) + i * 1.3) * Math.sin(frame / 23 + i));
    return v;
  });

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, overflow: 'hidden' }}>
      {/* Sample "footage": a soft presenter silhouette, or the user's still */}
      <AbsoluteFill style={{ scale: String(push) }}>
        {p.footage ? (
          <Img src={p.footage} style={{ width: W, height: H, objectFit: 'cover' }} />
        ) : (
          <>
            <AbsoluteFill style={{ background: `radial-gradient(ellipse 60% 70% at 62% 40%, ${hexA('#ffffff', 0.35)} 0%, transparent 70%)` }} />
            <div style={{ position: 'absolute', left: W * 0.62 - 150, top: 230, width: 300, height: 340, borderRadius: '50%', background: hexA(p.pill, 0.14), filter: 'blur(18px)' }} />
            <div style={{ position: 'absolute', left: W * 0.62 - 420, top: 600, width: 840, height: 700, borderRadius: '50% 50% 0 0', background: hexA(p.pill, 0.14), filter: 'blur(22px)' }} />
            <Dust frame={frame} width={W} height={H} count={36} color={hexA(p.pill, 0.5)} seed={4} speed={0.5} opacity={0.25} maxSize={4} />
          </>
        )}
      </AbsoluteFill>
      {p.scrim && <AbsoluteFill style={{ background: `linear-gradient(180deg, transparent 55%, ${hexA('#000000', 0.28)} 100%)`, opacity: clamp(rise * 1.2) * (1 - drop) }} />}

      {/* Red eyeline + handwritten note above the bar */}
      <div style={{ position: 'absolute', left: L, top: bottom - barH - 28, width: (fullW + 120) * ruleIn * (1 - ruleOut), height: 6, borderRadius: 3, background: p.accent }} />
      <div style={{ position: 'absolute', left: L + (fullW + 120) * ruleIn * (1 - ruleOut) - 10, top: bottom - barH - 35, width: 20, height: 20, borderRadius: '50%', background: p.accent, opacity: ruleIn > 0.02 && ruleOut < 0.98 ? 1 : 0 }} />
      {p.note && (
        <div
          style={{
            position: 'absolute',
            left: L + 18,
            top: bottom - barH - 114,
            fontFamily: FONTS.caveat,
            fontWeight: 700,
            fontSize: 74,
            lineHeight: 1,
            color: p.accent,
            rotate: '-2deg',
            opacity: noteIn * (1 - noteOut),
            translate: `0 ${mix(18, 0, noteIn) - noteOut * 10}px`,
            filter: noteIn < 1 ? `blur(${(1 - noteIn) * 6}px)` : undefined,
            textShadow: `0 2px 12px ${hexA(p.background, 0.6)}`,
          }}
        >
          {p.note}
        </div>
      )}

      {/* The pill: notch → bar */}
      <div
        style={{
          position: 'absolute',
          left: L,
          top: py,
          width: pw,
          height: ph,
          borderRadius: ph / 2,
          background: p.pill,
          boxShadow: `0 24px 60px ${hexA('#000000', 0.28)}, inset 0 1px 0 ${hexA('#ffffff', 0.1)}`,
          overflow: 'hidden',
          opacity: clamp(rise * 3),
        }}
      >
        {/* while it's still a notch: the camera lens, centred, fading as it stretches */}
        <div style={{ position: 'absolute', left: pw / 2 - 11, top: ph / 2 - 11, width: 22, height: 22, borderRadius: '50%', background: '#1E2A3A', boxShadow: 'inset 0 0 0 2px #34465F', opacity: 1 - clamp(stretch * 3) }} />
        {/* tally light / headshot */}
        <div style={{ position: 'absolute', left: 22, top: (ph - avatar) / 2, width: avatar, height: avatar, scale: String(tally), display: 'grid', placeItems: 'center' }}>
          {p.headshot ? (
            <>
              <Img src={p.headshot} style={{ width: avatar, height: avatar, borderRadius: '50%', objectFit: 'cover' }} />
              <div style={{ position: 'absolute', right: 4, top: 4, width: 30, height: 30, borderRadius: '50%', background: p.accent, border: `5px solid ${p.pill}`, boxShadow: `0 0 ${10 + breathe * 16}px ${p.accent}` }} />
            </>
          ) : (
            <>
              <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', border: `3px solid ${hexA(p.accent, 0.35 + breathe * 0.35)}`, scale: String(0.86 + breathe * 0.1) }} />
              <div style={{ width: 56, height: 56, borderRadius: '50%', background: p.accent, boxShadow: `0 0 ${18 + breathe * 30}px ${p.accent}, 0 0 ${60 + breathe * 40}px ${hexA(p.accent, 0.5)}` }} />
            </>
          )}
        </div>

        {/* name + role */}
        {nameIn && (
          <SweepReveal
            frame={frame}
            start={NAME}
            dur={30}
            style={{
              position: 'absolute',
              left: textX,
              top: barH / 2 - NAME_SIZE * 0.98,
              ...displayFace(p.font),
              fontSize: NAME_SIZE,
              lineHeight: 1.1,
              letterSpacing: '-0.02em',
              color: p.textColor,
              whiteSpace: 'nowrap',
              opacity: 1 - nameOut,
              translate: `${-nameOut * 30}px 0`,
            }}
          >
            {p.name}
          </SweepReveal>
        )}
        <div
          style={{
            position: 'absolute',
            left: textX + 2,
            top: barH / 2 + 12,
            fontFamily: FONTS.outfit,
            fontWeight: 500,
            fontSize: 44,
            lineHeight: 1.1,
            color: p.muted,
            whiteSpace: 'nowrap',
            opacity: roleIn * (1 - roleOut),
            translate: `${mix(-24, 0, roleIn) - roleOut * 30}px 0`,
            filter: roleIn < 1 ? `blur(${(1 - roleIn) * 8}px)` : undefined,
          }}
        >
          {p.role}
        </div>

        {/* live sound wave, right end of the bar */}
        <div style={{ position: 'absolute', right: 54, top: barH / 2 - 34, height: 68, display: 'flex', alignItems: 'center', gap: 9, opacity: prog(frame, ROLE + 10, 20) * (1 - out(4, 14)) }}>
          {waveBars.map((v, i) => (
            <div key={i} style={{ width: 9, height: 68 * v, borderRadius: 5, background: i === 2 ? p.accent : hexA(p.textColor, 0.55) }} />
          ))}
        </div>
      </div>

      {/* a quick red flash ring when the tally lights */}
      <svg style={{ position: 'absolute', inset: 0 }} width={W} height={H}>
        {(() => {
          const r = prog(frame, STRETCH + 10, 36, ease.out);
          const cx = L + 22 + avatar / 2;
          const cy = bottom - barH / 2;
          return <circle cx={cx} cy={cy} r={70 + r * 120} fill="none" stroke={p.accent} strokeWidth={mix(6, 0.5, r)} opacity={frame >= STRETCH + 10 ? (1 - r) * 0.6 : 0} />;
        })()}
      </svg>
      <FilmOverlay grain={0.035} vignette={0.18} frame={frame} />
    </AbsoluteFill>
  );
}
