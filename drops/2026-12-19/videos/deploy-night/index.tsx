import type { CSSProperties, ReactNode } from 'react';
import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, image, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { FilmOverlay, clamp, ease, hexA, keys, mix, prog, rand, tempo, typed } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Deploy Night',
  category: 'event',
  description:
    'Meetup / livestream announcement in riso-zine style: a prompt types the command, the event title slams in off-register and snaps into place, date, time and venue chips pop on the beat, the speaker card slides in, then the RSVP.',
  tags: ['event', 'meetup', 'livestream', 'developer', 'riso', 'terminal'],
};

const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1920, height: 1080, fps: FPS, durationInFrames: T.bars(5) };

export const schema = z.object({
  command: text('Typed command').default('$ punt events --next'),
  eyebrow: text().default('Punt Live · meetup + stream'),
  title1: text('Title line 1').default('BARE METAL'),
  title2: text('Title line 2').default('NIGHT'),
  date: text().default('THU 21 JAN 2027'),
  time: text().default('19:00 CET'),
  venue: text().default('Halle 4, Berlin + livestream'),
  speaker: text('Speaker').default('Mira Okafor'),
  role: text('Speaker role').default('Staff engineer, Punt'),
  talk: text('Talk title').default('Shipping a 9 MB Rust binary to six regions'),
  cta: text('RSVP button').default('RSVP · punt.dev/night'),
  seats: text('Seat note').default('180 seats · free · pizza'),
  speakerPhoto: image('Speaker photo (optional)').default(''),
  paper: color('Paper').default('#F4EFE6'),
  ink: color('Ink').default('#1F2A6B'),
  accent: color('Fluoro pink').default('#FF48B0'),
  accent2: color('Riso blue').default('#0078BF'),
  pop: color('Yellow').default('#FFE800'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  blueprint: { paper: '#0F3B8C', ink: '#EAF2FF', accent: '#FFDD00', accent2: '#7FB2FF', pop: '#FFDD00' },
  acid: { paper: '#0B0B0B', ink: '#F0FFE0', accent: '#C6FF00', accent2: '#FF00E5', pop: '#00F0FF', title1: 'NO YAML', title2: 'RAVE' },
  workshop: {
    command: '$ punt events --workshop',
    eyebrow: 'Hands-on workshop',
    title1: 'C++ TO PROD',
    title2: 'IN 1 HOUR',
    date: 'SAT 06 FEB 2027',
    time: '10:00 GMT',
    venue: 'Shoreditch Works, London',
    speaker: 'Dev Raman',
    role: 'Developer advocate, Punt',
    talk: 'From make to a live game server, no containers',
    cta: 'Grab a seat · punt.dev/ws',
    seats: '40 laptops · bring yours',
  },
  memphis: { paper: '#FFF6E9', ink: '#1A1A2E', accent: '#FF6F91', accent2: '#00B3A4', pop: '#FFC93C' },
};

type P = z.infer<typeof schema>;

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 120;
};

/** Halftone blob: a dot screen masked to a soft circle. */
function Halftone({ x, y, r, dot, c, opacity, blend }: { x: number; y: number; r: number; dot: number; c: string; opacity: number; blend: CSSProperties['mixBlendMode'] }) {
  const mask = 'radial-gradient(circle, black 0%, rgba(0,0,0,0.55) 45%, transparent 70%)';
  return (
    <div
      style={{
        position: 'absolute',
        left: x - r,
        top: y - r,
        width: r * 2,
        height: r * 2,
        backgroundImage: `radial-gradient(circle, ${c} ${dot * 0.34}px, transparent ${dot * 0.36}px)`,
        backgroundSize: `${dot}px ${dot}px`,
        maskImage: mask,
        WebkitMaskImage: mask,
        opacity,
        mixBlendMode: blend,
      }}
    />
  );
}

/**
 * Riso overprint: the same text printed as a blue plate, a pink plate and the
 * key (ink) plate. `spread` is how far off-register the colour plates are.
 */
function Riso({ children, spread, p, style, blend }: { children: ReactNode; spread: number; p: P; style: CSSProperties; blend: CSSProperties['mixBlendMode'] }) {
  return (
    <div style={{ position: 'relative', ...style }}>
      <div style={{ position: 'absolute', inset: 0, color: p.accent2, translate: `${-spread}px ${spread * 0.6}px`, mixBlendMode: blend, opacity: 0.9 }}>{children}</div>
      <div style={{ position: 'absolute', inset: 0, color: p.accent, translate: `${spread * 0.9}px ${-spread * 0.5}px`, mixBlendMode: blend }}>{children}</div>
      <div style={{ position: 'relative', color: p.ink, mixBlendMode: blend === 'multiply' ? 'normal' : 'normal', opacity: 0.92 }}>{children}</div>
    </div>
  );
}

function Chip({ frame, at, children, p, bg, fg }: { frame: number; at: number; children: ReactNode; p: P; bg: string; fg: string }) {
  const t = prog(frame, at, 22, ease.backOut);
  return (
    <div
      style={{
        fontFamily: FONTS.silkscreen,
        fontWeight: 700,
        fontSize: 40,
        letterSpacing: '0.06em',
        color: fg,
        background: bg,
        padding: '16px 26px',
        border: `4px solid ${p.ink}`,
        boxShadow: `8px 8px 0 ${p.ink}`,
        whiteSpace: 'nowrap',
        opacity: clamp(t * 3),
        scale: String(mix(0.6, 1, t)),
        rotate: `${mix(-8, 0, t)}deg`,
        translate: `0 ${mix(30, 0, t)}px`,
      }}
    >
      {children}
    </div>
  );
}

export default function DeployNight(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const end = video.durationInFrames;
  const dark = isDark(p.paper);
  const blend: CSSProperties['mixBlendMode'] = dark ? 'screen' : 'multiply';

  const HIT = T.bars(1); // title slam on the bar-2 downbeat
  const CHIPS = T.bars(2);
  const CTA = T.bars(3);
  const OUT = end - T.beats(1);

  // Camera: slow push, a kick on the hit.
  const push = mix(1, 1.04, prog(frame, 0, end, ease.inOutSoft));
  const kick = keys(frame, [HIT - 1, HIT + 2, HIT + 16], [0, 1, 0], [ease.out, ease.outSoft]);
  const shakeX = kick * (rand(frame) - 0.5) * 14;
  const shakeY = kick * (rand(frame + 9) - 0.5) * 10;
  const exit = prog(frame, OUT, T.beats(1), ease.in);

  // Title: plates fly in wide off-register, snap close on the hit, keep a small living wobble.
  const snap = prog(frame, HIT - 4, 22, ease.out);
  const spread = mix(70, 7, snap) + Math.sin(frame / 14) * 1.5 * snap;
  const titleIn = prog(frame, HIT - 8, 12, ease.out);
  // VT323 sets ~0.4em per character; fill the ~1130 px left column.
  const TITLE = Math.round(Math.min(290, 1130 / (Math.max(p.title1.length, p.title2.length, 4) * 0.41)));

  const cursorOn = Math.floor(frame / (T.beat / 2)) % 2 === 0;
  const cmd = typed(frame, 12, FPS, 22, p.command);
  const breathe = 1 + Math.sin(frame / 50) * 0.04;
  const burst = prog(frame, HIT, 50, ease.out);

  const cardIn = prog(frame, CHIPS + T.beats(1), 34, ease.out);
  const ctaIn = prog(frame, CTA, 24, ease.backOut);
  const glint = mix(-30, 130, prog(frame, T.bars(4), 50, ease.inOut));

  return (
    <AbsoluteFill style={{ background: p.paper, color: p.ink, overflow: 'hidden' }}>
      {/* paper: dot grid with slow parallax and two breathing halftone blobs */}
      <AbsoluteFill style={{ backgroundImage: `radial-gradient(circle, ${hexA(p.ink, dark ? 0.16 : 0.1)} 1.6px, transparent 2.2px)`, backgroundSize: '36px 36px', backgroundPosition: `0px ${-frame * 0.15}px` }} />
      <Halftone x={W * 0.86} y={H * 0.18} r={560 * breathe} dot={22} c={p.accent} opacity={dark ? 0.45 : 0.6} blend={blend} />
      <Halftone x={W * 0.08} y={H * 0.95} r={520 / breathe} dot={18} c={p.accent2} opacity={dark ? 0.45 : 0.55} blend={blend} />

      <AbsoluteFill style={{ scale: String(push * (1 - exit * 0.04)), translate: `${shakeX}px ${shakeY}px`, opacity: 1 - exit }}>
        {/* prompt bar */}
        <div
          style={{
            position: 'absolute',
            left: 120,
            top: 100,
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            fontFamily: FONTS.mono,
            fontWeight: 700,
            fontSize: 46,
            padding: '14px 28px',
            background: dark ? hexA(p.ink, 0.08) : hexA('#FFFFFF', 0.55),
            border: `4px solid ${p.ink}`,
            opacity: prog(frame, 0, 16),
            translate: `${mix(-40, 0, prog(frame, 0, 26))}px 0`,
          }}
        >
          <span>
            <span style={{ color: p.accent }}>{cmd.slice(0, 1)}</span>
            {cmd.slice(1)}
          </span>
          <span style={{ width: 26, height: 46, background: p.pop, outline: `3px solid ${p.ink}`, opacity: cursorOn ? 1 : 0 }} />
        </div>

        {/* eyebrow */}
        <div
          style={{
            position: 'absolute',
            left: 124,
            top: 228,
            fontFamily: FONTS.silkscreen,
            fontSize: 34,
            letterSpacing: '0.28em',
            textTransform: 'uppercase',
            color: p.ink,
            opacity: prog(frame, T.beats(2), 20),
            translate: `0 ${mix(20, 0, prog(frame, T.beats(2), 26))}px`,
          }}
        >
          <span style={{ background: p.pop, padding: '4px 12px', color: dark ? p.paper : p.ink }}>{p.eyebrow}</span>
        </div>

        {/* halftone burst behind the title on the hit */}
        {frame >= HIT && (
          <div
            style={{
              position: 'absolute',
              left: 560 - 700 * burst,
              top: 470 - 700 * burst,
              width: 1400 * burst,
              height: 1400 * burst,
              borderRadius: '50%',
              backgroundImage: `radial-gradient(circle, ${p.pop} 7px, transparent 8px)`,
              backgroundSize: '28px 28px',
              maskImage: 'radial-gradient(circle, transparent 35%, black 55%, transparent 70%)',
              WebkitMaskImage: 'radial-gradient(circle, transparent 35%, black 55%, transparent 70%)',
              opacity: (1 - burst) * 0.9,
              mixBlendMode: blend,
            }}
          />
        )}

        {/* title */}
        <div style={{ position: 'absolute', left: 110, top: 270, opacity: titleIn, scale: String(mix(1.12, 1, snap)), transformOrigin: 'left center' }}>
          <Riso spread={spread} p={p} blend={blend} style={{ fontFamily: FONTS.vt323, fontSize: TITLE, lineHeight: 0.82, letterSpacing: '-0.01em', whiteSpace: 'nowrap' }}>
            <div>{p.title1}</div>
            <div>{p.title2}</div>
          </Riso>
          {/* glint pass on bar 5 */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              fontFamily: FONTS.vt323,
              fontSize: TITLE,
              lineHeight: 0.82,
              letterSpacing: '-0.01em',
              whiteSpace: 'nowrap',
              color: p.pop,
              maskImage: `linear-gradient(105deg, transparent ${glint - 8}%, black ${glint}%, transparent ${glint + 8}%)`,
              WebkitMaskImage: `linear-gradient(105deg, transparent ${glint - 8}%, black ${glint}%, transparent ${glint + 8}%)`,
            }}
          >
            <div>{p.title1}</div>
            <div>{p.title2}</div>
          </div>
        </div>

        {/* date / time / venue chips on beats */}
        <div style={{ position: 'absolute', left: 120, top: 772, display: 'flex', gap: 28, flexWrap: 'wrap', width: 1080 }}>
          <Chip frame={frame} at={CHIPS} p={p} bg={p.pop} fg={dark ? p.paper : p.ink}>
            {p.date}
          </Chip>
          <Chip frame={frame} at={CHIPS + T.beats(1)} p={p} bg={p.accent} fg={dark ? p.paper : p.ink}>
            {p.time}
          </Chip>
        </div>
        <div
          style={{
            position: 'absolute',
            left: 124,
            top: 885,
            fontFamily: FONTS.mono,
            fontWeight: 700,
            fontSize: 46,
            opacity: prog(frame, CHIPS + T.beats(2), 20),
            translate: `${mix(-30, 0, prog(frame, CHIPS + T.beats(2), 30))}px 0`,
          }}
        >
          › {p.venue}
        </div>
        <div style={{ position: 'absolute', left: 124, top: 945, fontFamily: FONTS.mono, fontSize: 40, color: p.ink, opacity: prog(frame, CTA + T.beats(1), 20) * 0.85 }}>› {p.seats}</div>

        {/* speaker card */}
        <div
          style={{
            position: 'absolute',
            right: 110,
            top: 230,
            width: 520,
            opacity: clamp(cardIn * 1.6),
            translate: `${mix(160, 0, cardIn)}px 0`,
            rotate: `${mix(6, 2, cardIn)}deg`,
          }}
        >
          <div style={{ position: 'absolute', inset: 0, translate: '18px 18px', background: p.accent2, mixBlendMode: blend }} />
          <div style={{ position: 'relative', background: dark ? hexA('#000000', 0.25) : p.paper, border: `5px solid ${p.ink}`, padding: 32 }}>
            <div style={{ position: 'relative', width: '100%', height: 360, overflow: 'hidden', background: p.accent, border: `4px solid ${p.ink}` }}>
              {p.speakerPhoto ? (
                <>
                  <Img src={p.speakerPhoto} style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'grayscale(1) contrast(1.2)', mixBlendMode: 'multiply' }} />
                  <div style={{ position: 'absolute', inset: 0, background: p.accent, mixBlendMode: 'screen', opacity: 0.35 }} />
                </>
              ) : (
                <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONTS.vt323, fontSize: 220, color: p.ink }}>
                  <div style={{ position: 'absolute', inset: 0, backgroundImage: `radial-gradient(circle, ${hexA(p.ink, 0.25)} 5px, transparent 6px)`, backgroundSize: '22px 22px' }} />
                  <span style={{ position: 'relative' }}>
                    {p.speaker
                      .split(' ')
                      .map((w) => w[0])
                      .join('')
                      .slice(0, 2)}
                  </span>
                </div>
              )}
              <div style={{ position: 'absolute', left: 16, top: 16, fontFamily: FONTS.silkscreen, fontSize: 24, background: p.pop, color: p.ink, padding: '4px 10px', border: `3px solid ${p.ink}` }}>TALK 01</div>
            </div>
            <div style={{ fontFamily: FONTS.vt323, fontSize: 72, lineHeight: 1, marginTop: 22, color: p.ink }}>{p.speaker}</div>
            <div style={{ fontFamily: FONTS.silkscreen, fontSize: 28, letterSpacing: '0.06em', marginTop: 6, color: p.ink, opacity: 0.85 }}>{p.role}</div>
            <div style={{ fontFamily: FONTS.mono, fontWeight: 700, fontSize: 34, lineHeight: 1.3, marginTop: 16, color: p.ink }}>“{p.talk}”</div>
          </div>
        </div>

        {/* RSVP */}
        <div style={{ position: 'absolute', right: 110, top: 920, display: 'flex', alignItems: 'center', gap: 24 }}>
          <div
            style={{
              fontFamily: FONTS.silkscreen,
              fontWeight: 700,
              fontSize: 40,
              letterSpacing: '0.04em',
              color: p.paper,
              background: p.ink,
              padding: '18px 30px',
              boxShadow: `10px 10px 0 ${p.accent}`,
              opacity: clamp(ctaIn * 3),
              scale: String(mix(0.5, 1, ctaIn) * (1 + Math.max(0, Math.sin(((frame - CTA) / T.beat) * Math.PI)) * 0.025 * (frame > CTA + 30 ? 1 : 0))),
              whiteSpace: 'nowrap',
            }}
          >
            {p.cta} →
          </div>
        </div>
      </AbsoluteFill>

      {/* hit flash: a yellow overprint wash */}
      <AbsoluteFill style={{ background: p.pop, mixBlendMode: blend, opacity: keys(frame, [HIT - 1, HIT + 1, HIT + 18], [0, 0.55, 0], [ease.out, ease.outSoft]) }} />
      {/* exit: pink plate wipes across */}
      <div style={{ position: 'absolute', top: 0, bottom: 0, left: mix(W, -W * 0.1, prog(frame, OUT - 6, T.beats(1), ease.inOut)), width: W * 1.2, background: p.accent, mixBlendMode: blend }} />
      <FilmOverlay grain={0.08} vignette={dark ? 0.4 : 0.12} frame={frame} />
    </AbsoluteFill>
  );
}
