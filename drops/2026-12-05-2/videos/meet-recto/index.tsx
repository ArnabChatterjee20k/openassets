import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, image, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Dust, FilmOverlay, Glint, SweepReveal, WordsIn, clamp, displayFace, ease, hexA, keys, mix, prog, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Meet Recto',
  category: 'intro',
  description:
    'Channel / product intro: a blank riso page slides in, a note types itself and gets highlighted, then an ink flash knocks the page out of register and the wordmark sweeps in huge in Bodoni italic, with tagline and CTA.',
  tags: ['intro', 'product', 'notes', 'riso', 'editorial', 'typing'],
};

// 60 fps on a 120 BPM grid: 1 beat = 30 frames, 1 bar = 120 frames.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1920, height: 1080, fps: FPS, durationInFrames: T.bars(4) };

export const schema = z.object({
  eyebrow: text().default('Meet'),
  product: text('Wordmark').default('Recto'),
  note: text('Typed note').default('call mum back — 6pm'),
  pageLabel: text('Page header').default('Today · Fri 5 Dec'),
  tagline: textarea().default('One page for whatever you need to write down right now.'),
  cta: text('Call to action').default('recto.page — free, no sign-up'),
  background: color().default('#F4EFE6'),
  paper: color('Page').default('#FBF8F2'),
  ink: color('Ink').default('#1F2A6B'),
  accent: color('Accent (pink)').default('#FF48B0'),
  accent2: color('Overprint (blue)').default('#0078BF'),
  pop: color('Highlighter').default('#FFE800'),
  screenshot: image('App screenshot or logo (optional)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  candy: { background: '#FDF3F8', paper: '#FFFFFF', ink: '#3A1F4A', accent: '#FF7EB6', accent2: '#8A7BFF', pop: '#4FD1C5' },
  'ink & gold': { background: '#0D0D0F', paper: '#F3EDE2', ink: '#F3EDE2', accent: '#C9A45C', accent2: '#6E6A62', pop: '#E8D9B5', eyebrow: 'Introducing' },
  'mid-century': { background: '#F4E9D8', paper: '#FFF9EE', ink: '#2E2A24', accent: '#D96C3D', accent2: '#2C7873', pop: '#E9B44C', note: 'Dana: 0412 889 120' },
};

type P = z.infer<typeof schema>;

const lum = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114;
};

const HIT = T.bars(1); // bar 2 downbeat
const TYPE_START = T.beats(1);
const PW = 560;
const PH = 720;
const EAR = 90;

export default function MeetRecto(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const end = video.durationInFrames;
  const dark = lum(p.background) < 110;
  const blend = dark ? 'screen' : 'multiply';
  const pageInk = lum(p.paper) > 128 ? (lum(p.ink) < 128 ? p.ink : '#1F1B16') : p.paper;

  // ── page choreography ──
  const enter = prog(frame, 0, 34, ease.out);
  const move = prog(frame, HIT, 46, ease.inOut);
  const pageCx = mix(W / 2, p.screenshot ? 1560 : 1520, move);
  const pageCy = mix(H / 2 + (1 - enter) * 700, H / 2 + 20, move) + Math.sin(frame / 50) * 4 * move;
  const pageScale = mix(1, 0.8, move);
  const pageRot = mix(-6, 0, enter) + mix(0, 5, move) + Math.sin(frame / 70) * 0.6;
  // under-print slips out of register on the hit, then settles to a small offset
  const slip = keys(frame, [HIT - 2, HIT + 6, HIT + 50], [10, 64, 22], [ease.out, ease.inOutSoft]);

  const CPF = Math.min(3.2, 56 / Math.max(1, p.note.length)); // frames per character; long notes type faster
  const typed = p.note.slice(0, Math.max(0, Math.floor((frame - TYPE_START) / CPF)));
  const typingDone = TYPE_START + p.note.length * CPF;
  const swipe = prog(frame, T.beats(3), 20, ease.inOut);
  const caretOn = frame < typingDone ? 1 : Math.floor(frame / 16) % 2 === 0 ? 1 : 0;

  // ── hit ──
  const flash = keys(frame, [HIT - 1, HIT + 3, HIT + 28], [0, 0.82, 0], [ease.out, ease.outSoft]);
  const ring = prog(frame, HIT, 60, ease.out);
  const shake = frame >= HIT && frame < HIT + 14 ? Math.sin(frame * 2.3) * (1 - (frame - HIT) / 14) * 7 : 0;
  const push = mix(1, 1.045, prog(frame, HIT, end - HIT, ease.inOutSoft));
  const outro = prog(frame, end - 34, 34, ease.inOut);

  // ── wordmark ──
  const WM = p.product.length > 8 ? 230 : 340;
  const wmLeft = 140;
  const wmTop = 250;
  const wmStyle = {
    position: 'absolute' as const,
    left: wmLeft,
    top: wmTop,
    ...displayFace('bodoni', { italic: true }),
    fontSize: WM,
    lineHeight: 1,
    letterSpacing: '-0.035em',
    whiteSpace: 'nowrap' as const,
  };
  const wmCaret = frame > HIT + 50 && Math.floor(frame / 16) % 2 === 0;

  const lines = [0, 1, 2, 3, 4, 5, 6];

  return (
    <AbsoluteFill style={{ background: p.background, color: p.ink, fontFamily: FONTS.familjen, overflow: 'hidden' }}>
      {/* paper light + halftone field drifting slowly */}
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 60% 70% at 40% 45%, ${hexA('#ffffff', dark ? 0.04 : 0.55)} 0%, transparent 70%)` }} />
      <AbsoluteFill
        style={{
          backgroundImage: `radial-gradient(circle, ${hexA(p.accent2, dark ? 0.2 : 0.15)} 2.4px, transparent 3px)`,
          backgroundSize: '30px 30px',
          backgroundPosition: `${frame * 0.2}px ${-frame * 0.12}px`,
          maskImage: 'linear-gradient(120deg, transparent 30%, black 80%)',
          WebkitMaskImage: 'linear-gradient(120deg, transparent 30%, black 80%)',
        }}
      />

      <AbsoluteFill style={{ scale: String(push), translate: `${shake}px ${shake * 0.4}px`, opacity: 1 - outro }}>
        {/* big riso discs, overprinting */}
        <div style={{ position: 'absolute', left: pageCx - mix(520, 430, move) + Math.sin(frame / 80) * 14, top: pageCy + 40, width: 520, height: 520, borderRadius: '50%', background: p.accent, mixBlendMode: blend, opacity: 0.9 * enter }} />
        <div style={{ position: 'absolute', left: pageCx + 120, top: pageCy - 470 + Math.cos(frame / 90) * 12, width: 380, height: 380, borderRadius: '50%', background: p.accent2, mixBlendMode: blend, opacity: 0.85 * enter }} />

        <Dust frame={frame} width={W} height={H} count={40} color={p.accent2} seed={9} speed={0.6} opacity={0.35} maxSize={5} />

        {/* optional screenshot, tucked behind the page after the hit */}
        {p.screenshot && (
          <Img
            src={p.screenshot}
            style={{
              position: 'absolute',
              left: pageCx - 520,
              top: pageCy - 300,
              width: 440,
              height: 300,
              objectFit: 'cover',
              borderRadius: 14,
              rotate: `${mix(0, -7, move)}deg`,
              opacity: prog(frame, HIT + 10, 30),
              translate: `${mix(80, 0, prog(frame, HIT + 10, 40))}px 0`,
              boxShadow: `14px 14px 0 ${p.accent2}`,
            }}
          />
        )}

        {/* the page */}
        <div style={{ position: 'absolute', left: pageCx - PW / 2, top: pageCy - PH / 2, width: PW, height: PH, scale: String(pageScale), rotate: `${pageRot}deg`, opacity: clamp(enter * 1.5) }}>
          <div style={{ position: 'absolute', left: -slip, top: slip * 0.7, width: PW, height: PH, background: p.accent2, mixBlendMode: blend, opacity: 0.9, clipPath: `polygon(0 0, ${PW - EAR}px 0, 100% ${EAR}px, 100% 100%, 0 100%)` }} />
          <div style={{ position: 'absolute', inset: 0, background: p.paper, clipPath: `polygon(0 0, ${PW - EAR}px 0, 100% ${EAR}px, 100% 100%, 0 100%)` }}>
            {lines.map((i) => (
              <div key={i} style={{ position: 'absolute', left: 60, right: 60, top: 220 + i * 70, height: 2, background: hexA('#1F2A6B', 0.08) }} />
            ))}
            <div style={{ position: 'absolute', left: 60, top: 80, fontFamily: FONTS.italiana, fontSize: 30, letterSpacing: '0.3em', textTransform: 'uppercase', color: hexA(pageInk, 0.6) }}>{p.pageLabel}</div>
            <div style={{ position: 'absolute', left: 60, top: 158, fontSize: 50, fontWeight: 500, color: pageInk, whiteSpace: 'nowrap' }}>
              <span style={{ position: 'absolute', left: -10, top: 8, height: 60, width: `calc(${swipe * 100}% + 20px)`, background: p.pop, mixBlendMode: 'multiply', rotate: '-1deg', opacity: swipe > 0 ? 1 : 0 }} />
              <span style={{ position: 'relative' }}>{typed}</span>
              <span style={{ display: 'inline-block', position: 'relative', width: 6, height: 62, marginLeft: 6, verticalAlign: '-0.22em', background: p.accent, opacity: caretOn }} />
            </div>
            {/* dog-ear */}
            <div style={{ position: 'absolute', right: 0, top: 0, width: EAR, height: EAR, background: `linear-gradient(225deg, transparent 50%, ${hexA('#000000', 0.09)} 50%, ${hexA('#000000', 0.03)} 100%)` }} />
          </div>
        </div>

        {/* shockwave ring from the page, starting outside it */}
        <svg style={{ position: 'absolute', inset: 0 }} width={W} height={H}>
          <circle cx={W / 2} cy={H / 2} r={500 + ring * 700} fill="none" stroke={p.accent} strokeWidth={mix(14, 1, ring)} opacity={frame >= HIT ? (1 - ring) * 0.7 : 0} />
        </svg>

        {/* eyebrow + wordmark */}
        <div
          style={{
            position: 'absolute',
            left: wmLeft + 8,
            top: wmTop - 46,
            fontFamily: FONTS.italiana,
            fontSize: 46,
            letterSpacing: '0.42em',
            textTransform: 'uppercase',
            color: p.ink,
            opacity: prog(frame, HIT + 8, 24),
            translate: `${mix(-24, 0, prog(frame, HIT + 8, 30))}px 0`,
          }}
        >
          {p.eyebrow}
        </div>
        {frame >= HIT && (
          <>
            <SweepReveal frame={frame} start={HIT + 4} dur={36} style={wmStyle}>
              <span style={{ position: 'absolute', left: slip * 0.55, top: slip * 0.4, color: p.accent2, opacity: 0.9 }}>{p.product}</span>
              <span style={{ position: 'relative', color: p.accent }}>{p.product}</span>
              <span style={{ display: 'inline-block', width: WM * 0.035, height: WM * 0.8, marginLeft: WM * 0.06, background: p.ink, opacity: wmCaret ? 1 : 0, verticalAlign: '-0.08em' }} />
            </SweepReveal>
            <Glint frame={frame} start={T.bars(3)} dur={44} style={wmStyle}>
              {p.product}
            </Glint>
          </>
        )}

        <WordsIn
          text={p.tagline}
          frame={frame}
          start={T.bars(2)}
          stagger={5}
          style={{ position: 'absolute', left: wmLeft + 6, top: wmTop + WM * 1.06, width: 900, fontSize: 56, lineHeight: 1.18, color: p.ink }}
        />

        {/* underline drawn on the bar-3 downbeat */}
        <div style={{ position: 'absolute', left: wmLeft + 6, top: wmTop + WM * 1.06 + 160, width: 240, height: 5, background: p.accent, transformOrigin: 'left', scale: `${prog(frame, T.bars(3), 30, ease.inOutSoft)} 1` }} />

        <div
          style={{
            position: 'absolute',
            left: wmLeft + 6,
            top: wmTop + WM * 1.06 + 196,
            padding: '20px 38px',
            borderRadius: 999,
            background: dark ? p.accent : p.ink,
            color: dark ? p.background : p.paper,
            fontSize: 44,
            fontWeight: 700,
            whiteSpace: 'nowrap',
            boxShadow: `8px 8px 0 ${p.accent}`,
            transformOrigin: 'left center',
            scale: String(prog(frame, T.bars(2) + T.beats(2), 26, ease.backOut)),
            opacity: clamp(prog(frame, T.bars(2) + T.beats(2), 10)),
          }}
        >
          {p.cta}
        </div>
      </AbsoluteFill>

      {/* riso ink flash: the whole sheet takes a pass of pink */}
      <AbsoluteFill style={{ background: p.accent, mixBlendMode: blend, opacity: flash }} />
      <FilmOverlay grain={0.07} vignette={dark ? 0.45 : 0.12} frame={frame} />
    </AbsoluteFill>
  );
}
