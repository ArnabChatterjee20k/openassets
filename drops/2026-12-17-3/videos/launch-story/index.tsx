import type { CSSProperties, ReactNode } from 'react';
import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, font, image, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, Dust, FilmOverlay, Glint, Streaks, SweepReveal, WordsIn, clamp, displayFace, ease, gradientText, hexA, keys, mix, prog, tempo, typed } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Launch Story',
  category: 'launch',
  description: 'Vertical launch film for an AI widget app: a prompt types itself, the phone rises, widgets snap onto the Home Screen on the beat, the new gold widget lands, then the wordmark, tagline and App Store CTA.',
  tags: ['launch', 'app', 'story', 'vertical', 'widgets', 'reveal'],
};

// 60 fps, 120 BPM: 1 beat = 30 frames, 1 bar = 120. Four bars = 8 s.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1080, height: 1920, fps: FPS, durationInFrames: T.bars(4) };

export const schema = z.object({
  eyebrow: text().default('Introducing'),
  prompt: text('Prompt').default('Days until Lisbon, in gold.'),
  widgetLabel: text('New widget label').default('Lisbon trip'),
  widgetValue: text('New widget value').default('23'),
  widgetUnit: text('New widget unit').default('Days'),
  widgetSub: text('New widget detail').default('TAP 1352 · Fri 9 Jan'),
  product: text('Product name').default('Lapel'),
  tagline: text().default('Ask for any widget.'),
  cta: text('Call to action').default('Free on the App Store'),
  date: text('Date line').default('Out now · 17 Dec 2026'),
  appIcon: image('App icon (optional)').default(''),
  font: font().default('shoulders'),
  background: color().default('#0D0D0F'),
  surface: color('Plates').default('#1C1C20'),
  accent: color('Gold').default('#C9A45C'),
  muted: color('Pewter').default('#6E6A62'),
  textColor: color('Text').default('#F3EDE2'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  blueprint: { background: '#0F3B8C', surface: '#134AA8', accent: '#FFDD00', muted: '#7FB2FF', textColor: '#EAF2FF', prompt: 'My next Red Line train, big.', widgetLabel: 'Red Line · Union Stn', widgetValue: '4', widgetUnit: 'Min', widgetSub: 'Then 11 and 19 min' },
  cola: { background: '#2A0A10', surface: '#3F1019', accent: '#F7B32B', muted: '#F5C6AA', textColor: '#FFE8E0', font: 'anton', prompt: 'Steps left before dinner.', widgetLabel: 'Daily goal', widgetValue: '2,588', widgetUnit: 'Steps', widgetSub: '7,412 of 10,000 done' },
  swiss: { background: '#F5F5F0', surface: '#FFFFFF', accent: '#E3000F', muted: '#8C8C88', textColor: '#0A0A0A', eyebrow: 'New app', cta: 'Download free' },
};

type P = z.infer<typeof schema>;

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 140;
};

/** A widget tile snapping onto the screen: drops from above with a small overshoot. */
function Tile({ frame, at, x, y, w, h, r, children, style }: { frame: number; at: number; x: number; y: number; w: number; h: number; r: number; children?: ReactNode; style?: CSSProperties }) {
  const t = prog(frame, at, 20, ease.backOut);
  const o = clamp(prog(frame, at, 8));
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: w,
        height: h,
        borderRadius: r,
        overflow: 'hidden',
        opacity: o,
        scale: String(mix(1.25, 1, t)),
        translate: `0 ${mix(-40, 0, t)}px`,
        filter: t < 0.98 ? `blur(${(1 - t) * 10}px)` : undefined,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

export default function LaunchStory(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const dark = isDark(p.background);
  const ink = dark ? p.textColor : '#0A0A0A';
  const end = video.durationInFrames;

  // Beat grid
  const TYPE = 18;
  const SEND = T.beats(3); // send button pops
  const DROP = T.beats(3.5); // bubble flies into the phone
  const HIT = T.bars(1); // flash, phone rises
  const LAND = T.bars(1) + T.beats(2); // the new gold widget lands
  const TITLE = T.bars(2);
  const CTA = T.bars(3);
  const OUT = end - 40;

  // ── Phone geometry ──
  const PW = 600;
  const PH = 1220;
  const rise = prog(frame, HIT, 44, ease.out);
  const settle = prog(frame, TITLE - 10, 44, ease.inOutSoft);
  const phoneScale = mix(1, 0.6, settle);
  const phoneTop = mix(H + 80, 330, rise) + mix(0, -250, settle);
  const push = mix(1, 1.04, prog(frame, HIT, end - HIT, ease.inOutSoft));
  const outro = prog(frame, OUT, 40, ease.inOut);
  const flash = keys(frame, [HIT - 2, HIT + 2, HIT + 26], [0, 1, 0], [ease.out, ease.outSoft]);
  const landFlash = keys(frame, [LAND, LAND + 3, LAND + 24], [0, 1, 0], [ease.out, ease.outSoft]);
  const shake = frame >= LAND && frame < LAND + 14 ? Math.sin(frame * 2.3) * (1 - (frame - LAND) / 14) * 7 : 0;

  // Screen layout (inside the phone)
  const bez = 22;
  const sw = PW - bez * 2;
  const pad = 34;
  const gap = 24;
  const inner = sw - pad * 2;
  const half = (inner - gap) / 2;
  const R = 34;
  const yHero = 110;
  const yRow = yHero + 300 + gap;
  const yAgenda = yRow + half + gap;
  const yApps = yAgenda + 130 + gap;

  const label: CSSProperties = { fontFamily: FONTS.mono, textTransform: 'uppercase', letterSpacing: '0.18em', fontSize: 20, whiteSpace: 'nowrap' };
  const big = { ...displayFace(p.font), lineHeight: 0.88, textTransform: 'uppercase' as const, letterSpacing: '-0.005em' };
  const plate = (gold = false): CSSProperties => ({
    background: gold ? `linear-gradient(150deg, ${p.accent}, ${hexA(p.accent, 0.8)})` : dark ? p.surface : '#FFFFFF',
    boxShadow: `inset 0 0 0 2px ${hexA(gold ? '#ffffff' : p.accent, gold ? 0.35 : 0.5)}`,
  });

  // Count-up on the new widget when its value is a number
  const numeric = /^[\d,]+$/.test(p.widgetValue);
  const target = numeric ? parseInt(p.widgetValue.replace(/,/g, ''), 10) : 0;
  const count = numeric ? Math.round(target * prog(frame, LAND, 36, ease.out)).toLocaleString('en-US') : p.widgetValue;

  // Bubble
  const bubbleIn = prog(frame, 6, 30, ease.out);
  const bubbleFly = prog(frame, DROP, 22, ease.in);
  const sendPop = prog(frame, SEND, 18, ease.backOut);
  const shown = typed(frame, TYPE, FPS, 34, p.prompt);
  const caret = Math.floor(frame / 15) % 2 === 0 && frame < SEND;

  const TITLE_SIZE = p.product.length > 8 ? 230 : 330;
  const titleTop = 1050;
  const titleStyle: CSSProperties = {
    position: 'absolute',
    left: 0,
    width: W,
    top: titleTop,
    textAlign: 'center',
    ...displayFace(p.font),
    fontSize: TITLE_SIZE,
    lineHeight: 0.9,
    letterSpacing: '-0.01em',
    textTransform: 'uppercase',
    whiteSpace: 'nowrap',
  };

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, color: p.textColor, fontFamily: FONTS.outfit }}>
      <Backdrop
        base={p.background}
        frame={frame}
        grid={{ opacity: dark ? 0.06 : 0.1, size: 54, y: -frame * 0.2, color: dark ? '243,237,226' : '10,10,10' }}
        glows={[
          { x: W / 2, y: H * 0.42, size: mix(900, 1700, rise), color: hexA(p.accent, dark ? 0.3 : 0.2), opacity: keys(frame, [0, HIT, HIT + 40, end], [0.3, 1, 0.75, 0.65]) },
          { x: W * 0.1, y: H * 0.15, size: 1100, color: hexA(p.muted, 0.35), opacity: 0.5 + 0.25 * Math.sin(frame / 45) },
          { x: W * 0.9, y: H * 0.85, size: 1200, color: hexA(p.accent, 0.2), opacity: prog(frame, TITLE, 60) * 0.8 },
        ]}
        grain={0}
        vignette={dark ? 0.5 : 0.1}
      />

      <AbsoluteFill style={{ scale: String(push), opacity: 1 - outro, translate: `${shake}px ${shake * 0.4}px` }}>
        <Dust frame={frame} width={W} height={H} count={55} color={p.accent} seed={9} speed={0.8} opacity={0.4} />

        {/* signage rails: two thin gold rules framing the story */}
        {[150, H - 150].map((y, i) => (
          <div key={y} style={{ position: 'absolute', left: 80, right: 80, top: y, height: 2, background: `linear-gradient(90deg, transparent, ${hexA(p.accent, 0.55)}, transparent)`, scale: `${prog(frame, 4 + i * 6, 50, ease.inOutSoft)} 1` }} />
        ))}
        <div style={{ position: 'absolute', top: 100, width: W, textAlign: 'center', ...label, fontSize: 30, letterSpacing: '0.42em', color: p.accent, opacity: prog(frame, 8, 24) * (1 - prog(frame, TITLE - 20, 20)) }}>
          {p.eyebrow}
        </div>

        {/* ── Bar 1: the prompt ── */}
        {frame < DROP + 24 && (
          <div
            style={{
              position: 'absolute',
              left: 90,
              right: 90,
              top: mix(800, 740, bubbleIn) + mix(0, 460, bubbleFly),
              opacity: clamp(bubbleIn * 1.5) * (1 - bubbleFly),
              scale: String(mix(1, 0.4, bubbleFly)),
              filter: bubbleIn < 1 ? `blur(${(1 - bubbleIn) * 12}px)` : undefined,
            }}
          >
            <div style={{ ...label, fontSize: 24, color: p.accent, marginBottom: 22, letterSpacing: '0.3em' }}>✦ Ask {p.product}</div>
            <div
              style={{
                position: 'relative',
                padding: '44px 150px 44px 48px',
                borderRadius: '44px 44px 44px 12px',
                ...plate(),
                boxShadow: `inset 0 0 0 2px ${hexA(p.accent, 0.6)}, 0 40px 100px rgba(0,0,0,${dark ? 0.55 : 0.15})`,
                fontSize: 64,
                fontWeight: 500,
                lineHeight: 1.18,
                color: ink,
                minHeight: 75 * 2,
              }}
            >
              {shown}
              <span style={{ display: 'inline-block', width: 5, height: 64, marginLeft: 6, translate: '0 10px', background: p.accent, opacity: caret ? 1 : 0 }} />
              <div
                style={{
                  position: 'absolute',
                  right: 30,
                  bottom: 30,
                  width: 96,
                  height: 96,
                  borderRadius: 99,
                  background: p.accent,
                  display: 'grid',
                  placeItems: 'center',
                  scale: String(mix(0.75, 1, sendPop) * (1 + keys(frame, [SEND, SEND + 6, SEND + 20], [0, 0.12, 0]))),
                  opacity: mix(0.35, 1, clamp(sendPop)),
                  boxShadow: `0 0 ${mix(0, 50, sendPop)}px ${hexA(p.accent, 0.6)}`,
                }}
              >
                <svg width="44" height="44" viewBox="0 0 24 24">
                  <path d="M12 19V5M5 12l7-7 7 7" stroke={p.background} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            </div>
            {/* suggestion chips: what else you could ask for */}
            <div style={{ ...label, fontSize: 22, color: p.muted, marginTop: 70, marginBottom: 22, letterSpacing: '0.3em' }}>Or try</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 18 }}>
              {['Next Red Line train', 'Steps left today', 'Flight to JFK', 'Rent due in…'].map((s, i) => {
                const t = prog(frame, 30 + i * 6, 24, ease.out);
                return (
                  <span
                    key={s}
                    style={{
                      padding: '18px 28px',
                      borderRadius: 999,
                      border: `2px solid ${hexA(p.muted, 0.7)}`,
                      background: hexA(p.surface, 0.6),
                      fontSize: 34,
                      fontWeight: 500,
                      color: ink,
                      opacity: t * 0.85,
                      translate: `0 ${mix(24, 0, t)}px`,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {s}
                  </span>
                );
              })}
            </div>
          </div>
        )}

        {/* ── Bar 2: the phone + widgets ── */}
        <Streaks frame={frame} start={HIT} dur={44} direction="out" count={150} width={W} height={H} cx={W / 2} cy={H * 0.45} seed={4} intensity={0.9} color={p.accent} highlight="#ffffff" />
        <div style={{ position: 'absolute', left: W / 2 - PW / 2, top: phoneTop, width: PW, height: PH, scale: String(phoneScale), transformOrigin: '50% 0%' }}>
          <div style={{ position: 'absolute', inset: -260, background: `radial-gradient(circle, ${hexA(p.accent, 0.25)} 0%, transparent 60%)` }} />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: 96,
              background: `linear-gradient(135deg, ${p.accent} 0%, ${hexA(p.accent, 0.55)} 40%, ${p.accent} 70%, ${hexA(p.accent, 0.6)} 100%)`,
              boxShadow: `0 60px 140px rgba(0,0,0,${dark ? 0.65 : 0.25})`,
            }}
          />
          <div style={{ position: 'absolute', left: bez, top: bez, width: sw, height: PH - bez * 2, borderRadius: 78, background: '#08080A', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(ellipse 90% 50% at 30% 0%, ${hexA(p.accent, 0.18)}, transparent 70%)` }} />
            <div style={{ position: 'absolute', left: pad + 6, top: 26, ...label, fontSize: 24, letterSpacing: '0.04em', color: '#F3EDE2' }}>9:41</div>
            <div style={{ position: 'absolute', left: sw / 2 - 80, top: 20, width: 160, height: 40, borderRadius: 99, background: '#000' }} />

            {/* empty slot waiting for the new widget */}
            <div style={{ position: 'absolute', left: pad, top: yHero, width: inner, height: 300, borderRadius: R, border: `3px dashed ${hexA(p.accent, 0.5)}`, opacity: 1 - prog(frame, LAND, 6) }} />

            {/* ring gauge */}
            <Tile frame={frame} at={HIT + T.beats(0.5)} x={pad} y={yRow} w={half} h={half} r={R} style={plate()}>
              <svg width={half} height={half} style={{ position: 'absolute', inset: 0 }}>
                <circle cx={half / 2} cy={half * 0.45} r={half * 0.3} fill="none" stroke={hexA(ink, 0.14)} strokeWidth={16} />
                <circle cx={half / 2} cy={half * 0.45} r={half * 0.3} fill="none" stroke={p.accent} strokeWidth={16} strokeLinecap="round" strokeDasharray={`${2 * Math.PI * half * 0.3 * mix(0, 0.74, prog(frame, HIT + 40, 50, ease.inOutSoft))} 2000`} transform={`rotate(-90 ${half / 2} ${half * 0.45})`} />
              </svg>
              <div style={{ position: 'absolute', width: half, top: half * 0.45 - 24, textAlign: 'center', ...big, fontSize: 52, color: ink }}>7,412</div>
              <div style={{ position: 'absolute', width: half, bottom: 20, textAlign: 'center', ...label, color: p.muted }}>Steps</div>
            </Tile>

            {/* clock */}
            <Tile frame={frame} at={HIT + T.beats(1)} x={pad + half + gap} y={yRow} w={half} h={half} r={R} style={plate()}>
              <svg width={half} height={half} style={{ position: 'absolute', inset: 0 }}>
                <circle cx={half / 2} cy={half / 2} r={half * 0.34} fill="none" stroke={hexA(ink, 0.5)} strokeWidth={5} />
                {Array.from({ length: 12 }, (_, i) => {
                  const a = (i / 12) * Math.PI * 2;
                  const r1 = half * 0.28;
                  const r2 = half * (i % 3 === 0 ? 0.22 : 0.25);
                  return <line key={i} x1={half / 2 + Math.sin(a) * r1} y1={half / 2 - Math.cos(a) * r1} x2={half / 2 + Math.sin(a) * r2} y2={half / 2 - Math.cos(a) * r2} stroke={hexA(ink, 0.5)} strokeWidth={3} />;
                })}
                <line x1={half / 2} y1={half / 2} x2={half / 2 + Math.sin(-0.6) * half * 0.16} y2={half / 2 - Math.cos(-0.6) * half * 0.16} stroke={ink} strokeWidth={8} strokeLinecap="round" />
                <line x1={half / 2} y1={half / 2} x2={half / 2 + Math.sin(frame / 20) * half * 0.27} y2={half / 2 - Math.cos(frame / 20) * half * 0.27} stroke={p.accent} strokeWidth={5} strokeLinecap="round" />
                <circle cx={half / 2} cy={half / 2} r={8} fill={p.accent} />
              </svg>
            </Tile>

            {/* agenda */}
            <Tile frame={frame} at={HIT + T.beats(1.5)} x={pad} y={yAgenda} w={inner} h={130} r={R} style={plate()}>
              <div style={{ position: 'absolute', left: 30, top: 26, width: 8, height: 78, borderRadius: 99, background: p.accent }} />
              <div style={{ position: 'absolute', left: 58, top: 24, ...label, color: p.muted }}>Up next · 10:30</div>
              <div style={{ position: 'absolute', left: 58, top: 58, fontWeight: 800, fontSize: 40, color: ink, whiteSpace: 'nowrap' }}>Design crit · Room 4B</div>
            </Tile>

            {/* app row + dock */}
            {Array.from({ length: 4 }, (_, i) => {
              const s = (inner - gap * 3) / 4;
              return <Tile key={i} frame={frame} at={HIT + 12 + i * 4} x={pad + i * (s + gap)} y={yApps} w={s} h={s} r={s * 0.24} style={{ background: 'rgba(255,255,255,0.09)' }} />;
            })}
            <div style={{ position: 'absolute', left: 20, right: 20, bottom: 20, height: 150, borderRadius: 54, background: 'rgba(255,255,255,0.07)' }} />

            {/* the new gold widget lands on beat 3 of bar 2 */}
            <Tile frame={frame} at={LAND - 6} x={pad} y={yHero} w={inner} h={300} r={R} style={{ ...plate(true), boxShadow: `inset 0 0 0 2px rgba(255,255,255,0.35), 0 0 ${landFlash * 80}px ${hexA(p.accent, 0.9)}` }}>
              <div style={{ position: 'absolute', left: 36, top: 32, ...label, fontSize: 22, color: hexA('#0D0D0F', 0.75), display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ width: 14, height: 14, borderRadius: 99, background: '#0D0D0F', opacity: 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(frame / 10)) }} />
                {p.widgetLabel}
              </div>
              <div style={{ position: 'absolute', left: 34, top: 78, display: 'flex', alignItems: 'baseline', gap: 18, color: '#0D0D0F' }}>
                <span style={{ ...big, fontSize: 168 }}>{count}</span>
                <span style={{ ...big, fontSize: 64 }}>{p.widgetUnit}</span>
              </div>
              <div style={{ position: 'absolute', left: 36, bottom: 30, fontWeight: 500, fontSize: 28, color: hexA('#0D0D0F', 0.75), whiteSpace: 'nowrap' }}>{p.widgetSub}</div>
            </Tile>
            <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(circle at 50% 20%, ${hexA('#ffffff', landFlash * 0.5)}, transparent 50%)`, mixBlendMode: 'screen' }} />
          </div>
        </div>
        {/* shockwave from the landing widget */}
        <svg style={{ position: 'absolute', inset: 0 }} width={W} height={H}>
          {(() => {
            const s = prog(frame, LAND, 50, ease.out);
            return <circle cx={W / 2} cy={phoneTop + (yHero + 150 + bez) * phoneScale} r={300 + s * 600} fill="none" stroke={p.accent} strokeWidth={mix(8, 0.5, s)} opacity={frame >= LAND ? (1 - s) * 0.7 : 0} />;
          })()}
        </svg>

        {/* ── Bar 3: wordmark + tagline ── */}
        {frame >= TITLE - 4 && (
          <>
            {p.appIcon && (
              <Img src={p.appIcon} style={{ position: 'absolute', left: W / 2 - 60, top: titleTop - 150, width: 120, height: 120, borderRadius: 28, objectFit: 'cover', opacity: prog(frame, TITLE, 20), scale: String(prog(frame, TITLE, 26, ease.backOut)) }} />
            )}
            <SweepReveal frame={frame} start={TITLE} dur={34} style={titleStyle}>
              <span style={gradientText(`linear-gradient(165deg, ${ink} 0%, ${ink} 45%, ${p.accent} 120%)`, TITLE_SIZE)}>{p.product}</span>
            </SweepReveal>
            <Glint frame={frame} start={TITLE + T.beats(2)} dur={44} style={titleStyle}>
              {p.product}
            </Glint>
          </>
        )}
        <WordsIn
          text={p.tagline}
          frame={frame}
          start={TITLE + T.beats(1)}
          stagger={5}
          style={{ position: 'absolute', width: W, top: titleTop + TITLE_SIZE * 0.95, justifyContent: 'center', fontSize: 64, fontWeight: 500, color: ink, opacity: 0.9 }}
        />

        {/* ── Bar 4: CTA ── */}
        <div style={{ position: 'absolute', width: W, top: titleTop + TITLE_SIZE * 0.95 + 130, display: 'flex', justifyContent: 'center' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 20,
              padding: '30px 54px',
              borderRadius: 999,
              fontSize: 46,
              fontWeight: 800,
              color: dark ? p.background : '#FFFFFF',
              background: `linear-gradient(180deg, ${p.accent}, ${hexA(p.accent, 0.85)})`,
              boxShadow: `inset 0 0 0 1px rgba(255,255,255,0.3), 0 24px 70px ${hexA(p.accent, 0.4)}`,
              whiteSpace: 'nowrap',
              scale: String(prog(frame, CTA, 26, ease.backOut)),
              opacity: clamp(prog(frame, CTA, 10)),
            }}
          >
            {p.cta} →
          </div>
        </div>
        <div style={{ position: 'absolute', width: W, top: titleTop + TITLE_SIZE * 0.95 + 290, textAlign: 'center', ...label, fontSize: 30, letterSpacing: '0.32em', color: p.accent, opacity: prog(frame, CTA + 12, 24), translate: `0 ${mix(16, 0, prog(frame, CTA + 12, 30))}px` }}>
          {p.date}
        </div>
      </AbsoluteFill>

      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 45%, ${hexA('#ffffff', flash * 0.9)} 0%, ${hexA(p.accent, flash * 0.6)} 25%, transparent 60%)`, mixBlendMode: 'screen' }} />
      <FilmOverlay grain={0.05} vignette={dark ? 0.45 : 0.12} frame={frame} />
    </AbsoluteFill>
  );
}
