import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, font, image, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, Dust, FilmOverlay, WordsIn, clamp, displayFace, ease, hexA, keys, mix, prog, tempo, typed } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Demo Lower Third',
  category: 'lower-third',
  description:
    'Streetwear lower-third for live demos and launch streams: a molten bar wipes in on the beat, the speaker avatar pops in a spinning ring, the name slams in heavy gothic type, a HUD tag types itself on and a stat counts up, then it all wipes out.',
  tags: ['lower third', 'name', 'stream', 'demo', 'kiln'],
};

const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1920, height: 1080, fps: FPS, durationInFrames: T.bars(4) };

export const schema = z.object({
  name: text().default('Maya Okafor'),
  role: text().default('Founder, Kiln · ex-infra at Stripe'),
  tag: text('HUD tag').default('LIVE DEMO · KILN 1.0'),
  statLabel: text('Stat label (empty to hide)').default('SESSIONS KEPT'),
  statValue: text('Stat value').default('1,284'),
  ticker: text('Ticker (empty to hide)').default('kiln resume auth-refactor  ·  kiln grep "rate limit"  ·  kiln sync --all  ·  412 days of sessions, kept'),
  avatar: image('Avatar (optional)').default(''),
  initials: text('Initials (no avatar)').default('MO'),
  background: image('Background footage still (optional)').default(''),
  font: font('Name font').default('dela'),
  backdrop: color('Backdrop').default('#1A0A06'),
  surface: color('Plate').default('#2E120B'),
  accent: color().default('#FF4D00'),
  accent2: color('Second accent').default('#FFB000'),
  textColor: color('Text').default('#FFEDE0'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  gold: { backdrop: '#0D0D0F', surface: '#1C1C20', accent: '#C9A45C', accent2: '#E8D9B5', textColor: '#F3EDE2', font: 'bodoni', tag: 'KEYNOTE · KILN 1.0' },
  acid: { backdrop: '#0B0B0B', surface: '#1A1A1A', accent: '#C6FF00', accent2: '#FF00E5', textColor: '#F0FFE0', name: 'Dev Raman', role: 'Staff Engineer, Kiln', initials: 'DR' },
  'no-stat': { statLabel: '', name: 'Lena Fischer', role: 'Head of Developer Relations', initials: 'LF', tag: 'OFFICE HOURS · EP 12' },
  cherry: { backdrop: '#2A0A10', surface: '#3F1019', accent: '#E3173E', accent2: '#F7B32B', textColor: '#FFE8E0' },
};

type P = z.infer<typeof schema>;

/** Count a formatted number (e.g. "1,284") up from 0, keeping its separators. */
function countUp(value: string, t: number) {
  const digits = value.replace(/[^0-9]/g, '');
  if (!digits) return value;
  const n = Math.round(Number(digits) * t);
  const s = n.toLocaleString('en-US');
  return value.includes(',') ? s : String(n);
}

export default function DemoLowerThird(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();

  const IN = T.beats(1); // bar wipes in on beat 1
  const OUT = T.bars(3) + T.beats(2); // wipes out on beat 3 of bar 4
  const end = video.durationInFrames;

  // Geometry (bottom-left, inside the safe area)
  const left = 110;
  const plateH = 220;
  const top = H - 160 - plateH;
  const avatarD = 190;
  const textX = left + avatarD + 56;
  const nameSize = p.name.length > 16 ? 76 : 92;
  const plateW = Math.min(W - left - 110, Math.max(1060, textX - left + Math.max(p.name.length * nameSize * 0.82, p.role.length * 22) + (p.statLabel ? 360 : 100)));

  const wipeIn = prog(frame, IN, 26, ease.out);
  const wipeOut = prog(frame, OUT, 22, ease.in);
  const plateVis = wipeIn * (1 - wipeOut);
  const accentIn = prog(frame, IN - 6, 22, ease.out);
  const accentOut = prog(frame, OUT + 6, 20, ease.in);
  const avatarPop = prog(frame, IN + 10, 22, ease.backOut);
  const nameT = prog(frame, IN + 16, 26, ease.out);
  const tagStart = T.beats(2);
  const statT = prog(frame, T.beats(3), T.beats(3), ease.outSoft);
  const statIn = prog(frame, T.beats(3), 18, ease.out);
  const shimmer = ((frame - IN) % 90) / 90; // sweeps every 1.5 s
  const exitFade = 1 - prog(frame, OUT + 4, 24, ease.in);
  const hit = keys(frame, [IN + 10, IN + 14, IN + 40], [0, 1, 0], [ease.out, ease.outSoft]);

  return (
    <AbsoluteFill style={{ backgroundColor: p.backdrop, color: p.textColor, fontFamily: FONTS.familjen }}>
      {/* Footage still (or a stage-like backdrop so the template previews well) */}
      {p.background ? (
        <Img src={p.background} style={{ position: 'absolute', inset: 0, width: W, height: H, objectFit: 'cover', scale: String(mix(1.02, 1.06, frame / end)) }} />
      ) : (
        <Backdrop
          base={p.backdrop}
          frame={frame}
          grid={{ opacity: 0.06, size: 44, y: -frame * 0.15 }}
          glows={[
            { x: W * 0.72, y: H * 0.34, size: 1300, color: hexA(p.accent, 0.3), opacity: 0.7 + 0.2 * Math.sin(frame / 40) },
            { x: W * 0.2, y: H * 0.15, size: 900, color: hexA(p.accent2, 0.18), opacity: 0.6 },
          ]}
          grain={0}
          vignette={0.4}
        />
      )}
      {!p.background && (
        <>
          {/* preview-only: oversized outline type drifting like a stage backdrop */}
          <div
            style={{
              position: 'absolute',
              right: -120 + frame * 0.25,
              top: 40,
              ...displayFace('dela'),
              fontSize: 520,
              lineHeight: 1,
              color: 'transparent',
              WebkitTextStroke: `2px ${hexA(p.accent, 0.22)}`,
              letterSpacing: '-0.04em',
              whiteSpace: 'nowrap',
            }}
          >
            LIVE
          </div>
          <Dust frame={frame} width={W} height={H} count={40} color={p.accent2} seed={9} speed={0.6} opacity={0.35} />
        </>
      )}
      {/* bottom scrim so the third reads on any footage */}
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 520, background: `linear-gradient(0deg, ${hexA('#000000', 0.55 * plateVis)} 0%, transparent 100%)` }} />

      <div style={{ position: 'absolute', inset: 0, opacity: exitFade }}>
        {/* molten accent bar, leads the wipe */}
        <div
          style={{
            position: 'absolute',
            left: left - 30,
            top: top + plateH - 18,
            width: (plateW + 60) * accentIn * (1 - accentOut),
            height: 18,
            transform: 'skewX(-14deg)',
            background: `linear-gradient(90deg, ${p.accent2}, ${p.accent} 45%, ${p.accent})`,
            boxShadow: `0 0 40px ${hexA(p.accent, 0.7)}`,
            overflow: 'hidden',
          }}
        >
          <div style={{ position: 'absolute', top: 0, bottom: 0, left: `${mix(-20, 120, shimmer)}%`, width: '14%', background: `linear-gradient(90deg, transparent, ${hexA('#ffffff', 0.7)}, transparent)` }} />
        </div>

        {/* command ticker under the bar */}
        {p.ticker && (
          <div
            style={{
              position: 'absolute',
              left: left - 20,
              top: top + plateH + 12,
              width: plateW + 20,
              height: 40,
              overflow: 'hidden',
              opacity: prog(frame, IN + 40, 20) * (1 - wipeOut),
              maskImage: 'linear-gradient(90deg, transparent, black 6%, black 94%, transparent)',
              WebkitMaskImage: 'linear-gradient(90deg, transparent, black 6%, black 94%, transparent)',
            }}
          >
            <div style={{ position: 'absolute', left: -((frame * 1.6) % 1600), top: 4, whiteSpace: 'pre', fontFamily: FONTS.chakra, fontWeight: 700, fontSize: 26, letterSpacing: '0.08em', color: hexA(p.textColor, 0.7) }}>
              {`${p.ticker}     ·     ${p.ticker}     ·     ${p.ticker}     ·     ${p.ticker}`}
            </div>
          </div>
        )}

        {/* plate */}
        <div
          style={{
            position: 'absolute',
            left,
            top,
            width: plateW,
            height: plateH - 18,
            transform: 'skewX(-14deg)',
            transformOrigin: 'bottom left',
            background: `linear-gradient(100deg, ${hexA(p.surface, 0.96)} 0%, ${hexA(p.surface, 0.88)} 70%, ${hexA(p.surface, 0.7)} 100%)`,
            border: `1px solid ${hexA(p.textColor, 0.1)}`,
            boxShadow: `0 30px 80px rgba(0,0,0,0.45), inset 0 1px 0 ${hexA('#ffffff', 0.08)}`,
            clipPath: `inset(0 ${(1 - plateVis) * 100}% 0 0)`,
          }}
        />

        {/* HUD tag above the plate, types on */}
        <div
          style={{
            position: 'absolute',
            left: textX - 8,
            top: top - 66,
            padding: '10px 22px',
            background: p.accent,
            color: p.backdrop,
            fontFamily: FONTS.chakra,
            fontWeight: 700,
            fontSize: 34,
            letterSpacing: '0.18em',
            transform: 'skewX(-14deg)',
            opacity: clamp(prog(frame, tagStart, 8) * (1 - wipeOut)),
            whiteSpace: 'pre',
            minWidth: 40,
          }}
        >
          <span style={{ display: 'inline-block', transform: 'skewX(14deg)' }}>
            <span style={{ display: 'inline-block', width: 14, height: 14, borderRadius: 7, marginRight: 14, verticalAlign: 'middle', background: p.backdrop, opacity: 0.4 + 0.6 * (0.5 + 0.5 * Math.cos((frame / 60) * Math.PI * 2)) }} />
            {typed(frame, tagStart, FPS, 34, p.tag)}
            <span style={{ opacity: frame % 30 < 15 ? 1 : 0 }}>▌</span>
          </span>
        </div>

        {/* avatar in a spinning ring */}
        <div
          style={{
            position: 'absolute',
            left: left + 6,
            top: top + (plateH - 18 - avatarD) / 2 - 2,
            width: avatarD,
            height: avatarD,
            scale: String(avatarPop * (1 - wipeOut)),
          }}
        >
          <svg width={avatarD} height={avatarD} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
            <circle cx={avatarD / 2} cy={avatarD / 2} r={avatarD / 2 - 4} fill="none" stroke={p.accent2} strokeWidth={4} strokeDasharray="18 10" transform={`rotate(${frame * 0.8} ${avatarD / 2} ${avatarD / 2})`} />
            <circle cx={avatarD / 2} cy={avatarD / 2} r={avatarD / 2 + 10 + hit * 26} fill="none" stroke={p.accent} strokeWidth={mix(6, 1, hit)} opacity={hit * 0.8} />
          </svg>
          <div
            style={{
              position: 'absolute',
              inset: 14,
              borderRadius: '50%',
              overflow: 'hidden',
              background: `radial-gradient(circle at 35% 30%, ${p.accent2}, ${p.accent} 60%, ${hexA(p.accent, 0.8)})`,
              display: 'grid',
              placeItems: 'center',
              boxShadow: `0 0 0 4px ${p.surface}, 0 0 40px ${hexA(p.accent, 0.5)}`,
            }}
          >
            {p.avatar ? (
              <Img src={p.avatar} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              <span style={{ ...displayFace('dela'), fontSize: 62, color: p.backdrop, letterSpacing: '-0.02em' }}>{p.initials}</span>
            )}
          </div>
        </div>

        {/* name + role */}
        <div style={{ position: 'absolute', left: textX, top: top + 30, width: plateW - (textX - left) - 40 }}>
          <div
            style={{
              ...displayFace(p.font),
              fontSize: nameSize,
              lineHeight: 1,
              letterSpacing: '-0.03em',
              whiteSpace: 'nowrap',
              color: p.textColor,
              textShadow: `0 6px 0 ${hexA(p.accent, 0.9)}`,
              opacity: clamp(nameT * 1.3) * (1 - wipeOut),
              translate: `${mix(-50, 0, nameT) - wipeOut * 40}px 0`,
              filter: nameT < 1 ? `blur(${(1 - nameT) * 12}px)` : undefined,
            }}
          >
            {p.name}
          </div>
          <div style={{ opacity: 1 - wipeOut }}>
            <WordsIn text={p.role} frame={frame} start={IN + 30} stagger={4} style={{ marginTop: 22, fontSize: 46, fontWeight: 500, color: hexA(p.textColor, 0.82) }} />
          </div>
        </div>

        {/* stat on the right end of the plate */}
        {p.statLabel && (
          <div
            style={{
              position: 'absolute',
              right: W - (left + plateW) + 50,
              top: top + 40,
              textAlign: 'right',
              opacity: statIn * (1 - wipeOut),
              translate: `0 ${mix(20, 0, statIn)}px`,
            }}
          >
            <div style={{ fontFamily: FONTS.chakra, fontWeight: 700, fontSize: 24, letterSpacing: '0.3em', color: p.accent2 }}>{p.statLabel}</div>
            <div style={{ fontFamily: FONTS.chakra, fontWeight: 700, fontSize: 72, lineHeight: 1.1, color: p.textColor, fontVariantNumeric: 'tabular-nums' }}>{countUp(p.statValue, statT)}</div>
          </div>
        )}
      </div>

      <FilmOverlay grain={0.05} vignette={p.background ? 0.25 : 0.45} frame={frame} />
    </AbsoluteFill>
  );
}
