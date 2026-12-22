import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, font, image, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, Dust, FilmOverlay, Glint, Streaks, SweepReveal, WordsIn, bezierPoint, clamp, displayFace, ease, hexA, keys, mix, prog, rand, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Live Tracking Announcement',
  category: 'announcement',
  description: 'Feature announcement for live order tracking: 70s stripes sweep in, a phone pops up, the route draws itself and a rider races it while the ETA ticks down to "Delivered".',
  tags: ['announcement', 'feature', 'delivery', 'tracking', 'app'],
};

// 60 fps on a 120 BPM grid: 1 beat = 30 frames, 1 bar = 120. Four bars = 8 s.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1920, height: 1080, fps: FPS, durationInFrames: T.bars(4) };

export const schema = z.object({
  eyebrow: text().default('New in Brasa'),
  title: text().default('Track every bite'),
  subtitle: text().default('Watch your order go from grill to doorstep, live.'),
  restaurant: text('Restaurant').default('Koji Ramen Bar'),
  dish: text('Order').default('Spicy miso ramen ×2'),
  eta: text('ETA label').default('Arriving 7:42 PM'),
  delivered: text('Arrival label').default('Delivered. Enjoy!'),
  cta: text('Call to action').default('Update the app  →  brasa.app'),
  dishImage: image('Dish photo (optional)').default(''),
  font: font('Title font').default('shrikhand'),
  background: color().default('#1A0A06'),
  surface: color().default('#2E120B'),
  accent: color().default('#FF4D00'),
  accent2: color('Second color').default('#FFB000'),
  pop: color('Pop').default('#FF2E63'),
  textColor: color('Text').default('#FFEDE0'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'cherry-cola': { background: '#2A0A10', surface: '#3F1019', accent: '#E3173E', accent2: '#F5C6AA', pop: '#F7B32B', textColor: '#FFE8E0' },
  'desert-dusk': { background: '#2B1B2E', surface: '#45293F', accent: '#FF8E5E', accent2: '#FFD27F', pop: '#E5487A', textColor: '#FFE9D6', font: 'fraunces', title: 'Dinner, in real time' },
  'citrus-day': { background: '#FFF8E1', surface: '#FFE9A8', accent: '#FF7A00', accent2: '#2BB24C', pop: '#FF3D7F', textColor: '#1C2B1A', eta: 'Arriving 12:15 PM', dish: 'Poke bowl + iced tea', restaurant: 'Ono Poke Co.' },
};

type P = z.infer<typeof schema>;

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 140;
};

// Beat map
const PHONE_IN = T.beats(2); // phone pops
const ROUTE = T.beats(3); // route draws
const TITLE = T.bars(1); // bar 2 downbeat: title + rider sets off
const CHIP = T.bars(1) + T.beats(2); // ETA chip pops
const ARRIVE = T.bars(2) + T.beats(3); // rider reaches the door: flash
const CTA = T.bars(3); // bar 4: CTA
const END = video.durationInFrames;

// Phone screen is 420 × 860; the route runs from the kitchen (bottom-left) to home (top-right).
type V2 = [number, number];
const SEGS: [V2, V2, V2, V2][] = [
  [[86, 690], [86, 600], [180, 600], [200, 520]],
  [[200, 520], [220, 440], [120, 420], [150, 340]],
  [[150, 340], [180, 260], [330, 300], [334, 196]],
];
const routeD = `M${SEGS[0][0].join(',')} ` + SEGS.map((s) => `C${s[1].join(',')} ${s[2].join(',')} ${s[3].join(',')}`).join(' ');
const along = (t: number): V2 => {
  const k = Math.min(SEGS.length - 1, Math.floor(t * SEGS.length));
  const s = SEGS[k];
  return bezierPoint(t * SEGS.length - k, s[0], s[1], s[2], s[3]);
};

function Pin({ x, y, c, ring, s = 1 }: { x: number; y: number; c: string; ring: string; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={4} rx={14} ry={5} fill="rgba(0,0,0,0.35)" />
      <path d="M0,0 C-6,-12 -20,-20 -20,-36 A20,20 0 1 1 20,-36 C20,-20 6,-12 0,0 Z" fill={c} stroke={ring} strokeWidth={3} />
      <circle cx={0} cy={-36} r={8} fill={ring} />
    </g>
  );
}

function Phone({ p, frame }: { p: P; frame: number }) {
  const dark = isDark(p.background);
  const screen = dark ? '#24100A' : '#FFF3D6';
  const street = dark ? hexA(p.textColor, 0.1) : hexA(p.textColor, 0.12);
  const block = dark ? hexA(p.textColor, 0.05) : hexA(p.textColor, 0.06);
  const draw = prog(frame, ROUTE, 70, ease.inOutSoft);
  const travel = prog(frame, TITLE, ARRIVE - TITLE, ease.inOutSoft);
  const [rx, ry] = along(travel);
  const [tx, ty] = along(Math.min(1, travel + 0.02));
  const ang = (Math.atan2(ty - ry, tx - rx) * 180) / Math.PI;
  const arrived = frame >= ARRIVE;
  const ring = prog(frame, ARRIVE, 40, ease.out);
  const homePop = arrived ? mix(1.5, 1, prog(frame, ARRIVE, 20, ease.backOut)) : 1;
  const mins = Math.max(0, Math.round(mix(12, 0, travel)));
  const chipIn = prog(frame, CHIP, 22, ease.backOut);
  const delivered = prog(frame, ARRIVE, 18, ease.backOut);
  return (
    <div style={{ position: 'absolute', inset: 22, borderRadius: 52, overflow: 'hidden', background: screen }}>
      <svg width={420} height={860} viewBox="0 0 420 860" style={{ position: 'absolute', inset: 0 }}>
        {/* city blocks + streets */}
        {Array.from({ length: 6 }, (_, r) =>
          Array.from({ length: 4 }, (_, c) => <rect key={`${r}-${c}`} x={14 + c * 104} y={40 + r * 132} width={88} height={114} rx={10} fill={block} />),
        )}
        {[0, 1, 2, 3].map((c) => (
          <line key={c} x1={8 + c * 104} y1={0} x2={8 + c * 104 + 40} y2={860} stroke={street} strokeWidth={10} />
        ))}
        <path d="M0,470 C140,430 280,500 420,450" stroke={hexA(p.accent2, 0.25)} strokeWidth={22} fill="none" />
        {/* route: ghost, then the drawn heat trail */}
        <path d={routeD} fill="none" stroke={hexA(p.textColor, 0.15)} strokeWidth={10} strokeLinecap="round" strokeDasharray="2 16" />
        <path d={routeD} fill="none" stroke={p.accent} strokeWidth={10} strokeLinecap="round" pathLength={1} strokeDasharray={`${draw} 1`} />
        <path d={routeD} fill="none" stroke={p.accent2} strokeWidth={3} strokeLinecap="round" pathLength={1} strokeDasharray={`${Math.min(draw, travel)} 1`} opacity={0.9} />
        <Pin x={86} y={700} c={p.accent2} ring={screen} />
        {/* arrival ring */}
        {arrived && <circle cx={334} cy={160} r={30 + ring * 120} fill="none" stroke={p.pop} strokeWidth={mix(8, 1, ring)} opacity={1 - ring} />}
        {/* celebration sparks: fly out with drag, hang, drift down */}
        {arrived &&
          Array.from({ length: 14 }, (_, i) => {
            const t = (frame - ARRIVE) / FPS;
            const a = (i / 14) * Math.PI * 2 + rand(i) * 0.4;
            const v = 160 + rand(i * 3.1) * 140;
            const d = v * (1 - Math.exp(-t * 4)) / 4 * 3;
            const x = 334 + Math.cos(a) * d;
            const y = 160 + Math.sin(a) * d + t * t * 40;
            const s = 6 + rand(i * 7) * 6;
            const o = clamp(1.6 - t * 0.7);
            return <rect key={i} x={x - s / 2} y={y - s / 2} width={s} height={s * 0.5} rx={1} fill={[p.accent, p.accent2, p.pop][i % 3]} opacity={o} transform={`rotate(${frame * (3 + i) + i * 40} ${x} ${y})`} />;
          })}
        <Pin x={334} y={196} c={p.pop} ring={screen} s={homePop * 1.15} />
        {/* rider: glowing dot with a heading arrow */}
        {frame >= TITLE - 6 && !arrived && (
          <g transform={`translate(${rx} ${ry})`} opacity={prog(frame, TITLE - 6, 10)}>
            <circle r={30 + Math.sin(frame / 6) * 4} fill={hexA(p.accent, 0.25)} />
            <circle r={17} fill={p.accent} stroke={screen} strokeWidth={4} />
            <path d="M-6,-7 L9,0 L-6,7 Z" fill={screen} transform={`rotate(${ang})`} />
          </g>
        )}
      </svg>
      {/* status bar */}
      <div style={{ position: 'absolute', top: 22, left: 30, right: 30, display: 'flex', justifyContent: 'space-between', fontFamily: FONTS.outfit, fontWeight: 800, fontSize: 20, color: p.textColor, opacity: 0.8 }}>
        <span>7:30</span>
        <span style={{ letterSpacing: '0.2em' }}>BRASA</span>
      </div>
      {/* order card */}
      <div
        style={{
          position: 'absolute',
          left: 18,
          right: 18,
          bottom: 18,
          padding: 20,
          borderRadius: 30,
          background: dark ? p.surface : '#FFFFFF',
          boxShadow: `0 -10px 40px rgba(0,0,0,${dark ? 0.45 : 0.12})`,
          translate: `0 ${mix(220, 0, chipIn)}px`,
          opacity: clamp(chipIn * 1.5),
          display: 'flex',
          gap: 16,
          alignItems: 'center',
        }}
      >
        <div style={{ width: 84, height: 84, borderRadius: 22, overflow: 'hidden', flex: 'none', background: `linear-gradient(140deg, ${p.accent2}, ${p.accent})`, display: 'grid', placeItems: 'center' }}>
          {p.dishImage ? (
            <Img src={p.dishImage} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          ) : (
            <svg viewBox="0 0 100 100" width={64} height={64}>
              <path d="M14,48 L86,48 Q82,80 50,84 Q18,80 14,48 Z" fill={p.background} />
              <path d="M36,40 q-6,-8 0,-16 M50,40 q-6,-8 0,-16 M64,40 q-6,-8 0,-16" stroke={p.background} strokeWidth={5} fill="none" strokeLinecap="round" />
            </svg>
          )}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontFamily: FONTS.outfit, fontWeight: 800, fontSize: 20, letterSpacing: '0.12em', textTransform: 'uppercase', color: p.accent, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.restaurant}</div>
          <div style={{ fontFamily: FONTS.fraunces, fontSize: 25, color: p.textColor, marginTop: 4, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.dish}</div>
          <div style={{ position: 'relative', height: 40, marginTop: 8 }}>
            <div style={{ position: 'absolute', inset: 0, fontFamily: FONTS.outfit, fontWeight: 800, fontSize: 26, color: p.textColor, opacity: 1 - delivered, whiteSpace: 'nowrap' }}>
              {p.eta} <span style={{ color: p.accent2 }}>· {mins} min</span>
            </div>
            <div
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                padding: '4px 16px',
                borderRadius: 999,
                background: p.pop,
                color: '#FFF6EE',
                fontFamily: FONTS.outfit,
                fontWeight: 800,
                fontSize: 24,
                whiteSpace: 'nowrap',
                scale: String(delivered),
                transformOrigin: 'left center',
              }}
            >
              {p.delivered}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LiveTrackingAnnouncement(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const dark = isDark(p.background);

  const outro = prog(frame, END - 30, 30, ease.in);
  const push = mix(1, 1.04, prog(frame, 0, END, ease.inOutSoft));
  const flash = keys(frame, [ARRIVE - 2, ARRIVE + 3, ARRIVE + 30], [0, 1, 0], [ease.out, ease.outSoft]);
  const shake = frame >= ARRIVE && frame < ARRIVE + 14 ? Math.sin(frame * 2.3) * (1 - (frame - ARRIVE) / 14) * 6 : 0;

  // Phone: pops up with overshoot, then floats.
  const phoneIn = prog(frame, PHONE_IN, 34, ease.backOut);
  const phoneX = 1180;
  const phoneY = 110;
  const TITLE_SIZE = p.title.length > 18 ? 124 : 150;
  const textLeft = 150;
  const titleTop = 330;

  // 70s stripes sweeping across behind everything.
  const sweep = prog(frame, 0, 50, ease.out);
  const stripes = [p.accent, p.accent2, p.pop];

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, color: p.textColor, overflow: 'hidden' }}>
      <Backdrop
        base={p.background}
        frame={frame}
        grid={{ opacity: dark ? 0.06 : 0.1, size: 44, y: -frame * 0.15, color: dark ? '255,237,224' : '46,18,11' }}
        lift={dark ? 'rgba(255,200,160,0.05)' : 'rgba(255,255,255,0.6)'}
        glows={[
          { x: phoneX + 220, y: 540, size: 1300, color: hexA(p.accent, dark ? 0.4 : 0.22), opacity: 0.6 + 0.25 * Math.sin(frame / 40) },
          { x: 300, y: 1000, size: 1200, color: hexA(p.accent2, dark ? 0.22 : 0.2), opacity: 0.8 },
        ]}
        grain={0}
        vignette={dark ? 0.5 : 0.1}
      />

      <AbsoluteFill style={{ scale: String(push), translate: `${shake}px ${shake * 0.6}px`, opacity: 1 - outro }}>
        {/* stripe swoosh: three bands arc from bottom-left behind the phone */}
        <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
          {stripes.map((c, i) => (
            <path
              key={i}
              d="M-100,1110 C600,1080 1100,800 2050,300"
              transform={`translate(0 ${i * 46})`}
              fill="none"
              stroke={c}
              strokeWidth={40}
              pathLength={1}
              strokeDasharray={`${prog(frame, i * 5, 56, ease.out)} 1`}
              opacity={0.92}
            />
          ))}
        </svg>
        <Dust frame={frame} width={W} height={H} count={40} color={p.accent2} seed={4} speed={0.7} opacity={0.35} maxSize={5} />

        {/* phone */}
        <div
          style={{
            position: 'absolute',
            left: phoneX,
            top: phoneY,
            width: 464,
            height: 904,
            borderRadius: 74,
            background: dark ? '#0E0503' : '#2E2A24',
            boxShadow: `0 60px 120px rgba(0,0,0,0.5), 0 0 0 2px ${hexA(p.textColor, 0.12)} inset, 18px 18px 0 ${p.accent}`,
            opacity: clamp(phoneIn * 2),
            translate: `0 ${mix(200, 0, phoneIn) + Math.sin(frame / 34) * 8}px`,
            rotate: `${mix(10, 4, phoneIn) + Math.sin(frame / 50) * 0.6}deg`,
          }}
        >
          <Phone p={p} frame={frame} />
        </div>

        {/* eyebrow pill */}
        <div
          style={{
            position: 'absolute',
            left: textLeft,
            top: titleTop - 84,
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            padding: '10px 24px',
            borderRadius: 999,
            border: `2px solid ${hexA(p.accent2, 0.6)}`,
            fontFamily: FONTS.outfit,
            fontWeight: 800,
            fontSize: 30,
            letterSpacing: '0.24em',
            textTransform: 'uppercase',
            color: p.accent2,
            opacity: prog(frame, 16, 20),
            translate: `${mix(-30, 0, prog(frame, 16, 26))}px 0`,
          }}
        >
          <span style={{ width: 14, height: 14, borderRadius: 7, background: p.pop, boxShadow: `0 0 16px ${p.pop}`, opacity: 0.6 + 0.4 * Math.sin(frame / 8) }} />
          {p.eyebrow}
        </div>

        {/* title */}
        {(() => {
          const style = {
            position: 'absolute' as const,
            left: textLeft,
            top: titleTop,
            width: 960,
            ...displayFace(p.font),
            fontSize: TITLE_SIZE,
            lineHeight: 1.04,
            letterSpacing: p.font === 'shrikhand' ? '-0.01em' : '-0.035em',
          };
          return (
            <>
              <SweepReveal frame={frame} start={TITLE} dur={30} style={style}>
                <span style={{ color: p.textColor, textShadow: `7px 7px 0 ${p.accent}` }}>{p.title}</span>
              </SweepReveal>
              <Glint frame={frame} start={CTA + 10} dur={44} style={style}>
                {p.title}
              </Glint>
            </>
          );
        })()}

        <WordsIn
          text={p.subtitle}
          frame={frame}
          start={TITLE + 24}
          stagger={4}
          style={{ position: 'absolute', left: textLeft, top: titleTop + TITLE_SIZE * 2.2 + 20, width: 1000, fontFamily: FONTS.fraunces, fontStyle: 'italic', fontSize: 46, lineHeight: 1.25, opacity: 0.9 }}
        />

        {/* CTA */}
        <div
          style={{
            position: 'absolute',
            left: textLeft,
            top: titleTop + TITLE_SIZE * 2.2 + 180,
            padding: '20px 40px',
            borderRadius: 999,
            fontFamily: FONTS.outfit,
            fontWeight: 800,
            fontSize: 36,
            whiteSpace: 'pre',
            color: dark ? p.background : '#FFF8F0',
            background: p.accent,
            boxShadow: `0 20px 50px ${hexA(p.accent, 0.4)}`,
            scale: String(prog(frame, CTA, 24, ease.backOut)),
            opacity: clamp(prog(frame, CTA, 8)),
            transformOrigin: 'left center',
          }}
        >
          {p.cta}
        </div>

        <Streaks frame={frame} start={ARRIVE} dur={40} direction="out" count={90} width={W} height={H} cx={phoneX + 250} cy={phoneY + 190} seed={9} intensity={0.9} color={p.pop} highlight={p.accent2} />
      </AbsoluteFill>

      <AbsoluteFill style={{ background: `radial-gradient(circle at ${phoneX + 250}px ${phoneY + 200}px, ${hexA('#FFF6EE', flash * 0.7)} 0%, ${hexA(p.pop, flash * 0.4)} 20%, transparent 55%)`, mixBlendMode: 'screen', pointerEvents: 'none' }} />
      <FilmOverlay grain={0.05} vignette={dark ? 0.4 : 0.1} frame={frame} />
    </AbsoluteFill>
  );
}
