import { AbsoluteFill, Img, useCurrentFrame } from 'remotion';
import { z } from 'zod';
import { color, font, image, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, Dust, FilmOverlay, Glint, SweepReveal, WordsIn, clamp, displayFace, ease, gradientText, hexA, keys, mix, prog, tempo, typed } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'CLI Release',
  category: 'tech',
  description: 'Developer release film: a terminal types the release command and ticks its output on the beat, then snaps back into a chrome window as the version number lands, followed by feature chips and the install command.',
  tags: ['release', 'cli', 'developer', 'terminal', 'changelog', 'tech'],
};

// 60 fps on a 120 BPM grid: beat = 30 frames, bar = 120. 5 bars = 10 s.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1920, height: 1080, fps: FPS, durationInFrames: T.bars(5) };

export const schema = z.object({
  product: text('Product').default('Burnish'),
  version: text('Version').default('2.0'),
  command: text('Command').default('burnish release 2.0 --sign'),
  output: textarea('Output lines (one per line)').default('lint          0.8s\nversion       1.9.4 → 2.0.0\nchangelog     14 entries\nsigned        sigstore · slsa 3\npublished     npm · pypi · registry'),
  done: text('Final line').default('released burnish@2.0.0 in 11.2s'),
  tagline: text().default('Releases, polished.'),
  feature1: text('Feature 1').default('Signed builds by default'),
  feature2: text('Feature 2').default('Monorepo releases'),
  feature3: text('Feature 3').default('3× faster publish'),
  install: text('Install command').default('npm i -g burnish'),
  url: text('URL').default('burnish.dev/2.0'),
  font: font('Display font').default('unbounded'),
  background: color().default('#DADDE3'),
  screen: color('Terminal screen').default('#0E1120'),
  accent: color().default('#3D5AFE'),
  pop: color('Pop').default('#FF3DB4'),
  textColor: color('Text').default('#101219'),
  logo: image('Logo (optional)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  blueprint: { background: '#0F3B8C', textColor: '#EAF2FF', accent: '#7FB2FF', pop: '#FFDD00', screen: '#071E4A' },
  acid: { background: '#0B0B0B', textColor: '#F0FFE0', accent: '#C6FF00', pop: '#FF00E5', screen: '#141414', font: 'archivo' },
  lilac: { background: '#E9E3F5', textColor: '#231942', accent: '#5E4AE3', pop: '#2EC4B6', screen: '#1E1638', version: '2.1', command: 'burnish release 2.1 --beta', done: 'released burnish@2.1.0-beta.1' },
};

type P = z.infer<typeof schema>;

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 140;
};
const CHROME = 'linear-gradient(165deg, #FFFFFF 0%, #CDD2DB 30%, #F5F6F9 52%, #A7AEBB 78%, #E4E7EC 100%)';

// Native terminal window size; the camera scales it about its top-left corner.
const TW = 1100;
const TH = 700;
const IMPACT = T.bars(1);
// Where the window settles after the pull-back (top-left + scale).
const WX = 975;
const WY = 205;
const WS = 0.75;

function TerminalWindow({ frame, p }: { frame: number; p: P }) {
  const fs = 30;
  const lines = p.output.split('\n').filter(Boolean).slice(0, 6);
  const typeStart = 14;
  const cmd = typed(frame, typeStart, FPS, 22, p.command);
  const typedDone = typeStart + Math.ceil((p.command.length / 22) * FPS);
  const lineStep = Math.max(6, Math.floor((IMPACT - 10 - typedDone) / Math.max(1, lines.length)));
  const blinkOn = Math.floor(frame / 15) % 2 === 0;
  const tick = p.accent === '#3D5AFE' ? '#7C93FF' : p.accent;
  const doneAt = IMPACT + 34;
  return (
    <div style={{ width: TW, height: TH, borderRadius: 46, padding: 22, background: CHROME, boxSizing: 'border-box', boxShadow: `22px 26px 0 ${hexA(p.textColor, isDark(p.background) ? 0 : 0.85)}, 0 60px 120px rgba(11,16,48,0.35), inset 0 3px 0 rgba(255,255,255,0.9), inset 0 -3px 0 rgba(0,0,0,0.15)` }}>
      <div style={{ height: 62, display: 'flex', alignItems: 'center', gap: 14, paddingLeft: 14 }}>
        {[p.pop, '#9AA2B1', '#9AA2B1'].map((c, i) => (
          <span key={i} style={{ width: 20, height: 20, borderRadius: '50%', background: c, boxShadow: 'inset 0 -2px 3px rgba(0,0,0,0.3), inset 0 2px 2px rgba(255,255,255,0.6)' }} />
        ))}
        <span style={{ marginLeft: 'auto', marginRight: 22, fontFamily: FONTS.spacemono, fontSize: 20, color: '#4A5060', letterSpacing: '0.14em', textTransform: 'uppercase' }}>~/{p.product.toLowerCase()} — zsh</span>
      </div>
      <div
        style={{
          position: 'relative',
          height: TH - 62 - 44,
          borderRadius: 28,
          overflow: 'hidden',
          background: `radial-gradient(ellipse 90% 70% at 30% 0%, ${hexA(p.accent, 0.22)} 0%, transparent 70%), ${p.screen}`,
          boxShadow: 'inset 0 4px 14px rgba(0,0,0,0.6)',
          padding: '34px 40px',
          boxSizing: 'border-box',
          fontFamily: FONTS.spacemono,
          fontSize: fs,
          lineHeight: 1.6,
          color: '#C9D0E0',
          whiteSpace: 'pre',
        }}
      >
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'repeating-linear-gradient(0deg, rgba(255,255,255,0.03) 0 1px, transparent 1px 3px)', translate: `0 ${(frame * 0.5) % 3}px` }} />
        <div style={{ position: 'relative' }}>
          <div>
            <span style={{ color: p.pop }}>❯ </span>
            <span style={{ color: '#FFFFFF' }}>{cmd}</span>
            {frame < typedDone + 4 && <span style={{ display: 'inline-block', width: fs * 0.6, height: fs * 1.05, verticalAlign: 'middle', background: blinkOn ? tick : 'transparent' }} />}
          </div>
          {lines.map((l, i) => {
            const at = typedDone + 6 + i * lineStep;
            const t = prog(frame, at, 10, ease.out);
            if (frame < at) return null;
            return (
              <div key={i} style={{ opacity: t, translate: `${(1 - t) * -16}px 0` }}>
                <span style={{ color: tick }}>✓ </span>
                {l}
              </div>
            );
          })}
          {frame >= doneAt && (
            <div style={{ color: p.pop, opacity: prog(frame, doneAt, 12), marginTop: 6, fontWeight: 700 }}>
              ★ {p.done}
            </div>
          )}
          {frame >= typedDone + 4 && (
            <div>
              <span style={{ color: p.pop }}>❯ </span>
              <span style={{ display: 'inline-block', width: fs * 0.6, height: fs * 1.05, verticalAlign: 'middle', background: blinkOn ? tick : 'transparent', boxShadow: blinkOn ? `0 0 ${fs}px ${p.accent}` : undefined }} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Chip({ label, frame, at, dot, p }: { label: string; frame: number; at: number; dot: string; p: P }) {
  if (!label) return null;
  const t = prog(frame, at, 24, ease.backOut);
  const o = clamp(prog(frame, at, 10));
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 20,
        padding: '16px 32px 16px 24px',
        borderRadius: 999,
        fontFamily: FONTS.sora,
        fontWeight: 600,
        fontSize: 44,
        color: '#101219',
        background: CHROME,
        border: '1px solid rgba(16,18,25,0.18)',
        boxShadow: `0 14px 40px rgba(11,16,48,0.22), inset 0 2px 0 #fff`,
        whiteSpace: 'nowrap',
        opacity: o,
        scale: String(mix(0.7, 1, t)),
        translate: `${(1 - t) * -40}px 0`,
        transformOrigin: 'left center',
      }}
    >
      <span style={{ width: 22, height: 22, borderRadius: '50%', background: dot, boxShadow: `0 0 18px ${dot}` }} />
      {label}
    </div>
  );
}

export default function CliRelease(p: P) {
  const frame = useCurrentFrame();
  const W = video.width;
  const H = video.height;
  const end = video.durationInFrames;
  const dark = isDark(p.background);

  // Camera on the terminal: zoomed in on the prompt, then snaps back on the downbeat.
  const pre = prog(frame, 0, IMPACT, ease.inSoft);
  const pull = prog(frame, IMPACT - 4, 44, ease.out);
  const s = mix(mix(2.15, 2.3, pre), WS, pull);
  const tlx = mix(mix(-60, -90, pre), WX, pull);
  const tly = mix(mix(-40, -60, pre), WY, pull);
  const shake = frame >= IMPACT && frame < IMPACT + 16 ? Math.sin(frame * 2.3) * (1 - (frame - IMPACT) / 16) * 10 : 0;

  const flash = keys(frame, [IMPACT - 2, IMPACT + 2, IMPACT + 28], [0, 1, 0], [ease.out, ease.outSoft]);
  const ring = prog(frame, IMPACT, 60, ease.out);
  const ring2 = prog(frame, IMPACT + 6, 70, ease.out);
  const push = mix(1, 1.04, prog(frame, IMPACT, end - IMPACT, ease.inOutSoft));
  const outro = prog(frame, end - 40, 40, ease.inOut);
  const wcx = WX + (TW * WS) / 2;
  const wcy = WY + (TH * WS) / 2;

  const VER = p.version.length > 4 ? 250 : 330;
  const titleTop = 150;
  const verBlock = { position: 'absolute' as const, left: 150, top: titleTop + 56, ...displayFace(p.font), fontSize: VER, lineHeight: 1, letterSpacing: '-0.05em', whiteSpace: 'nowrap' as const };
  const grad = `linear-gradient(160deg, ${p.textColor} 0%, ${p.textColor} 45%, ${p.accent} 120%)`;
  const after = frame >= IMPACT;
  const B3 = T.bars(2);
  const B4 = T.bars(3);

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, color: p.textColor, fontFamily: FONTS.sora }}>
      <Backdrop
        base={p.background}
        frame={frame}
        grid={{ opacity: dark ? 0.08 : 0.16, size: 44, y: -frame * 0.15, color: dark ? '255,255,255' : '16,18,25' }}
        lift={dark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.75)'}
        glows={[
          { x: wcx, y: wcy, size: 1500, color: hexA(p.accent, dark ? 0.45 : 0.35), opacity: 0.5 + 0.4 * prog(frame, IMPACT, 40) + 0.1 * Math.sin(frame / 40) },
          { x: 300, y: 900, size: 1100, color: hexA(p.pop, 0.25), opacity: 0.6 + 0.2 * Math.sin(frame / 50) },
        ]}
        grain={0}
        vignette={dark ? 0.5 : 0.12}
      />

      <AbsoluteFill style={{ scale: String(push * mix(1, 0.97, outro)), opacity: 1 - outro, filter: outro > 0.01 ? `blur(${outro * 10}px)` : undefined, translate: `${shake}px ${shake * 0.6}px` }}>
        <Dust frame={frame} width={W} height={H} count={50} color={p.accent} seed={9} speed={0.8} opacity={0.35} maxSize={5} />

        {/* shockwave rings start outside the window so they never cut through it */}
        <svg style={{ position: 'absolute', inset: 0 }} width={W} height={H}>
          <circle cx={wcx} cy={wcy} r={430 + ring * 900} fill="none" stroke={p.accent} strokeWidth={mix(10, 1, ring)} opacity={after ? (1 - ring) * 0.7 : 0} />
          <circle cx={wcx} cy={wcy} r={420 + ring2 * 650} fill="none" stroke={p.pop} strokeWidth={mix(4, 0.5, ring2)} opacity={frame >= IMPACT + 6 ? (1 - ring2) * 0.6 : 0} />
        </svg>

        {/* left column: product, version, tagline, features */}
        {after && (
          <>
            <div style={{ position: 'absolute', left: 156, top: titleTop, display: 'flex', alignItems: 'center', gap: 22, opacity: prog(frame, IMPACT + 8, 24), translate: `0 ${mix(16, 0, prog(frame, IMPACT + 8, 24))}px` }}>
              {p.logo && <Img src={p.logo} style={{ height: 52, objectFit: 'contain' }} />}
              <span style={{ fontFamily: FONTS.spacemono, fontSize: 36, letterSpacing: '0.34em', textTransform: 'uppercase', color: p.textColor }}>
                <span style={{ color: p.pop }}>● </span>
                {p.product} · release
              </span>
            </div>
            <SweepReveal frame={frame} start={IMPACT + 6} dur={34} style={verBlock}>
              <span style={gradientText(grad, VER)}>{p.version}</span>
            </SweepReveal>
            <Glint frame={frame} start={T.bars(4)} dur={44} style={verBlock}>
              {p.version}
            </Glint>
            <WordsIn text={p.tagline} frame={frame} start={IMPACT + 30} style={{ position: 'absolute', left: 156, top: titleTop + 56 + VER * 1.02, fontFamily: FONTS.sora, fontWeight: 600, fontSize: 60, letterSpacing: '-0.02em' }} />
            <div style={{ position: 'absolute', left: 150, top: 690, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 18 }}>
              <Chip label={p.feature1} frame={frame} at={B3} dot={p.accent} p={p} />
              <Chip label={p.feature2} frame={frame} at={B3 + T.beat} dot={p.accent} p={p} />
              <Chip label={p.feature3} frame={frame} at={B3 + T.beats(2)} dot={p.pop} p={p} />
            </div>
          </>
        )}

        {/* the terminal (camera move) */}
        <div style={{ position: 'absolute', left: tlx, top: tly, scale: String(s), transformOrigin: '0 0' }}>
          <TerminalWindow frame={frame} p={p} />
        </div>

        {/* install pill + url under the window, bar 4 */}
        {frame >= B4 - 2 && (
          <div style={{ position: 'absolute', left: WX, width: TW * WS, top: WY + TH * WS + 56, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22 }}>
            <div
              style={{
                position: 'relative',
                fontFamily: FONTS.spacemono,
                fontSize: 46,
                fontWeight: 700,
                padding: '22px 40px',
                borderRadius: 999,
                color: '#F4F6FF',
                background: `linear-gradient(180deg, ${p.textColor === '#101219' ? '#1C2030' : '#101219'}, #0A0C14)`,
                boxShadow: `0 0 0 3px ${hexA(p.accent, 0.6)}, 0 20px 60px ${hexA(p.accent, 0.4)}`,
                whiteSpace: 'nowrap',
                scale: String(prog(frame, B4, 26, ease.backOut)),
                opacity: clamp(prog(frame, B4, 10)),
                overflow: 'hidden',
              }}
            >
              <span style={{ color: p.pop }}>$ </span>
              {p.install}
              <span style={{ position: 'absolute', inset: 0, background: `linear-gradient(105deg, transparent ${mix(-30, 130, prog(frame, B4 + 40, 40, ease.inOut)) - 10}%, rgba(255,255,255,0.35) ${mix(-30, 130, prog(frame, B4 + 40, 40, ease.inOut))}%, transparent ${mix(-30, 130, prog(frame, B4 + 40, 40, ease.inOut)) + 10}%)` }} />
            </div>
            <div style={{ fontFamily: FONTS.spacemono, fontSize: 44, color: p.textColor, opacity: prog(frame, B4 + T.beat, 20), translate: `0 ${mix(14, 0, prog(frame, B4 + T.beat, 20))}px` }}>
              {p.url} <span style={{ color: p.pop }}>→</span>
            </div>
          </div>
        )}
      </AbsoluteFill>

      <AbsoluteFill style={{ background: `radial-gradient(circle at ${(wcx / W) * 100}% ${(wcy / H) * 100}%, ${hexA('#ffffff', flash)} 0%, ${hexA(p.accent, flash * 0.5)} 25%, transparent 60%)`, mixBlendMode: 'screen', pointerEvents: 'none' }} />
      <FilmOverlay grain={0.045} vignette={dark ? 0.4 : 0.1} frame={frame} />
    </AbsoluteFill>
  );
}
