import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, font, image, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { FilmOverlay, Glint, SweepReveal, WordsIn, displayFace, ease, hexA, mix, prog, rand, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'All-Hands Lower Third',
  category: 'lower-third',
  description:
    'Riso lower-third for all-hands, town halls and team updates: pink and blue ink slabs wipe in misregistered, the name sweeps onto a paper plate, role and an "out of office" date chip pop on the beat, then it all wipes out.',
  tags: ['lower third', 'name tag', 'all-hands', 'team', 'riso', 'speaker'],
};

// 60 fps on a 120 BPM grid: 1 beat = 30 frames. 6 s = 3 bars.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1920, height: 1080, fps: FPS, durationInFrames: T.bars(3) };

export const schema = z.object({
  name: text('Name').default('Priya Raman'),
  role: text('Role').default('Head of People · Overlap'),
  chip: text('Status chip (empty to hide)').default('out 24 dec – 2 jan'),
  headshot: image('Headshot (optional)').default(''),
  footage: image('Background still (optional)').default(''),
  font: font('Name font').default('syne'),
  paper: color('Paper').default('#F4EFE6'),
  ink: color('Ink').default('#1F2A6B'),
  inkA: color('Ink A').default('#FF48B0'),
  inkB: color('Ink B').default('#0078BF'),
  pop: color('Pop').default('#FFE800'),
});

// A riso-style placeholder portrait so the "with photo" layout can be previewed.
const SAMPLE_HEADSHOT = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" fill="#FFB3DA"/><circle cx="100" cy="84" r="40" fill="#0078BF" opacity="0.9"/><path d="M28 200c6-48 36-70 72-70s66 22 72 70z" fill="#0078BF" opacity="0.9"/><circle cx="108" cy="80" r="40" fill="#FF48B0" opacity="0.55"/></svg>`,
)}`;

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'with-photo': { headshot: SAMPLE_HEADSHOT, name: 'Marcus Okafor', role: 'Engineering Manager, Platform', chip: 'on call this week' },
  'no-chip': { chip: '', name: 'Jun Watanabe', role: 'Product Designer · Tokyo (UTC+9)' },
  bauhaus: { paper: '#F2EBDD', ink: '#111111', inkA: '#D9381E', inkB: '#1D4E9E', pop: '#F2B90F', font: 'archivo' },
  memphis: { paper: '#FFF6E9', ink: '#1A1A2E', inkA: '#FF6F91', inkB: '#00B3A4', pop: '#FFC93C', name: 'Ana Souza', role: 'Customer Success Lead', chip: 'back mon 5 jan' },
};

type P = z.infer<typeof schema>;

/** Placeholder "footage": soft drifting riso blobs on paper, so the template looks finished on its own. */
function Stage({ p, frame, W, H }: { p: P; frame: number; W: number; H: number }) {
  if (p.footage) return <Img src={p.footage} style={{ position: 'absolute', inset: 0, width: W, height: H, objectFit: 'cover' }} />;
  const blobs = [
    { x: 0.72, y: 0.3, r: 520, c: p.inkA, sp: 0.4 },
    { x: 0.88, y: 0.62, r: 420, c: p.inkB, sp: -0.3 },
    { x: 0.42, y: 0.12, r: 300, c: p.pop, sp: 0.25 },
  ];
  return (
    <AbsoluteFill style={{ background: p.paper }}>
      {blobs.map((b, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: b.x * W - b.r + Math.sin(frame / 60 + i) * 160 * b.sp,
            top: b.y * H - b.r + Math.cos(frame / 75 + i) * 40,
            width: b.r * 2,
            height: b.r * 2,
            borderRadius: '50%',
            background: `radial-gradient(circle, ${hexA(b.c, 0.55)} 0%, ${hexA(b.c, 0)} 68%)`,
            mixBlendMode: 'multiply',
          }}
        />
      ))}
      {/* halftone screen, drifting slowly */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `radial-gradient(circle, ${hexA(p.ink, 0.12)} 2.4px, transparent 3px)`,
          backgroundSize: '22px 22px',
          backgroundPosition: `${frame * 0.2}px ${-frame * 0.1}px`,
        }}
      />
    </AbsoluteFill>
  );
}

export default function AllHandsLowerThird(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const end = video.durationInFrames;
  const OUT = end - 48; // exit starts on the last beat before the end

  const NAME = p.name.length > 16 ? 76 : 92;
  const ROLE = 44;
  const photo = !!p.headshot;
  const PH = 188; // headshot diameter
  const left = 120;
  const plateX = left + (photo ? PH * 0.62 : 0);
  const textX = plateX + (photo ? PH * 0.5 : 44);
  const nameW = p.name.length * NAME * (p.font === 'syne' || p.font === 'unbounded' ? 0.9 : 0.66);
  const roleW = p.role.length * ROLE * 0.5;
  const plateW = Math.min(W - plateX - 160, Math.max(nameW, roleW) + (textX - plateX) + 70);
  const plateH = 220;
  const plateY = H - 140 - plateH;

  // Entrances (in) and exit (out), all wipes anchored on the left edge.
  const out = prog(frame, OUT, 30, ease.in);
  const slabA = prog(frame, 0, 22, ease.out) * (1 - prog(frame, OUT + 10, 26, ease.in));
  const slabB = prog(frame, 6, 22, ease.out) * (1 - prog(frame, OUT + 6, 26, ease.in));
  const plate = prog(frame, 12, 26, ease.inOutSoft) * (1 - out);
  const chipIn = prog(frame, T.beats(3), 22, ease.backOut) * (1 - prog(frame, OUT - 6, 18, ease.in));
  const photoIn = prog(frame, 18, 30, ease.backOut) * (1 - prog(frame, OUT, 22, ease.in));
  // Hold life: the two passes drift in and out of register.
  const drift = Math.sin((frame / T.bar) * Math.PI * 2) * 12;

  const slab = (c: string, dx: number, dy: number, k: number) => (
    <div
      style={{
        position: 'absolute',
        left: plateX + dx,
        top: plateY + dy,
        width: plateW,
        height: plateH,
        borderRadius: 28,
        background: c,
        mixBlendMode: 'multiply',
        transformOrigin: 'left center',
        scale: `${k} 1`,
        backgroundImage: `radial-gradient(circle, ${hexA('#000000', 0.12)} 1.6px, transparent 2px)`,
        backgroundSize: '9px 9px',
      }}
    />
  );

  return (
    <AbsoluteFill style={{ fontFamily: FONTS.bricolage }}>
      <Stage p={p} frame={frame} W={W} H={H} />

      {/* Ink passes behind the plate: pink offset down-right, blue offset down-left. */}
      {slab(p.inkA, 22 + drift, 20, slabA)}
      {slab(p.inkB, -14, 34 - drift * 0.6, slabB)}

      {/* Paper plate, revealed by a left→right clip wipe */}
      <div
        style={{
          position: 'absolute',
          left: plateX,
          top: plateY,
          width: plateW,
          height: plateH,
          borderRadius: 28,
          background: p.paper,
          border: `4px solid ${p.ink}`,
          boxSizing: 'border-box',
          clipPath: `inset(-10px ${(1 - plate) * 100}% -10px -10px round 28px)`,
          overflow: 'hidden',
        }}
      >
        {/* role band along the bottom */}
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 78, background: p.ink }} />
      </div>

      {/* Mid-hold beat: a yellow highlighter stroke draws under the name */}
      <div
        style={{
          position: 'absolute',
          left: textX - 10,
          top: plateY + 72,
          width: Math.min(nameW, plateW - (textX - plateX) - 30) + 20,
          height: 34,
          borderRadius: 8,
          background: p.pop,
          mixBlendMode: 'multiply',
          rotate: '-1deg',
          transformOrigin: 'left center',
          scale: `${prog(frame, T.bars(1) + T.beat, 26, ease.inOutSoft) * (1 - out)} 1`,
        }}
      />

      {/* Name: sweep reveal, then a glint at bar 2 */}
      {frame >= T.beat - 4 && (
        <div style={{ position: 'absolute', left: textX, top: plateY + 18, opacity: 1 - out, translate: `${-out * 40}px 0` }}>
          <SweepReveal frame={frame} start={T.beat} dur={30}>
            <div style={{ ...displayFace(p.font), fontSize: NAME, lineHeight: 1.1, letterSpacing: '-0.03em', color: p.ink, whiteSpace: 'nowrap' }}>{p.name}</div>
          </SweepReveal>
          <Glint frame={frame} start={T.bars(2)} dur={44} style={{ position: 'absolute', inset: 0, ...displayFace(p.font), fontSize: NAME, lineHeight: 1.1, letterSpacing: '-0.03em', whiteSpace: 'nowrap' }}>
            {p.name}
          </Glint>
        </div>
      )}

      {/* Role words rise into the ink band */}
      <div style={{ position: 'absolute', left: textX, top: plateY + plateH - 70, height: 60, display: 'flex', alignItems: 'center', opacity: 1 - out, clipPath: `inset(0 ${(1 - plate) * 100}% 0 0)` }}>
        <WordsIn text={p.role} frame={frame} start={T.beats(1.5)} stagger={4} dur={20} rise={18} style={{ fontSize: ROLE, fontWeight: 600, color: p.paper, whiteSpace: 'nowrap', flexWrap: 'nowrap' }} />
      </div>

      {/* Status chip pops on beat 3, hanging off the plate's top-right corner */}
      {p.chip && (
        <div
          style={{
            position: 'absolute',
            left: plateX + plateW - 40,
            top: plateY - 78,
            translate: '-100% 0',
            scale: String(chipIn),
            transformOrigin: 'right bottom',
            rotate: `${mix(-8, -3, chipIn)}deg`,
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            padding: '14px 28px',
            borderRadius: 999,
            background: p.pop,
            border: `4px solid ${p.ink}`,
            boxShadow: `6px 6px 0 ${p.ink}`,
            fontFamily: FONTS.majormono,
            fontSize: 40,
            color: p.ink,
            whiteSpace: 'nowrap',
          }}
        >
          <span style={{ width: 18, height: 18, borderRadius: '50%', background: p.inkA, boxShadow: `4px 2px 0 ${p.inkB}`, scale: String(1 + 0.15 * Math.sin(frame / 8)) }} />
          {p.chip}
        </div>
      )}

      {/* Optional headshot punched through the slabs, overlapping the plate's left edge */}
      {photo && (
        <div style={{ position: 'absolute', left, top: plateY + plateH / 2 - PH / 2, width: PH, height: PH, scale: String(photoIn), rotate: `${mix(-12, 0, photoIn)}deg` }}>
          <div style={{ position: 'absolute', inset: 0, translate: '10px 10px', borderRadius: '50%', background: p.inkA, mixBlendMode: 'multiply' }} />
          <Img src={p.headshot} style={{ position: 'absolute', inset: 0, width: PH, height: PH, borderRadius: '50%', objectFit: 'cover', border: `5px solid ${p.ink}`, boxSizing: 'border-box' }} />
        </div>
      )}

      {/* Little registration marks that tick in, a print-shop wink */}
      {[0, 1].map((i) => {
        const k = prog(frame, 26 + i * 6, 18, ease.backOut) * (1 - out);
        const x = i ? plateX + plateW + 30 : plateX - 46;
        const y = i ? plateY + plateH + 22 : plateY - 30;
        return (
          <svg key={i} width={40} height={40} viewBox="-20 -20 40 40" style={{ position: 'absolute', left: x - 20, top: y - 20, scale: String(k), rotate: `${frame * 0.6 + rand(i) * 90}deg` }}>
            <circle r={9} fill="none" stroke={p.ink} strokeWidth={2.5} />
            <path d="M-17 0H17M0 -17V17" stroke={p.ink} strokeWidth={2.5} />
          </svg>
        );
      })}

      <FilmOverlay grain={0.05} vignette={p.footage ? 0.3 : 0.12} frame={frame} />
    </AbsoluteFill>
  );
}
