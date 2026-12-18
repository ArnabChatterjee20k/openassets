import type { CSSProperties, ReactNode } from 'react';
import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, font, image, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, Dust, FilmOverlay, Glint, Streaks, clamp, displayFace, ease, gradientText, hexA, keys, mix, prog, rand, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Session Countdown',
  category: 'countdown',
  description:
    'Vertical story countdown to a live session: host card, then 5 → 1 in a guilloché seal ring whose segments drain on the beat, and a LIVE stamp that slams in with the join link and time.',
  tags: ['countdown', 'story', 'live', 'session', 'hud', 'vertical'],
};

// 60 fps on a 120 BPM grid: 1 beat = 30 frames. Each digit lasts 2 beats = 1 real second.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1080, height: 1920, fps: FPS, durationInFrames: T.bars(4) };

export const schema = z.object({
  eyebrow: text().default('your notary session'),
  host: text('Host name').default('Amelia Hart'),
  hostRole: text('Host role').default('Commissioned notary · Berlin'),
  hostPhoto: image('Host photo (optional)').default(''),
  countLabel: text('Under the count').default('seconds to go'),
  docLine: text('Session detail').default('Power of Attorney · 3 pages'),
  liveWord: text('Live word').default('Live'),
  join: text('Join link').default('sigil.app/s/4471'),
  when: text('Date / time').default('Thu 18 Dec · 14:30 CET'),
  font: font('Display font').default('chakra'),
  background: color().default('#0D1B1E'),
  surface: color('Panels').default('#16302F'),
  accent: color().default('#D4FF3A'),
  accent2: color('HUD lines').default('#3FA7A0'),
  pop: color('Live / REC').default('#FF5A36'),
  textColor: color('Text').default('#EAF4EF'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  blueprint: { background: '#0F3B8C', surface: '#134AA8', accent: '#FFDD00', accent2: '#7FB2FF', textColor: '#EAF2FF' },
  lava: { background: '#1A0A06', surface: '#2E120B', accent: '#FF4D00', accent2: '#FFB000', pop: '#FF2E63', textColor: '#FFEDE0', eyebrow: 'office hours', host: 'Sigil Legal Team', hostRole: 'Q&A on apostilles', docLine: 'Bring your questions', liveWord: 'On air' },
  'ink-gold': { background: '#0D0D0F', surface: '#1C1C20', accent: '#C9A45C', accent2: '#6E6A62', pop: '#E8D9B5', textColor: '#F3EDE2', font: 'bodoni' },
};

type P = z.infer<typeof schema>;

const COUNT_START = T.beats(2); // first digit lands on bar 1 beat 3
const PER = T.beats(2);
const LIVE = T.bars(3); // bar 4 downbeat = COUNT_START + 5 * PER
const END = T.bars(4);

const CX = 540;
const CY = 960;
const R = 330;

const arc = (r: number, a0: number, a1: number) => {
  const p = (a: number) => `${CX + Math.cos(a) * r},${CY + Math.sin(a) * r}`;
  return `M${p(a0)} A${r},${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${p(a1)}`;
};

function Ring({ frame, p, live }: { frame: number; p: P; live: number }) {
  const idx = Math.floor((frame - COUNT_START) / PER); // 0..4 while counting
  const within = ((frame - COUNT_START) % PER) / PER;
  const intro = prog(frame, 6, 50, ease.out);
  return (
    <svg style={{ position: 'absolute', inset: 0 }} width={1080} height={1920}>
      {/* guilloché core, slowly turning */}
      <g transform={`rotate(${frame * 0.12} ${CX} ${CY})`} opacity={0.5 * intro * (1 - live * 0.6)} fill="none" stroke={p.accent2} strokeWidth={1.2}>
        {Array.from({ length: 24 }, (_, i) => (
          <ellipse key={i} cx={CX} cy={CY} rx={R * 0.84} ry={R * 0.3} transform={`rotate(${i * 7.5} ${CX} ${CY})`} />
        ))}
      </g>
      <circle cx={CX} cy={CY} r={R * 0.62} fill={hexA(p.background, 0.82)} opacity={intro} />
      {/* tick ring */}
      <g opacity={intro}>
        {Array.from({ length: 60 }, (_, i) => {
          const a = (i / 60) * Math.PI * 2;
          const l = i % 12 === 0 ? 26 : 12;
          return <line key={i} x1={CX + Math.cos(a) * (R + 28)} y1={CY + Math.sin(a) * (R + 28)} x2={CX + Math.cos(a) * (R + 28 + l)} y2={CY + Math.sin(a) * (R + 28 + l)} stroke={hexA(p.textColor, 0.35)} strokeWidth={2} />;
        })}
      </g>
      {/* five segments: one drains per second */}
      {Array.from({ length: 5 }, (_, i) => {
        const a0 = -Math.PI / 2 + (i / 5) * Math.PI * 2 + 0.06;
        const a1 = -Math.PI / 2 + ((i + 1) / 5) * Math.PI * 2 - 0.06;
        // segments drain from the last one backwards
        const k = 4 - i;
        const drained = frame >= COUNT_START && (idx > k || (idx === k && within > 0.5));
        const appear = prog(frame, 4 + i * 5, 24, ease.out);
        const color = live > 0 ? p.pop : drained ? hexA(p.accent2, 0.25) : p.accent;
        return <path key={i} d={arc(R, a0, mix(a0, a1, appear))} fill="none" stroke={color} strokeWidth={22} strokeLinecap="butt" style={{ filter: drained || live > 0 ? undefined : `drop-shadow(0 0 12px ${hexA(p.accent, 0.7)})` }} />;
      })}
      {/* sweeping second hand */}
      {frame >= COUNT_START && frame < LIVE && (
        <circle cx={CX + Math.cos(-Math.PI / 2 + within * Math.PI * 2) * (R - 34)} cy={CY + Math.sin(-Math.PI / 2 + within * Math.PI * 2) * (R - 34)} r={9} fill={p.accent} style={{ filter: `drop-shadow(0 0 10px ${p.accent})` }} />
      )}
    </svg>
  );
}

function Digit({ n, frame, at, p }: { n: number; frame: number; at: number; p: P }) {
  const local = frame - at;
  if (local < -2 || local > PER + 4) return null;
  const inT = prog(frame, at, 12, ease.out);
  const outT = prog(frame, at + PER - 10, 12, ease.in);
  const ring = prog(frame, at, 44, ease.out);
  return (
    <>
      <svg style={{ position: 'absolute', inset: 0 }} width={1080} height={1920}>
        <circle cx={CX} cy={CY} r={R + 70 + ring * 360} fill="none" stroke={p.accent} strokeWidth={mix(6, 0.5, ring)} opacity={(1 - ring) * 0.6} />
      </svg>
      <div
        style={{
          position: 'absolute',
          left: 0,
          width: 1080,
          top: CY - 230,
          height: 460,
          display: 'grid',
          placeItems: 'center',
          ...displayFace(p.font),
          fontSize: 400,
          lineHeight: 1,
          letterSpacing: '-0.04em',
          scale: String(mix(1.3, 1, inT) * mix(1, 0.86, outT)),
          opacity: inT * (1 - outT),
          filter: `blur(${mix(16, 0, inT) + outT * 14}px)`,
        }}
      >
        <span style={gradientText(`linear-gradient(170deg, ${p.textColor} 20%, ${p.accent} 95%)`, 400)}>{n}</span>
      </div>
    </>
  );
}

const Panel = ({ children, style }: { children: ReactNode; style: CSSProperties }) => (
  <div style={{ position: 'absolute', clipPath: 'polygon(22px 0, 100% 0, 100% calc(100% - 22px), calc(100% - 22px) 100%, 0 100%, 0 22px)', ...style }}>{children}</div>
);

export default function SessionCountdown(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();

  const live = prog(frame, LIVE - 2, 4);
  const stamp = prog(frame, LIVE - 8, 10, ease.in);
  const flash = keys(frame, [LIVE - 1, LIVE + 2, LIVE + 30], [0, 1, 0], [ease.out, ease.outSoft]);
  const shock = prog(frame, LIVE, 60, ease.out);
  const shakeK = frame >= LIVE ? Math.exp(-(frame - LIVE) / 6) : 0;
  const shake = `${(rand(frame * 2.3) - 0.5) * 30 * shakeK}px ${(rand(frame * 1.1 + 5) - 0.5) * 30 * shakeK}px`;
  const build = prog(frame, 0, LIVE, ease.inSoft);
  const outro = prog(frame, END - 24, 24, ease.inOut);
  const hostIn = prog(frame, 8, 30, ease.out);
  const eyebrowIn = prog(frame, 0, 24, ease.out);
  const initials = p.host
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
  const liveSize = p.liveWord.length > 5 ? 170 : 230;

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, color: p.textColor, fontFamily: FONTS.sora }}>
      <Backdrop
        base={p.background}
        frame={frame}
        grid={{ opacity: 0.08, size: 44, y: -frame * 0.2, color: '234,244,239' }}
        glows={[
          { x: CX, y: CY, size: mix(900, 1500, build), color: hexA(p.accent2, 0.42), opacity: 0.8 + 0.15 * Math.sin(frame / 30) },
          { x: CX, y: CY, size: mix(600, 1700, shock), color: hexA(p.pop, 0.4), opacity: live * (1 - shock * 0.4) },
          { x: 900, y: 300, size: 900, color: hexA(p.accent, 0.12), opacity: 0.7 },
        ]}
        grain={0}
        vignette={0.5}
      />

      <AbsoluteFill style={{ translate: shake, opacity: 1 - outro, scale: String(mix(1, 1.04, prog(frame, 0, END, ease.inOutSoft))) }}>
        <Dust frame={frame} width={W} height={H} count={55} color={p.accent} seed={3} speed={mix(0.6, 1.5, build)} opacity={0.4} />
        <Streaks frame={frame} start={LIVE - T.beats(2)} dur={T.beats(2)} direction="in" count={120} width={W} height={H} cx={CX} cy={CY} seed={6} intensity={0.6} color={p.accent} highlight="#ffffff" />
        <Streaks frame={frame} start={LIVE} dur={46} direction="out" count={170} width={W} height={H} cx={CX} cy={CY} seed={14} intensity={1.1} color={p.pop} highlight="#ffffff" />

        {/* Eyebrow */}
        <div
          style={{
            position: 'absolute',
            top: 170,
            width: W,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: 18,
            fontFamily: FONTS.majormono,
            fontSize: 36,
            letterSpacing: '0.26em',
            color: p.accent,
            opacity: eyebrowIn,
            translate: `0 ${(1 - eyebrowIn) * 20}px`,
          }}
        >
          <span style={{ width: 16, height: 16, borderRadius: '50%', background: p.pop, boxShadow: `0 0 16px ${p.pop}`, opacity: Math.floor(frame / 15) % 2 ? 0.35 : 1 }} />
          {p.eyebrow}
        </div>

        {/* Host card */}
        <Panel
          style={{
            left: 100,
            width: 880,
            top: 250,
            height: 190,
            background: hexA(p.surface, 0.95),
            borderLeft: `8px solid ${p.accent}`,
            opacity: clamp(hostIn * 1.4),
            translate: `${(1 - hostIn) * -60}px 0`,
            filter: hostIn < 1 ? `blur(${(1 - hostIn) * 10}px)` : undefined,
          }}
        >
          <div style={{ position: 'absolute', left: 44, top: 35, width: 120, height: 120, borderRadius: '50%', overflow: 'hidden', background: p.accent2, display: 'grid', placeItems: 'center', boxShadow: `0 0 0 4px ${p.background}, 0 0 0 7px ${p.accent}` }}>
            {p.hostPhoto ? <Img src={p.hostPhoto} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span style={{ ...displayFace('chakra'), fontSize: 56, color: p.background }}>{initials}</span>}
          </div>
          <div style={{ position: 'absolute', left: 200, top: 40, right: 40, ...displayFace(p.font), fontSize: p.host.length > 18 ? 48 : 58, lineHeight: 1.05, textTransform: p.font === 'chakra' ? 'uppercase' : undefined, whiteSpace: 'nowrap', overflow: 'hidden' }}>
            {p.host}
          </div>
          <div style={{ position: 'absolute', left: 200, top: 112, right: 40, fontSize: 34, opacity: 0.75, whiteSpace: 'nowrap', overflow: 'hidden' }}>{p.hostRole}</div>
        </Panel>

        {/* Ring + digits */}
        <Ring frame={frame} p={p} live={live} />
        {[5, 4, 3, 2, 1].map((n, i) => (
          <Digit key={n} n={n} frame={frame} at={COUNT_START + i * PER} p={p} />
        ))}

        {/* LIVE stamp */}
        {frame >= LIVE - 8 && (
          <div style={{ position: 'absolute', left: 0, width: W, top: CY - 150, height: 300, display: 'grid', placeItems: 'center', opacity: clamp(stamp * 2), scale: String(mix(2.2, 1, stamp)) }}>
            <div
              style={{
                rotate: '-7deg',
                padding: '10px 50px 18px',
                border: `12px solid ${p.pop}`,
                borderRadius: 18,
                display: 'flex',
                alignItems: 'center',
                gap: 30,
                ...displayFace(p.font),
                fontSize: liveSize,
                lineHeight: 1,
                textTransform: 'uppercase',
                color: p.pop,
                background: hexA(p.background, 0.7),
                boxShadow: `0 0 60px ${hexA(p.pop, 0.45)}`,
                position: 'relative',
              }}
            >
              <span style={{ width: liveSize * 0.28, height: liveSize * 0.28, borderRadius: '50%', background: p.pop, opacity: frame > LIVE + 40 && Math.floor(frame / 20) % 2 ? 0.3 : 1 }} />
              {p.liveWord}
              <Glint frame={frame} start={LIVE + T.beats(2)} dur={40} style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center' }}>
                <span style={{ ...displayFace(p.font), fontSize: liveSize, textTransform: 'uppercase', paddingLeft: liveSize * 0.4 }}>{p.liveWord}</span>
              </Glint>
            </div>
          </div>
        )}
        {frame >= LIVE && (
          <svg style={{ position: 'absolute', inset: 0 }} width={W} height={H}>
            <circle cx={CX} cy={CY} r={R + 40 + shock * 700} fill="none" stroke={p.pop} strokeWidth={mix(12, 1, shock)} opacity={(1 - shock) * 0.85} />
          </svg>
        )}

        {/* Under the ring: count label → session detail */}
        <div
          style={{
            position: 'absolute',
            top: CY + R + 90,
            width: W,
            textAlign: 'center',
            fontFamily: FONTS.majormono,
            fontSize: 38,
            letterSpacing: '0.24em',
            color: hexA(p.textColor, 0.75),
            opacity: prog(frame, COUNT_START, 20) * (1 - prog(frame, LIVE - 10, 10)),
          }}
        >
          {p.countLabel}
        </div>
        <Panel
          style={{
            left: 100,
            width: 880,
            top: CY + R + 170,
            height: 100,
            background: hexA(p.surface, 0.9),
            borderLeft: `8px solid ${p.accent2}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 20,
            fontSize: 42,
            whiteSpace: 'nowrap',
            opacity: prog(frame, 24, 24),
            translate: `0 ${(1 - prog(frame, 24, 30, ease.out)) * 40}px`,
          }}
        >
          <span style={{ color: p.accent, fontSize: 40 }}>✓</span>
          {p.docLine}
        </Panel>

        {/* Join link + time (after LIVE) */}
        <div
          style={{
            position: 'absolute',
            top: CY + R + 310,
            width: W,
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              padding: '26px 48px',
              clipPath: 'polygon(22px 0, 100% 0, 100% calc(100% - 22px), calc(100% - 22px) 100%, 0 100%, 0 22px)',
              ...displayFace('chakra'),
              fontSize: 52,
              color: p.background,
              background: p.accent,
              whiteSpace: 'nowrap',
              scale: String(prog(frame, LIVE + T.beats(1), 24, ease.backOut)),
              opacity: clamp(prog(frame, LIVE + T.beats(1), 8)),
            }}
          >
            Join → {p.join}
          </div>
        </div>
        <div
          style={{
            position: 'absolute',
            top: CY + R + 450,
            width: W,
            textAlign: 'center',
            fontFamily: FONTS.majormono,
            fontSize: 36,
            letterSpacing: '0.18em',
            color: hexA(p.textColor, 0.8),
            opacity: prog(frame, LIVE + T.beats(1.5), 20),
          }}
        >
          {p.when.toLowerCase()}
        </div>
      </AbsoluteFill>

      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% ${(CY / H) * 100}%, ${hexA('#ffffff', flash * 0.85)} 0%, ${hexA(p.pop, flash * 0.5)} 22%, transparent 55%)`, mixBlendMode: 'screen' }} />
      <FilmOverlay grain={0.06} vignette={0.45} frame={frame} />
    </AbsoluteFill>
  );
}
