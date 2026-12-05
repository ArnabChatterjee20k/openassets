import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, image, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Dust, FilmOverlay, Glint, WordsIn, clamp, displayFace, ease, hexA, keys, mix, prog, rand, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Pages Milestone',
  category: 'milestone',
  description:
    'Story-format milestone: riso pages drop onto a stack one per beat while a counter climbs, then "10 million" slams in huge Bodoni with an ink flash and a misregistered blue plate, followed by a thank-you line, highlighter swipe and sign-off.',
  tags: ['milestone', 'thank you', 'counter', 'story', 'riso', 'notes'],
};

// 60 fps on a 120 BPM grid: 1 beat = 30 frames, 1 bar = 120 frames. 5 bars = 10 s.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1080, height: 1920, fps: FPS, durationInFrames: T.bars(5) };

export const schema = z.object({
  eyebrow: text().default('Milestone · December 2026'),
  number: text('Big number').default('10'),
  unit: text('Unit (italic)').default('million'),
  label: text('What was counted').default('pages written down'),
  thanks: textarea('Thank-you line').default('Thank you for every grocery list, phone number and 2 a.m. idea.'),
  signoff: text('Sign-off').default('Recto · recto.page'),
  background: color().default('#F4EFE6'),
  paper: color('Pages').default('#FBF8F2'),
  ink: color('Ink').default('#1F2A6B'),
  accent: color('Accent (pink)').default('#FF48B0'),
  accent2: color('Overprint (blue)').default('#0078BF'),
  pop: color('Highlighter').default('#FFE800'),
  photo: image('Team or app photo (optional)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'ink & gold': { background: '#0D0D0F', paper: '#F3EDE2', ink: '#F3EDE2', accent: '#C9A45C', accent2: '#6E6A62', pop: '#E8D9B5' },
  candy: { background: '#FDF3F8', paper: '#FFFFFF', ink: '#3A1F4A', accent: '#FF7EB6', accent2: '#8A7BFF', pop: '#4FD1C5', number: '1', unit: 'million', label: 'checklists ticked off' },
  frost: { background: '#E9EEF1', paper: '#FFFFFF', ink: '#17242E', accent: '#E4572E', accent2: '#2F6F8F', pop: '#A7C4D4', number: '250', unit: 'thousand', label: 'people writing daily' },
};

type P = z.infer<typeof schema>;

const lum = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114;
};

const HIT = T.bars(1);
const SHEETS = 6;
const SW = 420;
const SH = 520;
const EAR = 76;
const clip = `polygon(0 0, ${SW - EAR}px 0, 100% ${EAR}px, 100% 100%, 0 100%)`;

/** One sheet of the stack. Sheets land one per beat in bar 1, two more on the hit. */
function Sheet({ i, frame, p, stackY, sway }: { i: number; frame: number; p: P; stackY: number; sway: number }) {
  const at = i < 4 ? i * T.beat + 4 : HIT + (i - 4) * 6;
  const fall = prog(frame, at, 22, ease.out);
  if (frame < at - 1) return null;
  const rot = (rand(i * 3.7) - 0.5) * 10 + sway * (i + 1) * 0.25;
  const dx = (rand(i * 9.1) - 0.5) * 50;
  const y = stackY - i * 12 - (1 - fall) * 1300;
  const ink = lum(p.paper) > 128 ? (lum(p.ink) < 128 ? p.ink : '#1F1B16') : p.paper;
  const top = i === SHEETS - 1;
  return (
    <div style={{ position: 'absolute', left: 540 - SW / 2 + dx, top: y, width: SW, height: SH, rotate: `${rot * fall + (1 - fall) * (i % 2 ? 24 : -24)}deg` }}>
      <div style={{ position: 'absolute', inset: 0, background: p.paper, clipPath: clip, boxShadow: '0 0 0 1px rgba(0,0,0,0.05)' }}>
        {[0, 1, 2, 3, 4].map((k) => (
          <div key={k} style={{ position: 'absolute', left: 52, top: 110 + k * 58, height: 14, width: [260, 310, 210, 290, 160][(k + i) % 5], borderRadius: 7, background: hexA(ink, top ? 0.85 : 0.18) }} />
        ))}
        {top && <div style={{ position: 'absolute', left: 46, top: 110 + 58 - 12, height: 38, width: 330, background: p.pop, mixBlendMode: 'multiply', opacity: 0.9, rotate: '-1deg' }} />}
        {top && <div style={{ position: 'absolute', left: 52 + 172, top: 110 + 4 * 58 - 14, width: 8, height: 44, background: p.accent, opacity: Math.floor(frame / 16) % 2 === 0 ? 1 : 0 }} />}
        <div style={{ position: 'absolute', right: 0, top: 0, width: EAR, height: EAR, background: `linear-gradient(225deg, transparent 50%, ${hexA('#000000', 0.09)} 50%, ${hexA('#000000', 0.03)} 100%)` }} />
      </div>
    </div>
  );
}

export default function PagesMilestone(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const end = video.durationInFrames;
  const dark = lum(p.background) < 110;
  const blend = dark ? 'screen' : 'multiply';

  const target = parseFloat(p.number.replace(/[^0-9.]/g, '')) || 10;
  const count = frame < HIT ? Math.floor(target * prog(frame, 6, HIT - 10, ease.inSoft) * 0.97) : null;
  const shown = count === null ? p.number : String(count);

  const flash = keys(frame, [HIT - 1, HIT + 3, HIT + 30], [0, 0.85, 0], [ease.out, ease.outSoft]);
  const punch = frame < HIT ? mix(0.82, 0.92, prog(frame, 0, HIT, ease.inSoft)) : mix(1.14, 1, prog(frame, HIT, 26, ease.out));
  const slip = keys(frame, [HIT - 2, HIT + 6, HIT + 60], [6, 46, 16], [ease.out, ease.inOutSoft]);
  const ring = prog(frame, HIT, 70, ease.out);
  const shake = frame >= HIT && frame < HIT + 16 ? Math.sin(frame * 2.1) * (1 - (frame - HIT) / 16) * 10 : 0;
  const push = mix(1, 1.04, prog(frame, 0, end, ease.inOutSoft));
  const outro = prog(frame, end - 40, 40, ease.inOut);
  const sway = Math.sin(frame / 45) * prog(frame, T.bars(3), 60);

  const NUM = shown.length > 3 ? 360 : shown.length > 2 ? 440 : 600;
  const numCy = 640;
  const numStyle = { ...displayFace('bodoni', { italic: true }), fontSize: NUM, lineHeight: 1, letterSpacing: '-0.05em', whiteSpace: 'nowrap' as const };
  const UNIT = p.unit.length > 8 ? 150 : 180;
  const unitIn = prog(frame, HIT + 6, 30, ease.out);
  const swipe = prog(frame, T.bars(3), 26, ease.inOut);

  const stackY = 1420;

  return (
    <AbsoluteFill style={{ background: p.background, color: p.ink, fontFamily: FONTS.familjen, overflow: 'hidden' }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 50% at 50% 35%, ${hexA('#ffffff', dark ? 0.05 : 0.55)} 0%, transparent 70%)` }} />
      <AbsoluteFill
        style={{
          backgroundImage: `radial-gradient(circle, ${hexA(p.accent2, dark ? 0.2 : 0.14)} 2.4px, transparent 3px)`,
          backgroundSize: '30px 30px',
          backgroundPosition: `0px ${-frame * 0.2}px`,
          maskImage: 'linear-gradient(180deg, transparent 40%, black 95%)',
          WebkitMaskImage: 'linear-gradient(180deg, transparent 40%, black 95%)',
        }}
      />

      <AbsoluteFill style={{ scale: String(push), translate: `${shake}px ${shake * 0.5}px`, opacity: 1 - outro }}>
        {/* riso discs behind the number */}
        <div style={{ position: 'absolute', left: 560 + Math.sin(frame / 70) * 16, top: 300, width: 520, height: 520, borderRadius: '50%', background: p.accent2, mixBlendMode: blend, opacity: 0.85 * prog(frame, 0, 30) }} />
        <div style={{ position: 'absolute', left: -180, top: 1180 + Math.cos(frame / 80) * 14, width: 640, height: 640, borderRadius: '50%', background: p.accent, mixBlendMode: blend, opacity: 0.9 * prog(frame, 10, 30) }} />

        <Dust frame={frame} width={W} height={H} count={50} color={p.accent2} seed={4} speed={0.6} opacity={0.35} maxSize={6} />

        {/* eyebrow */}
        <div style={{ position: 'absolute', top: 170, width: W, textAlign: 'center', fontFamily: FONTS.italiana, fontSize: 46, letterSpacing: '0.34em', textTransform: 'uppercase', opacity: prog(frame, 4, 24), translate: `0 ${mix(16, 0, prog(frame, 4, 30))}px` }}>{p.eyebrow}</div>

        {/* shockwave from the number, starting outside it */}
        <svg style={{ position: 'absolute', inset: 0 }} width={W} height={H}>
          <circle cx={W / 2} cy={numCy} r={380 + ring * 700} fill="none" stroke={p.accent} strokeWidth={mix(16, 1, ring)} opacity={frame >= HIT ? (1 - ring) * 0.7 : 0} />
        </svg>

        {/* the number: blue plate slipped under a pink plate */}
        <div style={{ position: 'absolute', top: numCy - NUM * 0.56, width: W, display: 'flex', justifyContent: 'center', scale: String(punch), opacity: prog(frame, 0, 16) }}>
          <div style={{ position: 'relative' }}>
            <div style={{ ...numStyle, position: 'absolute', left: slip, top: slip * 0.6, color: p.accent2, opacity: 0.9 }}>{shown}</div>
            <div style={{ ...numStyle, position: 'relative', color: frame < HIT ? p.ink : p.accent }}>{shown}</div>
            <Glint frame={frame} start={T.bars(3) + 20} dur={44} style={{ ...numStyle, position: 'absolute', left: 0, top: 0 }}>
              {shown}
            </Glint>
          </div>
        </div>

        {/* unit with a highlighter swipe under it */}
        <div style={{ position: 'absolute', top: numCy + NUM * 0.36, width: W, display: 'flex', justifyContent: 'center', opacity: unitIn, translate: `0 ${mix(30, 0, unitIn)}px`, filter: unitIn < 1 ? `blur(${(1 - unitIn) * 10}px)` : undefined }}>
          <div style={{ position: 'relative' }}>
            <div style={{ position: 'absolute', left: -20, right: -20, top: UNIT * 0.5, height: UNIT * 0.42, background: p.pop, mixBlendMode: blend, transformOrigin: 'left', scale: `${swipe} 1`, rotate: '-1.5deg' }} />
            <div style={{ ...displayFace('bodoni', { italic: true, weight: 400 }), position: 'relative', fontSize: UNIT, lineHeight: 1.05, letterSpacing: '-0.02em', color: p.ink, whiteSpace: 'nowrap' }}>{p.unit}</div>
          </div>
        </div>

        {/* label + thanks */}
        <WordsIn
          text={p.label}
          frame={frame}
          start={T.bars(2)}
          stagger={5}
          style={{ position: 'absolute', top: numCy + NUM * 0.36 + UNIT * 1.25, width: W, justifyContent: 'center', fontFamily: FONTS.italiana, fontSize: 60, letterSpacing: '0.16em', textTransform: 'uppercase', color: p.ink }}
        />
        <WordsIn
          text={p.thanks}
          frame={frame}
          start={T.bars(2) + T.beats(2)}
          stagger={3}
          style={{ position: 'absolute', top: numCy + NUM * 0.36 + UNIT * 1.25 + 100, left: 120, width: W - 240, justifyContent: 'center', textAlign: 'center', fontSize: 46, lineHeight: 1.3, color: p.ink, opacity: 0.9 }}
        />

        {/* stack of pages */}
        {Array.from({ length: SHEETS }, (_, i) => (
          <Sheet key={i} i={i} frame={frame} p={p} stackY={stackY} sway={sway} />
        ))}

        {/* optional photo, duotoned like a riso print, pinned on the stack */}
        {p.photo && (
          <div
            style={{
              position: 'absolute',
              left: 600,
              top: stackY - 120,
              width: 360,
              height: 440,
              padding: 18,
              background: p.paper,
              rotate: `${mix(14, 7, prog(frame, T.bars(2), 30))}deg`,
              boxShadow: `14px 14px 0 ${p.accent2}`,
              opacity: prog(frame, T.bars(2), 20),
              translate: `${mix(200, 0, prog(frame, T.bars(2), 34, ease.out))}px 0`,
            }}
          >
            <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden', background: p.accent2 }}>
              <Img src={p.photo} style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'grayscale(1) contrast(1.15)', mixBlendMode: 'multiply' }} />
              <div style={{ position: 'absolute', inset: 0, background: p.accent, mixBlendMode: 'screen', opacity: 0.55 }} />
            </div>
          </div>
        )}

        {/* sign-off */}
        <div
          style={{
            position: 'absolute',
            bottom: 140,
            width: W,
            display: 'flex',
            justifyContent: 'center',
            opacity: clamp(prog(frame, T.bars(3) + T.beats(2), 12)),
            scale: String(prog(frame, T.bars(3) + T.beats(2), 26, ease.backOut)),
          }}
        >
          <div style={{ padding: '22px 44px', borderRadius: 999, background: dark ? p.accent : p.ink, color: dark ? p.background : p.paper, fontSize: 46, fontWeight: 700, whiteSpace: 'nowrap', boxShadow: `8px 8px 0 ${p.accent}` }}>{p.signoff}</div>
        </div>
      </AbsoluteFill>

      <AbsoluteFill style={{ background: p.accent, mixBlendMode: blend, opacity: flash }} />
      <FilmOverlay grain={0.07} vignette={dark ? 0.45 : 0.12} frame={frame} />
    </AbsoluteFill>
  );
}
