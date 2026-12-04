import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { z } from 'zod';
import { color, image, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, Dust, FilmOverlay, Glint, SweepReveal, WordsIn, clamp, displayFace, ease, hexA, keys, mix, prog, rand, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Napkin to Patent Promo',
  category: 'promo',
  description:
    'Vertical promo for an offer: a napkin sketch draws itself and gets snapped, snaps into a FIG. 1 patent drawing with callouts popping on the beat, a PATENT PENDING stamp slams down, then the price card and code land.',
  tags: ['promo', 'offer', 'story', 'patent', 'vertical'],
};

const FPS = 60;
const T = tempo(FPS, 120); // beat = 30 frames, bar = 120
export const video: VideoConfig = { width: 1080, height: 1920, fps: FPS, durationInFrames: T.bars(4) };

export const schema = z.object({
  step1: text('Bar 1 word').default('Snap it.'),
  step2: text('Bar 2 word').default('We draft it.'),
  step3: text('Bar 3 word').default('You own it.'),
  caption1: text('Bar 1 caption').default('Photograph any sketch: napkin, notebook, whiteboard.'),
  caption2: text('Bar 2 caption').default('Patent drawings + claims, checked by a registered agent.'),
  caption3: text('Bar 3 caption').default('Provisional filed with the USPTO in 72 hours.'),
  stamp: text('Stamp text').default('PATENT PENDING'),
  price: text('Price').default('$499'),
  offer: text('Offer line').default('Your first provisional filing'),
  code: text('Promo code').default('CODE NAPKIN'),
  cta: text('Call to action').default('napkin.app/file'),
  sketchImage: image('Your sketch photo (optional)').default(''),
  background: color().default('#FDF3F8'),
  surface: color('Sheet').default('#F7DDEB'),
  ink: color('Ink').default('#3A1F4A'),
  accent: color().default('#FF7EB6'),
  accent2: color('Drawing').default('#8A7BFF'),
  pop: color('Pop').default('#4FD1C5'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  lilac: { background: '#E9E3F5', surface: '#D6CCEC', ink: '#231942', accent: '#5E4AE3', accent2: '#F49CBB', pop: '#2EC4B6' },
  sorbet: { background: '#FFEDE1', surface: '#FFD3C2', ink: '#3D0E2A', accent: '#FF4F6D', accent2: '#7B2CBF', pop: '#FFB627', price: '$0', offer: 'Free prior-art search', code: 'THIS WEEK ONLY' },
  brutal: { background: '#FFFDF2', surface: '#FFE45C', ink: '#141414', accent: '#FF5C8A', accent2: '#5C8AFF', pop: '#00D1A0' },
};

type P = z.infer<typeof schema>;

const W = 1080;
const H = 1920;
const SNAP = T.beats(3); // camera flash
const DRAFT = T.bars(1); // sheet slams in
const STAMP = T.bars(2); // stamp slams
const OFFER = T.bars(3); // price card

const circlePts = (cx: number, cy: number, r: number, from: number, to: number, n = 24): [number, number][] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = ((from + ((to - from) * i) / n) * Math.PI) / 180;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  });
const wobbly = (points: [number, number][], seed: number, amt = 3) =>
  points.map(([x, y], i) => `${i ? 'L' : 'M'}${(x + (rand(seed + i * 1.7) - 0.5) * amt).toFixed(1)} ${(y + (rand(seed + i * 3.1) - 0.5) * amt).toFixed(1)}`).join(' ');

/** Napkin sketch → patent sheet → stamp, in a 600 × 600 stage. */
function Stage({ p, frame }: { p: P; frame: number }) {
  const ink = p.ink;
  const d = p.accent2;
  // Napkin: centred and large at first, then tucked behind the sheet after the snap.
  const tuck = prog(frame, SNAP + 8, 40, ease.inOutSoft);
  const napIn = prog(frame, 0, 30, ease.out);
  const sketch = [
    { d: wobbly(circlePts(150, 290, 62, 130, 410, 26), 3, 5), at: 8 },
    { d: wobbly([[118, 340], [122, 380], [180, 380], [184, 340]], 9, 4), at: 34 },
    { d: wobbly([[124, 396], [178, 396]], 11, 3), at: 46 },
    { d: wobbly([[132, 412], [170, 412]], 13, 3), at: 52 },
    { d: wobbly([[136, 340], [136, 300], [146, 284], [154, 300], [164, 284], [168, 300], [168, 340]], 17, 4), at: 58 },
    { d: wobbly([[78, 210], [96, 226]], 21, 2), at: 72 },
    { d: wobbly([[222, 210], [206, 226]], 23, 2), at: 76 },
  ];
  // Viewfinder brackets close in before the snap.
  const vf = prog(frame, SNAP - 34, 30, ease.out);
  const vfOut = prog(frame, SNAP + 4, 12, ease.in);
  // Sheet
  const sIn = prog(frame, DRAFT - 6, 22, ease.out);
  const draw = (at: number, dur = 24) => 1 - prog(frame, DRAFT + at, dur, ease.inOutSoft);
  const cx = 350, cy = 250;
  const callouts: { n: string; from: [number, number]; to: [number, number] }[] = [
    { n: '10', from: [cx + 62, cy - 52], to: [cx + 140, cy - 110] },
    { n: '12', from: [cx + 8, cy + 6], to: [cx + 150, cy + 20] },
    { n: '14', from: [cx + 36, cy + 110], to: [cx + 150, cy + 92] },
    { n: '16', from: [cx - 30, cy + 150], to: [cx - 120, cy + 190] },
  ];
  // Stamp: drops from above and hits on the bar-3 downbeat.
  const drop = prog(frame, STAMP - 10, 10, ease.in);
  const ring = prog(frame, STAMP, 40, ease.out);
  const stampR = 76;
  const sheetRot = mix(14, 4, sIn);
  return (
    <svg viewBox="0 0 600 600" width={960} height={960} style={{ overflow: 'visible', display: 'block' }}>
      <defs>
        <clipPath id="ntp-globe">
          <circle cx={cx} cy={cy - 20} r={84} />
        </clipPath>
        <clipPath id="ntp-napkin">
          <rect x={56} y={146} width={298} height={348} rx={6} />
        </clipPath>
        <path id="ntp-ring" d={`M ${470 - stampR + 16} 470 a ${stampR - 16} ${stampR - 16} 0 1 1 ${2 * (stampR - 16)} 0 a ${stampR - 16} ${stampR - 16} 0 1 1 ${-2 * (stampR - 16)} 0`} />
      </defs>

      {/* napkin */}
      <g
        opacity={napIn}
        transform={`translate(${mix(95, 0, tuck)} ${mix(-20, 0, tuck) + (1 - napIn) * 40}) rotate(${mix(-3, -9, tuck)} 205 320) translate(205 320) scale(${mix(1.3, 1, tuck)}) translate(-205 -320)`}
      >
        <rect x={40} y={130} width={330} height={380} rx={10} fill="#FFFFFF" fillOpacity={0.95} stroke={hexA(ink, 0.2)} strokeWidth={2} />
        <rect x={56} y={146} width={298} height={348} rx={6} fill="none" stroke={hexA(p.accent, 0.55)} strokeWidth={2} strokeDasharray="2 7" />
        {p.sketchImage ? (
          <image href={p.sketchImage} x={56} y={146} width={298} height={348} preserveAspectRatio="xMidYMid slice" clipPath="url(#ntp-napkin)" opacity={prog(frame, 8, 40)} />
        ) : (
          <g fill="none" stroke={hexA(ink, 0.65)} strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round">
            {sketch.map((s, i) => (
              <path key={i} d={s.d} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - prog(frame, s.at, 22, ease.inOutSoft)} />
            ))}
          </g>
        )}
        {!p.sketchImage && (
          <text x={74} y={472} fontFamily={FONTS.caveat} fontSize={28} fill={hexA(ink, 0.65)} opacity={prog(frame, 80, 16)}>
            lamp idea?? 2am
          </text>
        )}
        {/* viewfinder brackets */}
        {vf > 0 && vfOut < 1 && (
          <g fill="none" stroke={p.accent} strokeWidth={5} strokeLinecap="round" opacity={vf * (1 - vfOut)}>
            {[
              [40, 130, 1, 1],
              [370, 130, -1, 1],
              [40, 510, 1, -1],
              [370, 510, -1, -1],
            ].map(([x, y, sx, sy], i) => {
              const o = mix(36, -8, vf);
              const X = x - sx * o;
              const Y = y - sy * o;
              return <path key={i} d={`M ${X} ${Y + sy * 40} L ${X} ${Y} L ${X + sx * 40} ${Y}`} />;
            })}
          </g>
        )}
      </g>

      {/* patent sheet */}
      {frame >= DRAFT - 6 && (
        <g opacity={clamp(sIn * 1.6)} transform={`translate(0 ${(1 - sIn) * 120}) rotate(${sheetRot} 360 300) translate(360 300) scale(${mix(1.15, 1, sIn)}) translate(-360 -300)`}>
          <rect x={172} y={52} width={400} height={500} rx={8} fill={ink} transform="translate(12 14)" />
          <rect x={172} y={52} width={400} height={500} rx={8} fill={p.surface} stroke={ink} strokeWidth={3} />
          <rect x={192} y={72} width={360} height={460} fill="none" stroke={hexA(ink, 0.35)} strokeWidth={1.5} />
          <text x={206} y={96} fontFamily={FONTS.mono} fontSize={12} letterSpacing={1.5} fill={ink}>
            U.S. PROVISIONAL · NPK-0412
          </text>
          <g fill="none" stroke={d} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round">
            <path pathLength={1} strokeDasharray="1 1" strokeDashoffset={draw(4, 30)} d={`M ${cx - 40} ${cy + 52} A 84 84 0 1 1 ${cx + 40} ${cy + 52}`} />
            <path pathLength={1} strokeDasharray="1 1" strokeDashoffset={draw(14)} d={`M ${cx - 40} ${cy + 52} L ${cx - 34} ${cy + 96} L ${cx + 34} ${cy + 96} L ${cx + 40} ${cy + 52}`} />
            {[0, 1, 2].map((i) => (
              <path key={i} pathLength={1} strokeDasharray="1 1" strokeDashoffset={draw(20 + i * 4, 12)} d={`M ${cx - 36 + i * 2} ${cy + 108 + i * 14} L ${cx + 36 - i * 2} ${cy + 102 + i * 14}`} />
            ))}
            <path pathLength={1} strokeDasharray="1 1" strokeDashoffset={draw(30, 12)} d={`M ${cx - 20} ${cy + 148} Q ${cx} ${cy + 168} ${cx + 20} ${cy + 148}`} />
            <path pathLength={1} strokeDasharray="1 1" strokeDashoffset={draw(18, 26)} strokeWidth={3} d={`M ${cx - 16} ${cy + 96} L ${cx - 16} ${cy + 20} L ${cx - 8} ${cy} L ${cx} ${cy + 20} L ${cx + 8} ${cy} L ${cx + 16} ${cy + 20} L ${cx + 16} ${cy + 96}`} />
          </g>
          <g clipPath="url(#ntp-globe)" stroke={hexA(d, 0.55)} strokeWidth={1.6} opacity={prog(frame, DRAFT + 30, 20)}>
            {Array.from({ length: 12 }, (_, i) => (
              <line key={i} x1={cx + 30 + i * 9} y1={cy - 120} x2={cx - 30 + i * 9} y2={cy + 80} />
            ))}
          </g>
          {callouts.map((c, i) => {
            const at = DRAFT + T.beats(1) + i * 15; // half-beat pops
            const k = prog(frame, at, 16, ease.backOut);
            const line = prog(frame, at - 6, 12, ease.out);
            return (
              <g key={c.n}>
                <path
                  d={`M ${c.from[0]} ${c.from[1]} Q ${(c.from[0] + c.to[0]) / 2} ${c.from[1] - 14} ${c.to[0]} ${c.to[1]}`}
                  fill="none"
                  stroke={ink}
                  strokeWidth={1.8}
                  pathLength={1}
                  strokeDasharray="1 1"
                  strokeDashoffset={1 - line}
                />
                <g transform={`translate(${c.to[0]} ${c.to[1]}) scale(${k})`}>
                  <circle r={16} fill={p.background} stroke={ink} strokeWidth={1.8} />
                  <text y={5} textAnchor="middle" fontFamily={FONTS.mono} fontSize={15} fontWeight={700} fill={ink}>
                    {c.n}
                  </text>
                </g>
              </g>
            );
          })}
          <text x={206} y={516} fontFamily={FONTS.anton} fontSize={40} fill={ink} opacity={prog(frame, DRAFT + 20, 16)}>
            FIG. 1
          </text>
          <line x1={206} y1={524} x2={mix(206, 290, prog(frame, DRAFT + 28, 18))} y2={524} stroke={p.accent} strokeWidth={4} />
        </g>
      )}

      {/* stamp */}
      {frame >= STAMP - 10 && (
        <>
          <circle cx={470} cy={470} r={stampR + ring * 160} fill="none" stroke={p.accent} strokeWidth={mix(8, 1, ring)} opacity={frame >= STAMP ? (1 - ring) * 0.8 : 0} />
          <circle cx={470} cy={470} r={stampR + 10 + prog(frame, STAMP + 5, 40) * 110} fill="none" stroke={ink} strokeWidth={2} opacity={frame >= STAMP + 5 ? (1 - prog(frame, STAMP + 5, 40)) * 0.5 : 0} />
          <g transform={`translate(470 470) rotate(${mix(-30, -14, drop)}) scale(${mix(2.4, 1, drop)}) translate(-470 -470)`} opacity={drop} style={{ mixBlendMode: 'multiply' }}>
            <circle cx={470} cy={470} r={stampR} fill={hexA(p.accent, 0.14)} stroke={p.accent} strokeWidth={6} />
            <circle cx={470} cy={470} r={stampR - 30} fill="none" stroke={p.accent} strokeWidth={2.5} />
            <text fontFamily={FONTS.mono} fontSize={14} fontWeight={700} letterSpacing={3.2} fill={p.accent}>
              <textPath href="#ntp-ring">{`${p.stamp} · NAPKIN · ${p.stamp} ·`.slice(0, 40)}</textPath>
            </text>
            <text x={470} y={484} textAnchor="middle" fontFamily={FONTS.anton} fontSize={38} fill={p.accent}>
              ✓
            </text>
          </g>
        </>
      )}
    </svg>
  );
}

/** The big poster word for each bar: sweeps in on the downbeat, falls away before the next. */
function BarWord({ word, caption, idx, start, end, frame, p }: { word: string; caption: string; idx: number; start: number; end: number; frame: number; p: P }) {
  if (frame < start - 2 || frame > end + 2) return null;
  const out = prog(frame, end - 14, 14, ease.in);
  const size = Math.min(230, 900 / (Math.max(word.length, 4) * 0.44));
  const style = {
    position: 'absolute' as const,
    left: 80,
    width: W - 160,
    top: 250,
    ...displayFace('anton'),
    fontSize: size,
    lineHeight: 0.9,
    textTransform: 'uppercase' as const,
    whiteSpace: 'nowrap' as const,
  };
  return (
    <div style={{ opacity: 1 - out, translate: `0 ${-out * 60}px`, filter: out > 0 ? `blur(${out * 10}px)` : undefined }}>
      <div style={{ position: 'absolute', left: 80, top: 190, fontFamily: FONTS.mono, fontSize: 34, fontWeight: 700, letterSpacing: '0.3em', color: p.ink, opacity: prog(frame, start + 2, 16) }}>
        STEP 0{idx + 1} <span style={{ color: p.accent }}>/ 03</span>
      </div>
      <SweepReveal frame={frame} start={start} dur={26} style={style}>
        <span style={{ color: idx === 2 ? p.accent : p.ink, WebkitTextStroke: idx === 2 ? `3px ${p.ink}` : undefined, textShadow: idx === 2 ? `8px 10px 0 ${p.ink}` : undefined }}>{word}</span>
      </SweepReveal>
      <WordsIn
        text={caption}
        frame={frame}
        start={start + 14}
        stagger={3}
        style={{ position: 'absolute', left: 80, width: W - 160, top: 250 + size * 0.92 + 26, fontSize: 46, lineHeight: 1.2, fontWeight: 500, color: p.ink }}
      />
    </div>
  );
}

export default function NapkinToPatentPromo(p: P) {
  const frame = useCurrentFrame();
  const end = video.durationInFrames;
  const flash = keys(frame, [SNAP - 1, SNAP + 2, SNAP + 22], [0, 1, 0], [ease.out, ease.outSoft]);
  const stampFlash = keys(frame, [STAMP - 1, STAMP + 2, STAMP + 20], [0, 0.7, 0], [ease.out, ease.outSoft]);
  const shakeK = Math.max(1 - prog(frame, STAMP, 18, ease.out), 0) * (frame >= STAMP ? 1 : 0);
  const shake = shakeK * 14;
  const sx = Math.sin(frame * 2.1) * shake;
  const sy = Math.cos(frame * 2.7) * shake;
  const push = mix(1, 1.05, prog(frame, 0, end, ease.inOutSoft));
  // Bar 4: the stage lifts and shrinks to make room for the offer card.
  const lift = prog(frame, OFFER - 6, 30, ease.inOutSoft);
  const card = prog(frame, OFFER, 22, ease.backOut);
  const ctaK = prog(frame, OFFER + T.beats(1), 20, ease.backOut);
  const outro = prog(frame, end - 24, 24, ease.inOut);

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, color: p.ink, fontFamily: FONTS.familjen }}>
      <Backdrop
        base={p.background}
        frame={frame}
        grid={{ opacity: 0.18, size: 44, y: -frame * 0.15, color: '58,31,74', fade: 0.95 }}
        lift="rgba(255,255,255,0.75)"
        glows={[
          { x: W * 0.7, y: H * 0.5, size: 1300, color: hexA(p.accent, 0.4), opacity: 0.7 + 0.2 * Math.sin(frame / 40) },
          { x: W * 0.15, y: H * 0.85, size: 1200, color: hexA(p.accent2, 0.35), opacity: 0.7 },
        ]}
        grain={0}
        vignette={0.1}
      />
      {/* drifting reference numerals: the kit motif as ambient life */}
      {Array.from({ length: 9 }, (_, i) => {
        const y = (((rand(i * 3.3) * H - frame * (0.4 + rand(i) * 0.5)) % H) + H) % H;
        return (
          <div key={i} style={{ position: 'absolute', left: 40 + rand(i * 7.1) * (W - 120), top: y, width: 54, height: 54, borderRadius: '50%', border: `2px solid ${hexA(p.ink, 0.18)}`, display: 'grid', placeItems: 'center', fontFamily: FONTS.mono, fontSize: 20, color: hexA(p.ink, 0.25) }}>
            {10 + i * 2}
          </div>
        );
      })}
      <Dust frame={frame} width={W} height={H} count={30} color={p.accent2} seed={4} opacity={0.35} maxSize={5} />

      <AbsoluteFill style={{ scale: String(push), translate: `${sx}px ${sy}px`, opacity: 1 - outro }}>
        <BarWord word={p.step1} caption={p.caption1} idx={0} start={6} end={DRAFT} frame={frame} p={p} />
        <BarWord word={p.step2} caption={p.caption2} idx={1} start={DRAFT} end={STAMP} frame={frame} p={p} />
        <BarWord word={p.step3} caption={p.caption3} idx={2} start={STAMP} end={end + 10} frame={frame} p={p} />

        <div style={{ position: 'absolute', left: 60, top: mix(640, 560, lift), scale: String(mix(1, 0.86, lift)), transformOrigin: '50% 0%' }}>
          <Stage p={p} frame={frame} />
        </div>

        {/* step progress (bars 1–3), replaced by the offer card in bar 4 */}
        <div style={{ position: 'absolute', left: 80, right: 80, top: 1680, display: 'flex', gap: 18, opacity: 1 - lift }}>
          {[0, 1, 2].map((i) => {
            const fill = prog(frame, i * T.bar, T.bar, ease.linear);
            return (
              <div key={i} style={{ flex: 1, height: 14, borderRadius: 7, background: hexA(p.ink, 0.12), overflow: 'hidden', border: `2px solid ${p.ink}` }}>
                <div style={{ width: `${fill * 100}%`, height: '100%', background: i === 2 ? p.accent : p.accent2 }} />
              </div>
            );
          })}
        </div>

        {/* offer card */}
        {frame >= OFFER - 2 && (
          <div
            style={{
              position: 'absolute',
              left: 80,
              right: 80,
              top: 1420,
              height: 230,
              borderRadius: 28,
              background: p.surface,
              border: `4px solid ${p.ink}`,
              boxShadow: `14px 16px 0 ${p.ink}`,
              display: 'flex',
              alignItems: 'center',
              padding: '0 44px',
              gap: 36,
              scale: String(mix(0.6, 1, card)),
              opacity: clamp(card * 2),
              translate: `0 ${(1 - card) * 120}px`,
            }}
          >
            <div style={{ position: 'relative' }}>
              <div style={{ ...displayFace('anton'), fontSize: 180, lineHeight: 1, color: p.accent, WebkitTextStroke: `3px ${p.ink}`, textShadow: `7px 8px 0 ${p.ink}` }}>{p.price}</div>
              <Glint frame={frame} start={OFFER + T.beats(2)} dur={40} style={{ position: 'absolute', inset: 0, ...displayFace('anton'), fontSize: 180, lineHeight: 1 }}>
                {p.price}
              </Glint>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18, minWidth: 0 }}>
              <div style={{ fontSize: 46, fontWeight: 700, lineHeight: 1.1, color: p.ink }}>{p.offer}</div>
              <div style={{ alignSelf: 'flex-start', fontFamily: FONTS.mono, fontWeight: 700, fontSize: 30, letterSpacing: '0.16em', padding: '10px 18px', borderRadius: 10, border: `3px dashed ${p.ink}`, background: p.background, color: p.ink }}>
                {p.code}
              </div>
            </div>
          </div>
        )}
        {frame >= OFFER + T.beats(1) - 2 && (
          <div style={{ position: 'absolute', left: 0, right: 0, top: 1706, display: 'flex', justifyContent: 'center' }}>
            <div
              style={{
                fontWeight: 700,
                fontSize: 48,
                padding: '22px 46px',
                borderRadius: 999,
                background: p.ink,
                color: p.background,
                scale: String(ctaK),
                boxShadow: `0 0 0 4px ${p.background}, 0 0 0 7px ${p.ink}`,
              }}
            >
              {p.cta} <span style={{ color: p.pop }}>→</span>
            </div>
          </div>
        )}
      </AbsoluteFill>

      {/* camera flash on the snap; a softer pink bloom on the stamp */}
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 50%, ${hexA('#FFFFFF', flash)} 0%, ${hexA('#FFFFFF', flash * 0.85)} 45%, ${hexA(p.accent, flash * 0.3)} 100%)`, pointerEvents: 'none' }} />
      <AbsoluteFill style={{ background: `radial-gradient(circle at 72% 62%, ${hexA(p.accent, stampFlash)} 0%, transparent 45%)`, mixBlendMode: 'multiply', pointerEvents: 'none' }} />
      <FilmOverlay grain={0.05} vignette={0.12} frame={frame} />
    </AbsoluteFill>
  );
}
