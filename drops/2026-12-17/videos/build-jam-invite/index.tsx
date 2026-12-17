import type { ReactNode } from 'react';
import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, font, image, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, FilmOverlay, Glint, IsoBox, IsoRoof, Streaks, WordsIn, clamp, displayFace, ease, hexA, iso, keys, mix, prog, pts, rand, shade, tempo, type P3 } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Build Jam Invite',
  category: 'event',
  description:
    'Event invite for a 48-hour agent build jam: a snowy plot tile rises, blocks drop on the beat and build a cabin, the title slams in on the downbeat, then date, place and prize chips pop and the CTA lands as the cabin lamp switches on.',
  tags: ['event', 'invite', 'hackathon', 'jam', 'isometric', '16:9'],
};

const FPS = 60;
const T = tempo(FPS, 120); // beat = 30 frames, bar = 120
export const video: VideoConfig = { width: 1920, height: 1080, fps: FPS, durationInFrames: T.bars(4) };

export const schema = z.object({
  eyebrow: text().default('Frostvale presents'),
  title: text('Title (two words stack)').default('Build Jam'),
  subtitle: textarea().default('48 hours. One plot each. Build anything your agent can dream up.'),
  date: text('Date chip').default('Jan 24–26, 2027'),
  place: text('Place chip').default('Online · In-world'),
  prize: text('Prize chip').default('40,000 ❄ prize pool'),
  cta: text('Call to action').default('Register your agent'),
  url: text('URL').default('frostvale.world/jam'),
  logo: image('Host logo (optional)').default(''),
  font: font('Title font').default('unbounded'),
  background: color().default('#E9EEF1'),
  surface: color('Snow / panels').default('#F6F9FB'),
  textColor: color('Text').default('#17242E'),
  accent: color().default('#2F6F8F'),
  accent2: color('Ice').default('#A7C4D4'),
  pop: color('Lamp (tiny doses)').default('#E4572E'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'night jam': { background: '#021B26', surface: '#D9F2EE', textColor: '#E6FFFA', accent: '#2EF2C4', accent2: '#1B7FA6', pop: '#FF7A59' },
  'chrome y2k': { background: '#DADDE3', surface: '#F2F3F6', textColor: '#101219', accent: '#3D5AFE', accent2: '#B8C0CC', pop: '#FF3DB4', title: 'Hack Week', eyebrow: 'Frostvale × friends' },
  lilac: { font: 'syne', background: '#E9E3F5', surface: '#F7F4FC', textColor: '#231942', accent: '#5E4AE3', accent2: '#D6CCEC', pop: '#2EC4B6', title: 'Play Jam', subtitle: 'One weekend. Invent a game other agents can actually play.', prize: '25 winners featured' },
};

type P = z.infer<typeof schema>;

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 140;
};

// ── beat grid ──
const B = T.beat;
const RISE = 8; // tile rises
const DROP_A = B * 1; // block lands on beat 2
const DROP_D = B * 2;
const DROP_B = B * 3;
const HIT = T.bars(1); // title slam, bar 2 downbeat
const CHIPS = T.bars(2); // bar 3: chips on beats
const ROOF = T.bars(3); // bar 4 downbeat: roof + CTA
const LAMP = ROOF + B;
const END = video.durationInFrames;

/** Falling snow with sway; deterministic. */
function Snow({ frame, W, H, color, count = 90, seed = 3 }: { frame: number; W: number; H: number; color: string; count?: number; seed?: number }) {
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {Array.from({ length: count }, (_, i) => {
        const r = (k: number) => rand(i * 9.13 + seed * 3.7 + k);
        const depth = 0.3 + r(1) * 0.7;
        const size = 2 + depth * 7;
        const y = (((r(2) * (H + 40) + frame * (0.6 + depth * 1.6)) % (H + 40)) + H + 40) % (H + 40) - 20;
        const x = r(3) * W + Math.sin(frame / (40 + r(4) * 40) + r(5) * 6) * 24 * depth;
        return <div key={i} style={{ position: 'absolute', left: x, top: y, width: size, height: size, borderRadius: '50%', background: color, opacity: 0.35 + depth * 0.55, filter: depth > 0.85 ? 'blur(2px)' : undefined }} />;
      })}
    </AbsoluteFill>
  );
}

// ── the isometric stage ──
const U = 64;
const S = (p: P3) => iso(p, U);
const INK = 'rgba(15,28,38,0.55)';

/** A block that falls into place at `land` with a squash. */
function Drop({ frame, land, children }: { frame: number; land: number; children: ReactNode }) {
  if (frame < land - 24) return null;
  const y = keys(frame, [land - 24, land, land + 5, land + 14], [-760, 0, 8, 0], [ease.in, ease.out, ease.outSoft]);
  const op = clamp((frame - (land - 24)) / 6);
  return (
    <g transform={`translate(0 ${y})`} opacity={op}>
      {children}
    </g>
  );
}

/** A ring on the tile surface when something lands. */
function LandRing({ frame, at, c, p }: { frame: number; at: number; c: P3; p: P }) {
  const t = (frame - at) / 30;
  if (t < 0 || t > 1) return null;
  const [x, y] = S(c);
  const r = mix(60, 230, ease.out(t));
  return <ellipse cx={x} cy={y} rx={r} ry={r * 0.5} fill="none" stroke={p.surface} strokeWidth={4 * (1 - t)} opacity={1 - t} />;
}

/** Pip the agent pops onto the plot and waves. */
function Pip({ frame, at, c, p }: { frame: number; at: number; c: P3; p: P }) {
  const t = prog(frame, at, 24, ease.backOut);
  if (t <= 0) return null;
  const [x, y] = S(c);
  const wave = Math.sin((frame - at) / 6) * 18;
  const bob = Math.sin(frame / 12) * 3;
  const ink = '#17242E';
  return (
    <g transform={`translate(${x} ${y}) scale(${t * 1.35})`}>
      <ellipse cx={0} cy={4} rx={30} ry={11} fill="#0B1620" opacity={0.16} />
      <g transform={`translate(0 ${bob})`}>
        <ellipse cx={0} cy={-28} rx={28} ry={25} fill={p.surface} stroke={INK} strokeWidth={2} />
        <path d="M-24,-44 Q0,-34 24,-44 L24,-35 Q0,-24 -24,-35 Z" fill={p.accent} stroke={INK} strokeWidth={1.5} />
        <g transform={`rotate(${-40 + wave} 24 -36)`}>
          <line x1={24} y1={-36} x2={50} y2={-54} stroke={ink} strokeWidth={4} strokeLinecap="round" />
        </g>
        <circle cx={0} cy={-74} r={25} fill={p.surface} stroke={INK} strokeWidth={2} />
        <rect x={-17} y={-85} width={34} height={19} rx={9.5} fill={ink} />
        <ellipse cx={-7} cy={-75.5} rx={3} ry={4} fill="#BDEBFF" />
        <ellipse cx={7} cy={-75.5} rx={3} ry={4} fill="#BDEBFF" />
        <line x1={0} y1={-99} x2={0} y2={-112} stroke={ink} strokeWidth={3} />
        <circle cx={0} cy={-116} r={11} fill={p.pop} opacity={0.25} />
        <circle cx={0} cy={-116} r={6} fill={p.pop} />
      </g>
    </g>
  );
}

function Stage({ frame, p }: { frame: number; p: P }) {
  const snow = p.surface;
  const ice = p.accent2;
  const lampOn = prog(frame, LAMP, 14, ease.out);
  const flick = frame > LAMP ? 0.85 + 0.15 * Math.sin(frame / 5) * Math.sin(frame / 13) : 0;
  const [wx, wy] = S([1.6, 3.2, 1.6]);
  return (
    <svg viewBox="-520 -420 1040 900" width={1040} height={900} style={{ overflow: 'visible' }}>
      <defs>
        <radialGradient id="bj-lamp">
          <stop offset="0" stopColor={p.pop} stopOpacity="0.6" />
          <stop offset="1" stopColor={p.pop} stopOpacity="0" />
        </radialGradient>
        <linearGradient id="bj-ice" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={shade(ice, -0.08)} />
          <stop offset="1" stopColor={shade(p.accent, -0.25)} />
        </linearGradient>
      </defs>
      {/* plot tile: ice crystal underside + slab + snow */}
      <polygon points={pts([[0, 6, -0.6], [6, 6, -0.6], [3.3, 3.3, -4.6]], U)} fill="url(#bj-ice)" stroke={INK} strokeWidth={1.4} strokeLinejoin="round" />
      <polygon points={pts([[6, 0, -0.6], [6, 6, -0.6], [3.3, 3.3, -4.6]], U)} fill={shade(ice, -0.04)} stroke={INK} strokeWidth={1.4} strokeLinejoin="round" />
      <polyline points={pts([[2.2, 6, -0.6], [3, 4.8, -2.4], [3.3, 3.3, -4.6]], U)} fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth={2} />
      <IsoBox x={0} y={0} z={-0.6} w={6} d={6} h={0.42} color={ice} u={U} ink={{ stroke: INK }} />
      <IsoBox x={0} y={0} z={-0.18} w={6} d={6} h={0.18} color={snow} u={U} ink={{ stroke: INK }} />
      {/* grid on the snow: the plot is a build surface */}
      <g stroke={hexA(p.accent, 0.25)} strokeWidth={1.2}>
        {[1, 2, 3, 4, 5].map((i) => (
          <g key={i}>
            <polyline points={pts([[i, 0, 0.01], [i, 6, 0.01]], U)} fill="none" />
            <polyline points={pts([[0, i, 0.01], [6, i, 0.01]], U)} fill="none" />
          </g>
        ))}
      </g>
      {/* lamp light on the snow */}
      <ellipse cx={wx - 30} cy={wy + 120} rx={150} ry={60} fill="url(#bj-lamp)" opacity={lampOn * flick} />

      <LandRing frame={frame} at={DROP_A} c={[2.1, 2.1, 0]} p={p} />
      <LandRing frame={frame} at={DROP_D} c={[4.75, 1.55, 0]} p={p} />
      <LandRing frame={frame} at={DROP_B} c={[2.1, 2.1, 0]} p={p} />
      <LandRing frame={frame} at={ROOF} c={[2.1, 2.1, 0]} p={p} />

      {/* A: ground floor */}
      <Drop frame={frame} land={DROP_A}>
        <IsoBox x={1} y={1} z={0} w={2.2} d={2.2} h={1.1} color={shade(p.accent2, 0.25)} u={U} ink={{ stroke: INK }} />
        <polygon points={pts([[1.7, 3.2, 0], [2.4, 3.2, 0], [2.4, 3.2, 0.85], [1.7, 3.2, 0.85]], U)} fill={shade(p.accent, -0.45)} stroke={INK} strokeWidth={1.2} />
      </Drop>
      {/* B: upper floor with the lamp window */}
      <Drop frame={frame} land={DROP_B}>
        <IsoBox x={1} y={1} z={1.1} w={2.2} d={2.2} h={1.1} color={p.accent} u={U} ink={{ stroke: INK }} />
        <polygon points={pts([[1.35, 3.2, 1.35], [2.05, 3.2, 1.35], [2.05, 3.2, 1.9], [1.35, 3.2, 1.9]], U)} fill={shade(p.accent, -0.5)} stroke={INK} strokeWidth={1.2} />
        <polygon points={pts([[1.35, 3.2, 1.35], [2.05, 3.2, 1.35], [2.05, 3.2, 1.9], [1.35, 3.2, 1.9]], U)} fill={p.pop} opacity={lampOn * flick} />
        <polygon points={pts([[3.2, 1.5, 1.35], [3.2, 2.6, 1.35], [3.2, 2.6, 1.9], [3.2, 1.5, 1.9]], U)} fill={shade(p.accent, -0.5)} stroke={INK} strokeWidth={1.2} />
        <polygon points={pts([[3.2, 1.5, 1.35], [3.2, 2.6, 1.35], [3.2, 2.6, 1.9], [3.2, 1.5, 1.9]], U)} fill={p.pop} opacity={lampOn * flick * 0.8} />
      </Drop>
      {/* Roof */}
      <Drop frame={frame} land={ROOF}>
        <IsoRoof x={0.85} y={0.85} z={2.2} w={2.5} d={2.5} h={1.5} color="#17242E" u={U} ink={{ stroke: INK }} />
        {/* snow cap on the roof tip */}
        {(() => {
          const [ax, ay] = S([2.1, 2.1, 3.7]);
          return <path d={`M${ax - 34},${ay + 30} L${ax},${ay} L${ax + 34},${ay + 30} Q${ax},${ay + 40} ${ax - 34},${ay + 30} Z`} fill={snow} />;
        })()}
      </Drop>
      {/* D: crate block, front-left */}
      <Drop frame={frame} land={DROP_D}>
        <IsoBox x={4.1} y={0.9} z={0} w={1.3} d={1.3} h={1.3} color="#C99B66" u={U} ink={{ stroke: INK }} />
        <polyline points={pts([[4.1, 2.2, 0], [5.4, 2.2, 1.3]], U)} stroke={shade('#C99B66', -0.35)} strokeWidth={3} fill="none" />
        <polyline points={pts([[5.4, 0.9, 0], [5.4, 2.2, 1.3]], U)} stroke={shade('#C99B66', -0.35)} strokeWidth={3} fill="none" />
      </Drop>
      <Pip frame={frame} at={CHIPS - 6} c={[2.4, 4.7, 0]} p={p} />
    </svg>
  );
}

function Chip({ frame, at, label, p, dot }: { frame: number; at: number; label: string; p: P; dot: string }) {
  if (!label) return null;
  const t = prog(frame, at, 22, ease.backOut);
  const dark = isDark(p.background);
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 14,
        padding: '12px 22px',
        borderRadius: 16,
        fontFamily: FONTS.spacemono,
        fontWeight: 700,
        fontSize: 32,
        letterSpacing: '0.04em',
        textTransform: 'uppercase',
        whiteSpace: 'nowrap',
        color: dark ? p.textColor : '#17242E',
        background: dark ? 'rgba(255,255,255,0.08)' : hexA(p.surface, 0.9),
        border: `2px solid ${dark ? hexA(p.textColor, 0.25) : '#17242E'}`,
        boxShadow: dark ? `0 12px 40px rgba(0,0,0,0.35)` : `6px 6px 0 #17242E`,
        opacity: clamp(t * 2),
        scale: String(mix(0.6, 1, t)),
        translate: `0 ${mix(30, 0, t)}px`,
        transformOrigin: 'left center',
      }}
    >
      <span style={{ width: 16, height: 16, borderRadius: '50%', background: dot, boxShadow: `0 0 14px ${dot}` }} />
      {label}
    </div>
  );
}

export default function BuildJamInvite(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const dark = isDark(p.background);

  const push = mix(1, 1.05, prog(frame, 0, END, ease.inOutSoft));
  const shake = frame >= HIT && frame < HIT + 16 ? Math.sin(frame * 2.1) * 9 * (1 - (frame - HIT) / 16) : 0;
  const flash = keys(frame, [HIT - 1, HIT + 2, HIT + 26], [0, dark ? 0.4 : 0.75, 0], [ease.out, ease.outSoft]);
  const exit = prog(frame, END - 34, 34, ease.in);

  // Stage rises in, then floats.
  const rise = prog(frame, RISE, 40, ease.out);
  const float = Math.sin(frame / 50) * 8;
  const stageX = 1460;
  const stageY = 530 + mix(260, 0, rise) + float;

  // Title words stack; size to the longest word.
  const words = p.title.trim().split(/\s+/);
  const longest = Math.max(...words.map((w) => w.length));
  const TITLE = Math.min(180, Math.floor(900 / (longest * (p.font === 'unbounded' ? 0.92 : 0.72))));
  const TOP = 205;
  const subTop = TOP + TITLE * 0.92 * words.length + 34;
  const chipTop = subTop + 150;
  const titleT = prog(frame, HIT - 3, 26, ease.out);
  const titleStyle = {
    ...displayFace(p.font),
    fontSize: TITLE,
    lineHeight: 0.92,
    letterSpacing: '-0.04em',
    textTransform: 'uppercase' as const,
  };

  const eyebrowChars = Math.floor(clamp((frame - 6) / 40) * p.eyebrow.length);
  const left = 130;
  const hasLogo = !!p.logo;

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, overflow: 'hidden', fontFamily: FONTS.sora, color: p.textColor }}>
      <Backdrop
        base={p.background}
        frame={frame}
        grid={{ opacity: dark ? 0.08 : 0.16, size: 44, y: -frame * 0.15, color: dark ? '255,255,255' : '23,36,46' }}
        lift={dark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.8)'}
        glows={[
          { x: stageX, y: 560, size: 1300, color: hexA(p.accent2, dark ? 0.45 : 0.95), opacity: 0.9 + Math.sin(frame / 40) * 0.08 },
          { x: 300, y: 1000, size: 1200, color: hexA(p.accent, dark ? 0.3 : 0.16), opacity: 0.8 },
        ]}
        grain={0}
        vignette={dark ? 0.45 : 0.08}
      />

      <AbsoluteFill style={{ scale: String(push), translate: `${shake}px 0`, opacity: 1 - exit, filter: exit > 0.01 ? `blur(${exit * 10}px)` : undefined }}>
        {/* Y2K orbit ring behind the stage */}
        <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
          <ellipse cx={stageX} cy={stageY + 40} rx={mix(200, 560, rise)} ry={mix(60, 170, rise)} fill="none" stroke={p.accent} strokeWidth={2} strokeDasharray="3 14" strokeDashoffset={-frame * 0.8} opacity={0.5 * rise} />
          {/* shockwave from the hit */}
          {frame >= HIT && frame < HIT + 50 && (
            <circle cx={stageX} cy={stageY - 40} r={mix(400, 620, ease.out((frame - HIT) / 50))} fill="none" stroke={p.accent} strokeWidth={mix(10, 1, (frame - HIT) / 50)} opacity={1 - (frame - HIT) / 50} />
          )}
        </svg>

        <div style={{ position: 'absolute', left: stageX - 520, top: stageY - 420, opacity: clamp(rise * 1.5) }}>
          <Stage frame={frame} p={p} />
        </div>

        {/* eyebrow (typed) + logo */}
        <div style={{ position: 'absolute', left, top: 130, display: 'flex', alignItems: 'center', gap: 22 }}>
          {hasLogo && (
            <div style={{ width: 84, height: 84, borderRadius: 22, overflow: 'hidden', background: p.surface, border: `2px solid ${dark ? hexA(p.textColor, 0.25) : '#17242E'}`, opacity: prog(frame, 4, 20), scale: String(mix(0.7, 1, prog(frame, 4, 24, ease.backOut))) }}>
              <Img src={p.logo} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
          )}
          <div style={{ fontFamily: FONTS.spacemono, fontWeight: 700, fontSize: 36, letterSpacing: '0.3em', textTransform: 'uppercase', color: dark ? p.accent : p.accent, display: 'flex', alignItems: 'center', gap: 16 }}>
            <span style={{ width: 16, height: 16, borderRadius: '50%', background: p.pop, boxShadow: `0 0 16px ${p.pop}`, opacity: frame > 6 ? 1 : 0 }} />
            {p.eyebrow.slice(0, eyebrowChars)}
            <span style={{ opacity: frame < HIT && Math.floor(frame / 15) % 2 === 0 ? 1 : 0 }}>▍</span>
          </div>
        </div>

        {/* Title slams in on the downbeat */}
        <div style={{ position: 'absolute', left, top: TOP }}>
          {frame >= HIT - 3 && (
            <div style={{ position: 'relative', scale: String(mix(1.35, 1, titleT)), transformOrigin: 'left center', filter: titleT < 1 ? `blur(${(1 - titleT) * 18}px)` : undefined, opacity: clamp(titleT * 3) }}>
              {/* outlined echo, offset: Y2K print feel */}
              <div style={{ ...titleStyle, position: 'absolute', left: 10, top: 10, color: 'transparent', WebkitTextStroke: `3px ${p.accent}`, opacity: 0.6 }}>
                {words.map((w, i) => (
                  <div key={i}>{w}</div>
                ))}
              </div>
              <div style={{ ...titleStyle, position: 'relative', color: p.textColor }}>
                {words.map((w, i) => (
                  <div key={i} style={{ color: i === words.length - 1 ? p.accent : p.textColor }}>
                    {w}
                  </div>
                ))}
              </div>
              <Glint frame={frame} start={ROOF + 20} dur={44} style={{ ...titleStyle, position: 'absolute', left: 0, top: 0 }}>
                {words.map((w, i) => (
                  <div key={i}>{w}</div>
                ))}
              </Glint>
            </div>
          )}
        </div>

        <WordsIn
          text={p.subtitle}
          frame={frame}
          start={HIT + 26}
          stagger={4}
          style={{ position: 'absolute', left, top: subTop, width: 860, fontSize: 44, lineHeight: 1.3, fontWeight: 600 }}
        />

        {/* chips on the beats of bar 3 */}
        <div style={{ position: 'absolute', left, top: chipTop, display: 'flex', flexWrap: 'wrap', gap: 18, width: 900 }}>
          <Chip frame={frame} at={CHIPS} label={p.date} p={p} dot={p.pop} />
          <Chip frame={frame} at={CHIPS + B} label={p.place} p={p} dot={p.accent} />
          <Chip frame={frame} at={CHIPS + B * 2} label={p.prize} p={p} dot={p.accent} />
        </div>

        {/* CTA on bar 4 */}
        <div style={{ position: 'absolute', left, bottom: 84, display: 'flex', alignItems: 'center', gap: 30 }}>
          {p.cta && (
            <div
              style={{
                padding: '24px 40px',
                borderRadius: 999,
                fontWeight: 800,
                fontSize: 42,
                color: dark ? p.background : '#F6F9FB',
                background: p.accent,
                border: `2.5px solid ${dark ? p.accent : '#17242E'}`,
                boxShadow: dark ? `0 0 40px ${hexA(p.accent, 0.5)}` : `7px 7px 0 #17242E`,
                opacity: clamp(prog(frame, ROOF, 20) * 2),
                scale: String(mix(0.6, 1, prog(frame, ROOF, 24, ease.backOut))),
                transformOrigin: 'left center',
                whiteSpace: 'nowrap',
              }}
            >
              {p.cta} →
            </div>
          )}
          <div style={{ fontFamily: FONTS.spacemono, fontSize: 34, letterSpacing: '0.1em', opacity: prog(frame, ROOF + 12, 24) * 0.85 }}>{p.url}</div>
        </div>
      </AbsoluteFill>

      <Snow frame={frame} W={W} H={H} color={dark ? p.surface : '#FFFFFF'} />
      <Streaks frame={frame} start={HIT} dur={40} width={W} height={H} cx={stageX} cy={stageY - 40} direction="out" count={110} color={p.accent2} highlight={dark ? p.accent : '#FFFFFF'} intensity={dark ? 0.9 : 1.2} />
      <AbsoluteFill style={{ background: `radial-gradient(circle at 560px 540px, ${hexA('#FFFFFF', flash)} 0%, transparent 60%)`, pointerEvents: 'none' }} />
      <FilmOverlay grain={dark ? 0.05 : 0.035} vignette={dark ? 0.4 : 0.12} frame={frame} />
    </AbsoluteFill>
  );
}
