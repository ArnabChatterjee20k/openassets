import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, font, image, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Dust, FilmOverlay, Glint, SweepReveal, WordsIn, clamp, displayFace, ease, hexA, keys, mix, prog, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Eyeline Launch',
  category: 'launch',
  description:
    'Vertical launch video: a laptop screen slides in, its notch drops open into a teleprompter and the script starts rolling under a red tally light. On the downbeat the panel slams wide, the product name pops, then three features, price and CTA land on beats.',
  tags: ['launch', 'product', 'vertical', 'story', 'reels', 'teleprompter', 'eyeline'],
};

// 60 fps on a 120 BPM grid: 1 beat = 30 frames, 1 bar = 120 frames. 10 s.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1080, height: 1920, fps: FPS, durationInFrames: T.bars(5) };

export const schema = z.object({
  hook: text('Opening hook').default('Still reading off a second screen?'),
  product: text('Product name').default('Eyeline'),
  tagline: text().default('Read your script. Keep eye contact.'),
  feature1: text('Feature 1').default('Scrolls at the pace you speak'),
  feature2: text('Feature 2').default('Invisible on screen share'),
  feature3: text('Feature 3').default('Lives in your MacBook notch'),
  price: text('Price pill').default('$24 · one-time'),
  cta: text('Call to action').default('eyeline.app'),
  note: text('Handwritten note').default('look here, not down'),
  script: textarea('Script lines (one per line)').default(
    "Hey, I'm Dana.\nIn the next two minutes\nI'll show you how our team\nships a demo in one take,\nwithout looking away\nfrom the camera once.",
  ),
  font: font('Title font').default('fredoka'),
  background: color().default('#F5F5F0'),
  surface: color('Screen').default('#E6E6E1'),
  ink: color('Ink / notch').default('#0A0A0A'),
  accent: color('Tally red').default('#E3000F'),
  muted: color('Muted').default('#8C8C88'),
  screenshot: image('Screen image (optional)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  frost: { background: '#E9EEF1', surface: '#D3DDE3', ink: '#17242E', accent: '#E4572E', muted: '#7E95A3' },
  'ink-gold': { background: '#0D0D0F', surface: '#1C1C20', ink: '#F3EDE2', accent: '#C9A45C', muted: '#6E6A62', font: 'fraunces', price: 'Free 7-day trial' },
  brutal: { background: '#FFE45C', surface: '#FFFDF2', ink: '#000000', accent: '#FF5C8A', muted: '#5C5C5C', tagline: 'Stop reading off a second screen.' },
};

type P = z.infer<typeof schema>;

const lum = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114;
};

// Timeline
const SCREEN_IN = 0;
const DROP = T.beats(2); // notch drops open
const RULE = T.beats(3); // eyeline draws
const HIT = T.bars(1); // bar 2 downbeat: slam + title
const FEAT = T.bars(2); // bar 3: features on beats
const CLOSE = T.bars(3); // bar 4: price, CTA, glint
const END = T.bars(5);

export default function EyelineLaunch(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const dark = lum(p.background) < 120;
  const notch = dark ? '#000000' : p.ink;

  // Screen geometry
  const sx = 70;
  const sw = W - 140;
  const sy = 150;
  const sh = 700;
  const screenIn = prog(frame, SCREEN_IN, 40, ease.out);
  const outro = prog(frame, END - 40, 40, ease.inOut);

  // Notch panel
  const drop = prog(frame, DROP, 30, ease.backOut);
  const slam = keys(frame, [HIT - 4, HIT, HIT + 6, HIT + 30], [0, 0, 1, 0], [ease.linear, ease.out, ease.outSoft]);
  const pw = mix(250, 700, prog(frame, DROP, 26, ease.inOutSoft)) * (1 + slam * 0.06);
  const ph = mix(46, 320, drop) * (1 + slam * 0.05);
  const px = W / 2 - pw / 2;
  const eyeY = sy + 320 + 34;

  // Script roll: a line every beat after the drop
  const lines = p.script.split('\n').filter(Boolean);
  const LH = 62;
  const roll = Math.max(0, (frame - DROP - 20) / T.beat) * LH;
  const shake = slam * Math.sin(frame * 2.3) * 10;
  const push = mix(1, 1.04, prog(frame, HIT, END - HIT, ease.inOutSoft));

  const tagTop = 1150;
  const TITLE = p.product.length > 10 ? 150 : 210;
  const titleTop = 900;
  const flash = keys(frame, [HIT - 2, HIT + 2, HIT + 30], [0, 1, 0], [ease.out, ease.outSoft]);
  const ring = prog(frame, HIT, 50, ease.out);

  const features = [p.feature1, p.feature2, p.feature3].filter(Boolean);

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, color: p.ink, overflow: 'hidden' }}>
      {/* Swiss column grid, drifting slowly */}
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(90deg, ${hexA(dark ? '#ffffff' : p.ink, 0.05)} 1px, transparent 1px)`,
          backgroundSize: `${W / 6}px 100%`,
          backgroundPosition: `${-frame * 0.12}px 0`,
        }}
      />
      <div style={{ position: 'absolute', left: W / 2 - 700, top: eyeY - 700, width: 1400, height: 1400, borderRadius: '50%', background: `radial-gradient(circle, ${hexA(p.accent, (dark ? 0.16 : 0.1) + flash * 0.25)} 0%, transparent 60%)` }} />
      <Dust frame={frame} width={W} height={H} count={40} color={dark ? '#ffffff' : p.ink} seed={9} speed={0.6} opacity={dark ? 0.35 : 0.18} maxSize={4} />

      <AbsoluteFill style={{ scale: String(push), translate: `${shake}px 0`, opacity: 1 - outro }}>
        {/* ── Laptop screen ── */}
        <div style={{ position: 'absolute', left: 0, top: 0, width: W, height: H, translate: `0 ${mix(-900, 0, screenIn)}px` }}>
          <div style={{ position: 'absolute', left: sx + 14, top: sy + 30, width: sw, height: sh, borderRadius: 44, background: hexA('#000000', dark ? 0.5 : 0.12), filter: 'blur(24px)' }} />
          <div style={{ position: 'absolute', left: sx, top: sy, width: sw, height: sh, borderRadius: 44, background: notch }} />
          <div style={{ position: 'absolute', left: sx + 18, top: sy + 18, width: sw - 36, height: sh - 36, borderRadius: 28, overflow: 'hidden', background: p.surface }}>
            {p.screenshot ? (
              <Img src={p.screenshot} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              // You, on camera: a video-call tile
              <div style={{ position: 'absolute', left: 90, right: 90, top: 380, height: 270, borderRadius: 22, background: hexA(dark ? '#ffffff' : p.ink, 0.07), overflow: 'hidden' }}>
                <div style={{ position: 'absolute', left: '50%', top: 50, width: 110, height: 110, marginLeft: -55, borderRadius: '50%', background: hexA(p.muted, 0.55) }} />
                <div style={{ position: 'absolute', left: '50%', top: 175, width: 260, height: 160, marginLeft: -130, borderRadius: '50% 50% 0 0', background: hexA(p.muted, 0.55) }} />
                <div style={{ position: 'absolute', left: 24, top: 22, display: 'flex', alignItems: 'center', gap: 10, padding: '8px 16px', borderRadius: 999, background: hexA('#000000', 0.55), color: '#F5F5F0', fontFamily: FONTS.outfit, fontWeight: 500, fontSize: 26 }}>
                  <span style={{ width: 14, height: 14, borderRadius: '50%', background: p.accent, opacity: 0.4 + 0.6 * (Math.floor(frame / 30) % 2) }} />
                  REC {`0:${String(Math.floor(frame / 60)).padStart(2, '0')}`}
                </div>
              </div>
            )}
          </div>

          {/* ── Notch prompter ── */}
          <div
            style={{
              position: 'absolute',
              left: px,
              top: sy,
              width: pw,
              height: ph,
              background: '#0A0A0A',
              borderRadius: `0 0 ${Math.min(ph * 0.5, 44)}px ${Math.min(ph * 0.5, 44)}px`,
              overflow: 'hidden',
              boxShadow: `0 20px 50px ${hexA('#000000', 0.3)}`,
              fontFamily: FONTS.outfit,
              fontWeight: 500,
              fontSize: 46,
            }}
          >
            <div style={{ position: 'absolute', left: pw / 2 - 34, top: 14, width: 22, height: 22, borderRadius: '50%', background: '#1E2A3A', boxShadow: 'inset 0 0 0 2px #34465F' }} />
            <div style={{ position: 'absolute', left: pw / 2 + 12, top: 15, width: 20, height: 20, borderRadius: '50%', background: p.accent, boxShadow: `0 0 ${14 + flash * 30}px ${p.accent}`, opacity: prog(frame, DROP + 10, 10) }} />
            <div style={{ position: 'absolute', left: 44, right: 44, top: 0, height: ph, opacity: prog(frame, DROP + 14, 16) }}>
              {lines.concat(lines, lines).map((l, i) => {
                // Loop the script: wrap the roll by one full pass of the lines.
                const loopLen = Math.max(1, lines.length) * LH;
                const y = 170 + i * LH - (roll % loopLen); // the reading line sits at y≈170
                const d = Math.abs(y - 170);
                if (y < 64 || y > ph + 20) return null;
                const now = d < LH / 2;
                return (
                  <div
                    key={i}
                    style={{
                      position: 'absolute',
                      top: y - 30,
                      left: 0,
                      right: 0,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      color: now ? '#F5F5F0' : '#77777A',
                      fontWeight: now ? 800 : 500,
                      opacity: clamp(1 - Math.max(0, d - 60) / 140) * clamp((y - 64) / 40),
                    }}
                  >
                    {l}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Eyeline: one red rule at camera height, with a dot under the lens */}
        <div style={{ position: 'absolute', left: W / 2 - (W / 2) * prog(frame, RULE, 36, ease.inOutSoft), width: W * prog(frame, RULE, 36, ease.inOutSoft), top: eyeY, height: 6, background: p.accent }} />
        <div style={{ position: 'absolute', left: W / 2 - 13, top: eyeY - 10, width: 26, height: 26, borderRadius: '50%', background: p.accent, scale: String(prog(frame, RULE, 20, ease.backOut)) }} />
        <svg style={{ position: 'absolute', inset: 0 }} width={W} height={H}>
          <circle cx={W / 2} cy={eyeY + 3} r={30 + ring * 420} fill="none" stroke={p.accent} strokeWidth={mix(8, 1, ring)} opacity={frame >= HIT ? (1 - ring) * 0.7 : 0} />
        </svg>
        {/* Handwritten note under the eyeline */}
        <div
          style={{
            position: 'absolute',
            right: 120,
            top: eyeY + 26,
            fontFamily: FONTS.caveat,
            fontWeight: 700,
            fontSize: 64,
            color: p.accent,
            rotate: '-3deg',
            opacity: prog(frame, RULE + 8, 20),
            translate: `0 ${mix(16, 0, prog(frame, RULE + 8, 20))}px`,
            textShadow: `0 2px 14px ${hexA(p.surface, 0.9)}`,
          }}
        >
          ↑ {p.note}
        </div>

        {/* ── Hook (bar 1), cleared by the downbeat ── */}
        <div style={{ position: 'absolute', left: 100, right: 100, top: 1120, opacity: 1 - prog(frame, HIT - 14, 14, ease.in), translate: `0 ${prog(frame, HIT - 14, 14, ease.in) * 40}px` }}>
          <WordsIn
            text={p.hook}
            frame={frame}
            start={T.beats(1)}
            stagger={6}
            style={{ justifyContent: 'center', textAlign: 'center', fontFamily: FONTS.fredoka, fontWeight: 600, fontSize: 104, lineHeight: 1.02, letterSpacing: '-0.02em' }}
          />
        </div>

        {/* ── Title ── */}
        {frame >= HIT && (
          <>
            <SweepReveal
              frame={frame}
              start={HIT}
              dur={26}
              scaleFrom={1.25}
              style={{ position: 'absolute', left: 0, width: W, top: titleTop, textAlign: 'center', ...displayFace(p.font), fontSize: TITLE, lineHeight: 1.05, letterSpacing: '-0.035em', color: p.ink }}
            >
              {p.product}
            </SweepReveal>
            <Glint frame={frame} start={CLOSE + T.beats(2)} dur={44} style={{ position: 'absolute', left: 0, width: W, top: titleTop, textAlign: 'center', ...displayFace(p.font), fontSize: TITLE, lineHeight: 1.05, letterSpacing: '-0.035em', color: p.accent }}>
              {p.product}
            </Glint>
          </>
        )}
        <WordsIn
          text={p.tagline}
          frame={frame}
          start={HIT + 18}
          stagger={5}
          style={{ position: 'absolute', left: 270, right: 270, top: tagTop, justifyContent: 'center', textAlign: 'center', fontFamily: FONTS.outfit, fontWeight: 500, fontSize: 60, lineHeight: 1.18 }}
        />

        {/* ── Features, one per beat, on a ruled Swiss list ── */}
        <div style={{ position: 'absolute', left: 110, right: 110, top: 1340 }}>
          {features.map((f, i) => {
            const t = prog(frame, FEAT + i * T.beat, 24, ease.out);
            const rule = prog(frame, FEAT + i * T.beat - 6, 30, ease.inOutSoft);
            return (
              <div key={i} style={{ position: 'relative', height: 92 }}>
                <div style={{ position: 'absolute', left: 0, top: 0, height: 2, width: `${rule * 100}%`, background: hexA(p.ink, 0.2) }} />
                <div style={{ position: 'absolute', left: 0, top: 22, display: 'flex', alignItems: 'center', gap: 22, opacity: t, translate: `${mix(-36, 0, t)}px 0`, filter: t < 1 ? `blur(${(1 - t) * 8}px)` : undefined }}>
                  <span style={{ width: 22, height: 22, borderRadius: '50%', background: p.accent, scale: String(prog(frame, FEAT + i * T.beat, 18, ease.backOut)) }} />
                  <span style={{ fontFamily: FONTS.outfit, fontWeight: 500, fontSize: 48, whiteSpace: 'nowrap' }}>{f}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* ── Price + CTA, landing on beats ── */}
        <div style={{ position: 'absolute', left: 0, width: W, top: 1660, display: 'flex', justifyContent: 'center', gap: 22 }}>
          <div
            style={{
              padding: '22px 40px',
              borderRadius: 999,
              border: `3px solid ${p.ink}`,
              fontFamily: FONTS.outfit,
              fontWeight: 800,
              fontSize: 44,
              whiteSpace: 'nowrap',
              scale: String(prog(frame, CLOSE, 24, ease.backOut)),
              opacity: clamp(prog(frame, CLOSE, 8) * 2),
            }}
          >
            {p.price}
          </div>
          <div
            style={{
              padding: '22px 44px',
              borderRadius: 999,
              background: p.accent,
              color: '#F5F5F0',
              fontFamily: FONTS.outfit,
              fontWeight: 800,
              fontSize: 44,
              whiteSpace: 'nowrap',
              boxShadow: `0 16px 40px ${hexA(p.accent, 0.35)}`,
              scale: String(prog(frame, CLOSE + T.beat, 24, ease.backOut)),
              opacity: clamp(prog(frame, CLOSE + T.beat, 8) * 2),
            }}
          >
            {p.cta} →
          </div>
        </div>
      </AbsoluteFill>

      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% ${eyeY}px, ${hexA(p.accent, flash * 0.35)} 0%, transparent 55%)`, mixBlendMode: dark ? 'screen' : 'multiply' }} />
      <FilmOverlay grain={0.04} vignette={dark ? 0.45 : 0.15} frame={frame} />
    </AbsoluteFill>
  );
}
