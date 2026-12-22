import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, image, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, Dust, FilmOverlay, Glint, SweepReveal, clamp, displayFace, ease, hexA, keys, mix, prog, rand, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Live Countdown',
  category: 'tech',
  description: 'Webinar "starting soon" screen for a tech talk: the session title and agenda beside an Art Deco arch where a countdown ticks on the beat, hits LIVE with a flash, then a speaker lower-third slides in.',
  tags: ['webinar', 'countdown', 'live', 'lower third', 'speaker', 'starting soon'],
};

const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1920, height: 1080, fps: FPS, durationInFrames: T.bars(5) };

export const schema = z.object({
  eyebrow: text().default('Starting soon · Sala Live No. 07'),
  title: text().default('The Pipeline Playbook'),
  item1: text('Agenda 1').default('Attribution sales will trust'),
  item2: text('Agenda 2').default('Nurture after the replay'),
  item3: text('Agenda 3').default('Live Q&A with the team'),
  liveWord: text('Word at the hit').default('LIVE'),
  speakerName: text('Speaker name').default('Dana Okafor'),
  speakerRole: text('Speaker role').default('VP Marketing · Fieldnote'),
  speakerPhoto: image('Speaker photo (optional)').default(''),
  background: color().default('#E9E3F5'),
  surface: color().default('#D6CCEC'),
  ink: color('Text').default('#231942'),
  accent: color().default('#5E4AE3'),
  light: color('Spotlight').default('#F49CBB'),
  live: color('Live dot').default('#2EC4B6'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  gala: { background: '#0D0D0F', surface: '#1C1C20', ink: '#F3EDE2', accent: '#C9A45C', light: '#E8D9B5', live: '#E3173E', eyebrow: 'Doors open · Annual Summit', title: 'An Evening of Revenue', item1: 'Opening keynote', item2: 'CMO roundtable', item3: 'Awards & toasts', speakerName: 'Amara Lindqvist', speakerRole: 'CMO · Northpass' },
  ultraviolet: { background: '#12001F', surface: '#24003D', ink: '#FBEFFF', accent: '#B026FF', light: '#FF2E88', live: '#FFD600', eyebrow: 'Dev stream · Episode 31', title: 'Ship It Friday', item1: 'Webhooks v2 demo', item2: 'Rate limits, explained', item3: 'Your questions, live', speakerName: 'Kai Moreno', speakerRole: 'Staff Engineer · Sala' },
  frost: { background: '#E9EEF1', surface: '#D3DDE3', ink: '#17242E', accent: '#2F6F8F', light: '#A7C4D4', live: '#E4572E', eyebrow: 'Product office hours', title: 'What Shipped in January', speakerName: 'Jonas Berg', speakerRole: 'Head of Product · Sala' },
};

type P = z.infer<typeof schema>;

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 140;
};
function mixHex(a: string, b: string, t: number) {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(((pa >> s) & 255) * (1 - t) + ((pb >> s) & 255) * t);
  return `#${[16, 8, 0].map((s) => ch(s).toString(16).padStart(2, '0')).join('')}`;
}

const HIT = T.bars(3); // frame 360: we're live
const LT = HIT + T.beats(1); // lower third enters

/** Stepped Art Deco arch niche, 400 × 520 units; `draw` 0..1 strokes the frame in, `flood` 0..1 fills the niche with light. */
function Arch({ p, frame, draw, flood }: { p: P; frame: number; draw: number; flood: number }) {
  const arch = (i: number) => `M${i},520 L${i},200 A${200 - i},${200 - i} 0 0 1 ${400 - i},200 L${400 - i},520`;
  const len = 1500;
  const deep = mixHex(p.accent, '#000000', 0.5);
  const breathe = 0.5 + 0.08 * Math.sin(frame / 40);
  return (
    <svg viewBox="0 0 400 520" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible' }}>
      <defs>
        <linearGradient id="lc-n" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={deep} />
          <stop offset="0.8" stopColor={p.accent} />
          <stop offset="1" stopColor={mixHex(p.accent, p.light, 0.4)} />
        </linearGradient>
        <linearGradient id="lc-beam" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.8" />
          <stop offset="1" stopColor={p.light} stopOpacity="0.1" />
        </linearGradient>
        <radialGradient id="lc-pool">
          <stop offset="0" stopColor={p.light} stopOpacity="0.9" />
          <stop offset="1" stopColor={p.light} stopOpacity="0" />
        </radialGradient>
        <filter id="lc-soft" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="8" />
        </filter>
        <clipPath id="lc-clip">
          <path d={`${arch(44)} Z`} />
        </clipPath>
      </defs>
      <g opacity={clamp(draw * 1.5)}>
        <path d={`${arch(0)} Z`} transform="translate(12 12)" fill={hexA(p.ink, isDark(p.background) ? 0.45 : 0.9)} />
        <path d={`${arch(0)} Z`} fill={p.surface} />
        <path d={`${arch(22)} Z`} fill={mixHex(p.surface, p.background, 0.5)} />
        <path d={`${arch(44)} Z`} fill="url(#lc-n)" />
      </g>
      {[0, 22, 44].map((i, k) => (
        <path key={i} d={arch(i)} fill="none" stroke={p.ink} strokeWidth={k === 1 ? 2 : 3} strokeDasharray={len} strokeDashoffset={len * (1 - clamp(draw * 1.2 - k * 0.1))} />
      ))}
      <g clipPath="url(#lc-clip)" opacity={clamp(draw * 1.5)}>
        {Array.from({ length: 30 }, (_, i) => (
          <circle key={i} cx={60 + rand(i * 3.3) * 280} cy={70 + ((rand(i * 7.1) * 420 - frame * (0.1 + rand(i) * 0.2)) % 420 + 420) % 420} r={0.8 + rand(i * 1.7) * 1.8} fill="#ffffff" opacity={0.2 + rand(i * 5.1) * 0.5} />
        ))}
        <polygon points="180,40 220,40 340,520 60,520" fill="url(#lc-beam)" opacity={breathe + flood * 0.5} filter="url(#lc-soft)" style={{ mixBlendMode: 'screen' }} />
        <ellipse cx="200" cy="480" rx="170" ry="50" fill="url(#lc-pool)" opacity={0.7 + flood * 0.3} />      </g>
    </svg>
  );
}

export default function LiveCountdown(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const end = video.durationInFrames;
  const dark = isDark(p.background);

  // Camera: a slow push, and a small kick on the hit.
  const push = mix(1, 1.045, prog(frame, 0, end, ease.inOutSoft));
  const kick = frame >= HIT && frame < HIT + 14 ? Math.sin((frame - HIT) * 2.2) * (1 - (frame - HIT) / 14) * 6 : 0;
  const outro = prog(frame, end - 36, 36, ease.in);

  // Arch geometry on screen.
  const AH = 830;
  const AW = (AH * 400) / 520;
  const AX = 1210;
  const AY = H - AH;
  const nicheCX = AX + AW / 2;
  const nicheCY = AY + AH * 0.5;

  const draw = prog(frame, 0, 50, ease.inOutSoft);
  const flash = keys(frame, [HIT - 2, HIT + 2, HIT + 30], [0, 1, 0], [ease.out, ease.outSoft]);
  const flood = keys(frame, [HIT - 2, HIT + 3, HIT + 60], [0, 1, 0.25], [ease.out, ease.outSoft]);

  // The countdown: one number per second (two beats), each landing on the beat.
  const remaining = Math.max(0, Math.ceil((HIT - frame) / FPS));
  const tickStart = HIT - remaining * FPS;
  const tick = prog(frame, tickStart, 18, ease.out);
  const isLive = frame >= HIT;
  const numIn = prog(frame, 24, 30, ease.out);

  // Agenda chips pop on beats in bar 2; exit at the hit.
  const items = [p.item1, p.item2, p.item3].filter(Boolean);
  const chipsOut = prog(frame, HIT - 6, 24, ease.in);
  const LTIn = prog(frame, LT, 34, ease.out);
  const LTbar = prog(frame, LT - 6, 30, ease.inOutSoft);
  const liveBlink = 0.55 + 0.45 * Math.round(0.5 + 0.5 * Math.sin(frame / 9));

  const titleSize = p.title.length > 22 ? 112 : 128;
  const titleBlock = { ...displayFace('gloock'), fontSize: titleSize, lineHeight: 1, letterSpacing: '-0.02em' } as const;

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, color: p.ink, fontFamily: FONTS.syne }}>
      <AbsoluteFill style={{ scale: String(push), translate: `${kick}px ${kick * 0.4}px`, opacity: 1 - outro }}>
        <Backdrop
          base={p.background}
          frame={frame}
          grid={{ opacity: dark ? 0.08 : 0.18, size: 44, y: -frame * 0.15, color: dark ? '255,255,255' : '35,25,66' }}
          lift={dark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.55)'}
          glows={[
            { x: nicheCX, y: nicheCY + 120, size: 1500, color: hexA(p.light, dark ? 0.4 : 0.6), opacity: 0.85 + 0.15 * Math.sin(frame / 40) },
            { x: 260, y: 120, size: 1200, color: hexA(p.accent, dark ? 0.3 : 0.2), opacity: 0.9 },
          ]}
          grain={0}
          vignette={dark ? 0.5 : 0.08}
        />
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 6, background: p.ink, opacity: 0.85 }} />

        {/* the arch niche with the countdown inside */}
        <div style={{ position: 'absolute', left: AX, top: AY, width: AW, height: AH }}>
          <Arch p={p} frame={frame} draw={draw} flood={flood} />
        </div>

        {/* shockwave ring per tick, starting outside the digit */}
        {!isLive && frame > 40 && (
          <svg style={{ position: 'absolute', inset: 0, overflow: 'visible' }} width={W} height={H}>
            <circle cx={nicheCX} cy={nicheCY + 40} r={mix(190, 330, tick)} fill="none" stroke={hexA('#ffffff', 0.6 * (1 - tick))} strokeWidth={3} />
          </svg>
        )}
        {isLive && (
          <svg style={{ position: 'absolute', inset: 0, overflow: 'visible' }} width={W} height={H}>
            {[0, 8].map((d) => {
              const k = prog(frame, HIT + d, 50, ease.out);
              return <circle key={d} cx={nicheCX} cy={nicheCY + 40} r={mix(200, 620, k)} fill="none" stroke={hexA(d ? p.light : p.live, 0.8 * (1 - k))} strokeWidth={d ? 3 : 6} />;
            })}
          </svg>
        )}

        {/* the number / LIVE */}
        <div style={{ position: 'absolute', left: AX, width: AW, top: nicheCY - 150, height: 380, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
          {!isLive ? (
            <div style={{ ...displayFace('gloock'), fontSize: 340, lineHeight: 1, color: '#FBF8FF', opacity: numIn * clamp(tick * 2), scale: String(mix(1.18, 1, tick)), filter: `blur(${mix(10, 0, tick)}px)`, textShadow: `0 0 60px ${hexA(p.light, 0.7)}` }}>
              {remaining}
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: 28, scale: String(mix(1.25, 1, prog(frame, HIT, 26, ease.backOut))), opacity: prog(frame, HIT, 8) }}>
              <span style={{ width: 54, height: 54, borderRadius: '50%', background: p.live, boxShadow: `0 0 40px ${p.live}`, opacity: liveBlink }} />
              <span style={{ ...displayFace('gloock'), fontSize: p.liveWord.length > 5 ? 110 : 150, lineHeight: 1, color: '#FBF8FF', textShadow: `0 0 60px ${hexA(p.light, 0.8)}` }}>{p.liveWord}</span>
            </div>
          )}
          <div style={{ marginTop: 18, fontFamily: FONTS.spacemono, fontWeight: 700, fontSize: 44, letterSpacing: '0.2em', color: '#FBF8FF', opacity: numIn * 0.9 }}>
            {isLive ? 'ON AIR' : `00:${String(remaining).padStart(2, '0')}`}
          </div>
        </div>

        {/* left column: eyebrow, title, agenda */}
        <div style={{ position: 'absolute', left: 120, top: 150, width: 1040 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 22,
              whiteSpace: 'nowrap',
              fontFamily: FONTS.spacemono,
              fontWeight: 700,
              fontSize: p.eyebrow.length > 30 ? 34 : 38,
              letterSpacing: '0.2em',
              textTransform: 'uppercase',
              color: dark ? p.accent : p.ink,
              opacity: prog(frame, 10, 24),
              translate: `${mix(-30, 0, prog(frame, 10, 30))}px 0`,
            }}
          >
            <span style={{ width: 64, height: 4, background: 'currentColor' }} />
            {p.eyebrow}
          </div>
          <div style={{ position: 'relative', marginTop: 34 }}>
            <SweepReveal frame={frame} start={T.beats(1)} dur={40} style={{ ...titleBlock, color: p.ink }}>
              {p.title}
            </SweepReveal>
            <Glint frame={frame} start={HIT + T.beats(3)} dur={50} style={{ ...titleBlock, position: 'absolute', inset: 0 }}>
              {p.title}
            </Glint>
          </div>

          <div style={{ marginTop: 56, display: 'flex', flexDirection: 'column', gap: 22, opacity: 1 - chipsOut, translate: `0 ${-chipsOut * 30}px` }}>
            {items.map((it, i) => {
              const k = prog(frame, T.bars(1) + i * T.beat, 26, ease.backOut);
              return (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 26, opacity: clamp(k * 2), translate: `${mix(-40, 0, k)}px 0`, scale: String(mix(0.94, 1, k)), transformOrigin: 'left center' }}>
                  <span style={{ fontFamily: FONTS.spacemono, fontWeight: 700, fontSize: 44, color: p.accent, width: 70 }}>{String(i + 1).padStart(2, '0')}</span>
                  <span
                    style={{
                      padding: '14px 30px',
                      borderRadius: 999,
                      fontSize: 46,
                      fontWeight: 700,
                      background: dark ? hexA('#ffffff', 0.06) : hexA('#ffffff', 0.7),
                      border: `3px solid ${p.ink}`,
                      boxShadow: `6px 6px 0 ${p.ink}`,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {it}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* lower third: speaker */}
        {/* live viewer counter: keeps the hold alive */}
        <div
          style={{
            position: 'absolute',
            left: 120,
            top: 535,
            display: 'flex',
            alignItems: 'center',
            gap: 18,
            fontFamily: FONTS.spacemono,
            fontWeight: 700,
            fontSize: 44,
            letterSpacing: '0.08em',
            color: p.ink,
            opacity: prog(frame, LT + 40, 24),
            translate: `0 ${mix(24, 0, prog(frame, LT + 40, 30))}px`,
          }}
        >
          <span style={{ width: 18, height: 18, borderRadius: '50%', background: p.live, boxShadow: `0 0 16px ${p.live}`, opacity: liveBlink }} />
          {Math.round(mix(612, 1284, prog(frame, LT + 40, 150, ease.out))).toLocaleString('en-US')} watching
        </div>

        <div style={{ position: 'absolute', left: 120, top: 640, height: 260, width: 1040, opacity: clamp(LTIn * 2) }}>
          <div style={{ position: 'absolute', left: 0, top: 30, width: mix(0, 1040, LTbar), height: 200, background: p.accent, borderRadius: '110px 24px 24px 110px', border: `3px solid ${p.ink}`, boxShadow: `10px 10px 0 ${p.ink}` }} />
          <div style={{ position: 'absolute', left: 0, top: 0, width: 260, height: 260, scale: String(mix(0.6, 1, prog(frame, LT, 30, ease.backOut))) }}>
            <div style={{ width: '100%', height: '100%', borderRadius: '130px 130px 18px 18px', overflow: 'hidden', background: p.light, border: `4px solid ${p.ink}`, display: 'flex', alignItems: 'center', justifyContent: 'center', ...displayFace('gloock'), fontSize: 110, color: p.ink }}>
              {p.speakerPhoto ? (
                <Img src={p.speakerPhoto} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                p.speakerName
                  .split(' ')
                  .map((s) => s[0])
                  .join('')
                  .slice(0, 2)
              )}
            </div>
          </div>
          <div style={{ position: 'absolute', left: 310, top: 58, color: '#FBF8FF', opacity: prog(frame, LT + 8, 24), translate: `${mix(30, 0, prog(frame, LT + 8, 30))}px 0`, filter: `blur(${mix(8, 0, prog(frame, LT + 8, 24))}px)` }}>
            <div style={{ fontFamily: FONTS.syne, fontWeight: 800, fontSize: Math.min(68, 690 / Math.max(1, p.speakerName.length * 0.78)), lineHeight: 1, letterSpacing: '-0.01em', whiteSpace: 'nowrap' }}>{p.speakerName}</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 18, fontFamily: FONTS.spacemono, fontSize: Math.min(40, 640 / Math.max(1, p.speakerRole.length * 0.62)), letterSpacing: '0.04em', whiteSpace: 'nowrap', opacity: prog(frame, LT + 16, 24) }}>
              <span style={{ width: 18, height: 18, borderRadius: '50%', background: p.live, boxShadow: `0 0 16px ${p.live}`, opacity: liveBlink }} />
              {p.speakerRole}
            </div>
          </div>
        </div>

        <Dust frame={frame} width={W} height={H} count={40} color={dark ? p.light : '#ffffff'} seed={4} opacity={0.6} speed={0.7} />
      </AbsoluteFill>

      {/* the hit: a screen flash from the niche */}
      <AbsoluteFill style={{ background: `radial-gradient(circle at ${nicheCX}px ${nicheCY}px, ${hexA('#ffffff', flash * 0.85)} 0%, ${hexA(p.light, flash * 0.35)} 35%, transparent 70%)`, mixBlendMode: 'screen', pointerEvents: 'none' }} />
      <FilmOverlay grain={0.045} vignette={dark ? 0.45 : 0.2} frame={frame} />
    </AbsoluteFill>
  );
}
