import { AbsoluteFill, Img, useCurrentFrame } from 'remotion';
import { z } from 'zod';
import { color, font, image, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { FilmOverlay, WordsIn, clamp, displayFace, ease, mix, prog, rand, shade, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Feature Announcement',
  category: 'announcement',
  description: 'Announces a sharing feature: a twin ice pop carrying one long list strains, snaps on the downbeat and splits the screen, then each half goes to a person who ticks off their share.',
  tags: ['announcement', 'new feature', 'sharing', 'product update', 'changelog', 'productivity'],
};

// 60 fps on a 120 BPM grid: a beat is 30 frames, a bar is 120.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1920, height: 1080, fps: FPS, durationInFrames: T.bars(5) };

export const schema = z.object({
  eyebrow: text('Eyebrow').default('new in Stecco 2'),
  problem: text('The problem').default('Some lists are too long for one person.'),
  feature: text('Feature name').default('Snap a List'),
  promise: text('What it does').default('Half for you, half for them. Ticked off together.'),
  when: text('When').default('Out Monday 4 January'),
  cta: text('Call to action').default('Try it with Plus, $4 a month'),
  nameA: text('Person 1').default('Marta'),
  nameB: text('Person 2').default('Jonas'),
  a1: text('Person 1, task 1').default('Book the van'),
  a2: text('Person 1, task 2').default('Pack the books'),
  a3: text('Person 1, task 3').default('Call the bank'),
  b1: text('Person 2, task 1').default('Buy 30 boxes'),
  b2: text('Person 2, task 2').default('Cancel wifi'),
  b3: text('Person 2, task 3').default('Return keys'),
  font: font('Headline font').default('youngserif'),
  opening: color('Opening background').default('#FFB627'),
  sideA: color('Side 1').default('#FF4F6D'),
  sideB: color('Side 2').default('#5B1E9A'),
  popA: color('Half 1').default('#FFC2AE'),
  popB: color('Half 2').default('#FF8A6B'),
  background: color('Centre').default('#FFEDE1'),
  ink: color('Text').default('#3D0E2A'),
  tick: color('Ticks').default('#7B2CBF'),
  stick: color('Stick').default('#EFC08A'),
  photoA: image('Person 1 photo (optional)').default(''),
  photoB: image('Person 2 photo (optional)').default(''),
  screenshot: image('Screenshot (optional)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'shared-shopping': {
    eyebrow: 'new this week', problem: 'You both bought milk. Again.', feature: 'Shared Shopping', promise: 'One list, two trolleys. It updates as you walk.', when: 'Rolling out now', cta: 'Free for every household',
    nameA: 'Lena', nameB: 'Theo', a1: 'Oat milk', a2: 'Lemons, 4', a3: 'Rye bread', b1: 'Dish soap', b2: 'Cat food', b3: 'Foil',
    opening: '#F2A541', sideA: '#E85D3F', sideB: '#2F5B3C', popA: '#FBE3B0', popB: '#C9DB8C', background: '#EEF1E6', ink: '#1E2A1A', tick: '#E85D3F',
  },
  'pair-programming': {
    eyebrow: 'changelog 3.4', problem: 'Six reviews. One tired reviewer.', feature: 'Split Review', promise: 'Break a pull request in two and hand half over.', when: 'Live for all teams', cta: 'Update to 3.4', font: 'bricolage',
    nameA: 'Priya', nameB: 'Omar', a1: 'API routes', a2: 'Migrations', a3: 'Rate limits', b1: 'Login form', b2: 'Empty states', b3: 'Copy pass',
    opening: '#A7C4D4', sideA: '#E4572E', sideB: '#17344A', popA: '#F6D9C6', popB: '#BFD9E4', background: '#E9EEF1', ink: '#17242E', tick: '#E4572E',
  },
  'berry-dark': { opening: '#E3173E', sideA: '#F7B32B', sideB: '#7A0F26', popA: '#FFE8D2', popB: '#F5B8A0', background: '#2A0A10', ink: '#FFE8E0', tick: '#C8102E' },
};

type P = z.infer<typeof schema>;
type V2 = [number, number];

const W = video.width;
const H = video.height;
const CX = W / 2;
const SNAP = T.bars(2);
const DEAL = T.bars(3);
const CLOSE = T.bars(4);
const END = video.durationInFrames;

// One half of the twin pop, in px. The seam is x = 0.
const PW = 410;
const PH = 760;
const JAG: V2[] = [[0, 0.2], [26, 0.31], [-24, 0.43], [22, 0.56], [-26, 0.69], [20, 0.82], [-8, 0.93], [0, 1]];

/** Right-hand half (side 1) or left-hand half (side -1). `gap` insets the broken edge. */
function halfPath(side: 1 | -1, gap = 0) {
  const R = PW * 0.53;
  const cx = PW * 0.47;
  const pts: V2[] = [];
  const a0 = Math.PI + Math.acos(cx / R);
  for (let i = 0; i <= 60; i++) {
    const a = mix(a0, Math.PI * 2, i / 60);
    pts.push([cx + Math.cos(a) * R, R + Math.sin(a) * R]);
  }
  const r = 54;
  for (let i = 0; i <= 10; i++) {
    const a = (i / 10) * (Math.PI / 2);
    pts.push([PW - r + Math.cos(a) * r, PH - r + Math.sin(a) * r]);
  }
  // Both halves use the same teeth, so they really would fit back together.
  const seam = [...JAG].reverse().map(([x, y]): V2 => [x * side + gap, y * PH]);
  return `M${[...pts, ...seam].map(([x, y]) => `${(x * side).toFixed(1)} ${y.toFixed(1)}`).join('L')}Z`;
}
const HALF = { 1: halfPath(1), [-1]: halfPath(-1) } as Record<1 | -1, string>;

/** Jagged edge down the whole frame, for the split screen. */
const EDGE: V2[] = Array.from({ length: 13 }, (_, i) => [i % 2 ? 34 : -34, (i / 12) * H]);
const sidePath = (x: number, side: 1 | -1) =>
  `M${side < 0 ? -200 : W + 200} -10 L${EDGE.map(([dx, y]) => `${(x + dx).toFixed(1)} ${mix(-10, H + 10, y / H).toFixed(1)}`).join('L')} L${side < 0 ? -200 : W + 200} ${H + 10} Z`;

function Half({ side, color, tasks, done, shown, p }: { side: 1 | -1; color: string; tasks: string[]; done: number[]; shown: number[]; p: P }) {
  const dark = shade(color, -0.2);
  const ink = p.background === '#2A0A10' ? '#3F1019' : p.ink;
  const cx = side * PW * 0.5;
  const left = side > 0 ? PW * 0.13 : -PW * 0.87;
  const id = `fa-h${side > 0 ? 'r' : 'l'}`;
  return (
    <g>
      <clipPath id={id}>
        <path d={HALF[side]} />
      </clipPath>
      <rect x={cx - 42} y={PH - 60} width={84} height={520} rx={42} fill={p.stick} />
      <rect x={cx + 10} y={PH + 14} width={22} height={300} rx={11} fill={shade(p.stick, -0.14)} />
      <path d={HALF[side]} fill={color} />
      <g clipPath={`url(#${id})`}>
        {/* The broken face: paler ice along the seam */}
        <path d={`M${JAG.map(([x, y]) => `${x} ${y * PH}`).join('L')}`} stroke={shade(color, 0.6)} strokeWidth={34} fill="none" strokeLinejoin="round" />
        {side > 0 ? (
          <path d={`M${PW} 0 V${PH} H${PW * 0.1} Q${PW * 0.88} ${PH * 0.98} ${PW * 0.89} ${PH * 0.84} V${PW * 0.5} Q${PW * 0.88} ${PW * 0.2} ${PW * 0.66} 0 Z`} fill={dark} opacity={0.5} />
        ) : (
          <path d={`M${-PW * 0.9} ${PW * 0.74} V${PW * 0.52} A${PW * 0.4} ${PW * 0.4} 0 0 1 ${-PW * 0.68} ${PW * 0.16}`} stroke={shade(color, 0.5)} strokeWidth={22} strokeLinecap="round" fill="none" />
        )}
      </g>
      {tasks.map((t, i) => {
        const y = 300 + i * 136;
        const on = shown[i];
        const d = done[i];
        const size = Math.min(46, 528 / Math.max(8, t.length));
        return (
          <g key={i} transform={`translate(${left + 26} ${y}) scale(${mix(0.7, 1, on) * (1 + 0.06 * Math.sin(clamp(d) * Math.PI))})`} opacity={clamp(on * 1.5)}>
            <circle r={25} fill={d > 0.02 ? p.tick : 'none'} stroke={d > 0.02 ? p.tick : ink} strokeWidth={8} />
            <path d="M-13 0 L-3 11 L15 -12" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - clamp(d)} stroke={shade(color, 0.7)} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={d > 0.02 ? 1 : 0} />
            <text x={46} y={size * 0.34} fontFamily={FONTS.familjen} fontWeight={700} fontSize={size} letterSpacing="-0.015em" fill={ink}>
              {t}
            </text>
          </g>
        );
      })}
    </g>
  );
}

function Person({ name, photo, x, on, color, fg, frame }: { name: string; photo: string; x: number; on: number; color: string; fg: string; frame: number }) {
  return (
    <div style={{ position: 'absolute', left: x - 230, width: 460, top: 54, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22, opacity: clamp(on * 2), translate: `0 ${mix(-90, 0, on) + Math.sin(frame / 32 + x) * 3}px` }}>
      <div style={{ width: 92, height: 92, borderRadius: 46, overflow: 'hidden', background: color, display: 'grid', placeItems: 'center', flex: 'none' }}>
        {photo ? <Img src={photo} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span style={{ fontFamily: FONTS.youngserif, fontSize: 52, lineHeight: 1, color: '#3D0E2A' }}>{name.slice(0, 1)}</span>}
      </div>
      <span style={{ fontFamily: FONTS.caveat, fontWeight: 700, fontSize: Math.min(84, 640 / Math.max(5, name.length)), lineHeight: 1, color: fg, whiteSpace: 'nowrap' }}>{name}</span>
    </div>
  );
}

const lum = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return (((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114) / 255;
};

export default function FeatureAnnouncement(p: P) {
  const frame = useCurrentFrame();
  const split = frame >= SNAP;

  // Bar 1: the twin pop rises on the right. Bar 2: it takes the centre and strains, beat by beat.
  const enter = prog(frame, 4, 40, ease.outSoft);
  const centre = prog(frame, T.bars(1) - 6, 36, ease.inOutSoft);
  const strainStep = clamp(Math.floor((frame - T.bars(1)) / T.beat), 0, 3);
  const strain = frame >= T.bars(1) && !split ? (strainStep + clamp(((frame - T.bars(1)) % T.beat) / 8)) / 4 : 0;
  const jolt = !split && frame >= T.bars(1) ? Math.exp(-((frame - T.bars(1)) % T.beat) / 6) : 0;
  const shiver = strain * 7;
  const sx = (rand(Math.floor(frame / 2) * 1.7) - 0.5) * shiver;
  const x0 = mix(1360, CX, centre) + sx;
  const y0 = mix(H + 100, mix(176, 160, centre), enter) + (rand(Math.floor(frame / 2) * 3.1) - 0.5) * shiver + Math.sin(frame / 26) * 6 * (1 - centre);
  const s0 = mix(0.98, 1.06, centre) + jolt * 0.018;

  // The snap: halves fly to their owners and the frame tears open.
  const fly = prog(frame, SNAP, 40, ease.out);
  const shut = prog(frame, END - 26, 24, ease.in);
  const tear = prog(frame, SNAP, 34, ease.out);
  const edgeX = mix(mix(0, 460, tear), 0, 0);
  const leftEdge = mix(CX - edgeX, CX + 60, shut);
  const rightEdge = mix(CX + edgeX, CX - 60, shut);
  const shake = split ? Math.exp(-(frame - SNAP) / 9) : 0;
  const camX = (rand(frame * 1.3) - 0.5) * 34 * shake;
  const camY = (rand(frame * 2.9) - 0.5) * 24 * shake;
  const flash = split ? 1 - prog(frame, SNAP, 14, ease.outSoft) : 0;
  const push = mix(1, 1.035, prog(frame, SNAP, END - SNAP, ease.linear));

  const showAt = (i: number) => prog(frame, T.beats(1) + i * 12, 18, ease.backOut);
  // Bars 4 and 5: ticks alternate between the two people, one a beat.
  const doneAt = (i: number) => prog(frame, DEAL + T.beats(i), 12, ease.outSoft);
  const partner = (side: 1 | -1) => {
    const spin = side * (1 - prog(frame, SNAP, 70, ease.out));
    const bob = Math.sin(frame / 30 + side) * 7;
    const tickHop = [0, 1, 2].reduce((n, i) => n + Math.exp(-Math.max(0, frame - DEAL - T.beats(i * 2 + (side > 0 ? 1 : 0))) / 8) * (frame >= DEAL + T.beats(i * 2 + (side > 0 ? 1 : 0)) ? 1 : 0), 0);
    return {
      x: split ? mix(CX, side < 0 ? 252 + PW * 0.5 - 14 : W - 252 - PW * 0.5 + 14, fly) + (side < 0 ? -shut * 700 : shut * 700) : x0,
      y: split ? mix(160, 222, fly) + bob - tickHop * 14 : y0,
      r: split ? side * 3.5 + spin * 16 : side * strain * 1.6,
      s: split ? mix(1.06, 0.96, fly) : s0,
    };
  };
  const A = partner(-1);
  const B = partner(1);
  const FEATURE = p.feature.length > 13 ? 150 : Math.min(232, 2560 / Math.max(8, p.feature.length));
  const hasShot = !!p.screenshot;
  const swap = prog(frame, CLOSE, 26, ease.inOut);
  const featureTop = hasShot ? 70 : FEATURE > 160 ? 158 : 250;
  const problemOut = prog(frame, T.bars(1) - 12, 20, ease.in);
  const openFg = lum(p.opening) > 0.4 ? p.ink === '#FFE8E0' ? '#2A0A10' : p.ink : '#FFF3E8';

  return (
    <AbsoluteFill style={{ background: split ? p.background : p.opening, overflow: 'hidden', fontFamily: FONTS.familjen, color: p.ink }}>
      <AbsoluteFill style={{ translate: `${camX}px ${camY}px` }}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
          <defs>
            <filter id="fa-soft" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="26" />
            </filter>
          </defs>
          {!split && (
            <g>
              {/* A huge paler sun, and board stripes sliding past */}
              <circle cx={x0} cy={620} r={mix(470, 640, centre) + jolt * 26} fill={shade(p.opening, 0.28)} />
              {strain > 0 &&
                Array.from({ length: 16 }, (_, i) => {
                  const a = (i / 16) * Math.PI * 2 + 0.2;
                  const r0 = 660 + jolt * 60;
                  const len = 60 + strain * 200;
                  return <line key={i} x1={CX + Math.cos(a) * r0} y1={560 + Math.sin(a) * r0} x2={CX + Math.cos(a) * (r0 + len)} y2={560 + Math.sin(a) * (r0 + len)} stroke={openFg} strokeWidth={12} strokeLinecap="round" opacity={0.85} />;
                })}
            </g>
          )}
          {split && (
            <g>
              <path d={sidePath(leftEdge + 16, -1)} fill={p.ink} opacity={0.22} filter="url(#fa-soft)" />
              <path d={sidePath(rightEdge - 16, 1)} fill={p.ink} opacity={0.22} filter="url(#fa-soft)" />
              <path d={sidePath(leftEdge, -1)} fill={p.sideA} />
              <path d={sidePath(rightEdge, 1)} fill={p.sideB} />
              <circle cx={170} cy={860} r={330 + Math.sin(frame / 40) * 14} fill={shade(p.sideA, 0.2)} opacity={0.55} />
              <circle cx={W - 150} cy={300} r={280 + Math.sin(frame / 40 + 2) * 14} fill={shade(p.sideB, 0.16)} opacity={0.55} />
            </g>
          )}

          {([-1, 1] as const).map((side) => {
            const o = side < 0 ? A : B;
            const tasks = side < 0 ? [p.a1, p.a2, p.a3] : [p.b1, p.b2, p.b3];
            const off = side < 0 ? 0 : 1;
            return (
              <g key={side} transform={`translate(${o.x} ${o.y}) rotate(${o.r} ${side * PW * 0.5} ${PH}) scale(${o.s})`}>
                <path d={HALF[side]} transform="translate(26 40)" fill={split ? shade(side < 0 ? p.sideA : p.sideB, -0.6) : shade(p.opening, -0.55)} opacity={0.3} filter="url(#fa-soft)" />
                <Half side={side} color={side < 0 ? p.popA : p.popB} tasks={tasks} shown={[0, 1, 2].map((i) => showAt(i * 2 + off))} done={[0, 1, 2].map((i) => doneAt(i * 2 + off))} p={p} />
              </g>
            );
          })}

          {/* The crack runs down the seam a quarter at a time */}
          {!split && strain > 0 && (
            <g transform={`translate(${x0} ${y0}) scale(${s0})`}>
              <path d={`M${JAG.map(([x, y]) => `${x} ${y * PH}`).join('L')}`} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - strain} stroke={openFg} strokeWidth={7 + strain * 8} strokeLinejoin="round" strokeLinecap="round" fill="none" />
            </g>
          )}

          {/* Ice thrown from the break */}
          {split &&
            Array.from({ length: 60 }, (_, i) => {
              const t = (frame - SNAP) / FPS;
              if (t > 1.3) return null;
              const r = (k: number) => rand(i * 5.7 + k * 1.9);
              const a = r(1) * Math.PI * 2;
              const v = 600 + r(2) * 1900;
              const d = (1 - Math.exp(-t * 3)) / 3;
              const s = (12 + r(3) * 32) * (1 - clamp((t - 0.8) / 0.5));
              const x = CX + Math.cos(a) * v * d;
              const y = 260 + r(4) * 560 + Math.sin(a) * v * d * 0.7 + 900 * t * t;
              return <rect key={i} x={x - s / 2} y={y - s / 2} width={s} height={s * 0.75} rx={s * 0.2} fill={i % 2 ? p.popA : p.popB} transform={`rotate(${r(5) * 360 + t * 420 * (r(6) - 0.5)} ${x} ${y})`} />;
            })}
        </svg>

        {/* Bar 1 copy */}
        {!split && (
          <div style={{ position: 'absolute', left: 110, width: 780, top: 0, bottom: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', color: openFg, opacity: 1 - problemOut, translate: `${-problemOut * 160}px 0` }}>
            <div style={{ fontFamily: FONTS.caveat, fontWeight: 700, fontSize: 84, lineHeight: 1, marginBottom: 26, opacity: prog(frame, 8, 18), translate: `${mix(-40, 0, prog(frame, 8, 26))}px 0` }}>{p.eyebrow}</div>
            <WordsIn text={p.problem} frame={frame} start={16} stagger={5} dur={24} rise={50} style={{ ...displayFace(p.font), fontSize: Math.min(140, 4600 / Math.max(18, p.problem.length)), lineHeight: 0.98, letterSpacing: '-0.035em' }} />
          </div>
        )}

        {split && (
          <>
            <Person name={p.nameA} photo={p.photoA} x={252} on={prog(frame, DEAL - T.beats(1), 26, ease.backOut) * (1 - shut)} color={p.popA} fg={lum(p.sideA) > 0.62 ? '#3D0E2A' : '#FFF3E8'} frame={frame} />
            <Person name={p.nameB} photo={p.photoB} x={W - 252} on={prog(frame, DEAL - T.beats(1) + 6, 26, ease.backOut) * (1 - shut)} color={p.popB} fg={lum(p.sideB) > 0.62 ? '#3D0E2A' : '#FFF3E8'} frame={frame} />

            <div style={{ position: 'absolute', left: CX - 395, width: 790, top: 0, bottom: 0, textAlign: 'center', scale: String(push), opacity: 1 - prog(frame, END - 22, 14, ease.in) }}>
              <div style={{ position: 'absolute', left: 0, right: 0, top: featureTop, scale: String(mix(1.5, 1, prog(frame, SNAP, 22, ease.out))), opacity: prog(frame, SNAP, 6) }}>
                <div style={{ fontFamily: FONTS.caveat, fontWeight: 700, fontSize: 76, lineHeight: 1, marginBottom: 14 }}>{p.eyebrow}</div>
                <div style={{ ...displayFace(p.font), fontSize: hasShot ? Math.min(118, 1400 / Math.max(8, p.feature.length)) : FEATURE, lineHeight: 0.92, letterSpacing: '-0.04em', textWrap: 'balance' }}>{p.feature}</div>
              </div>
              {hasShot && (
                <Img src={p.screenshot} style={{ position: 'absolute', left: 95, width: 600, height: 400, top: 390, objectFit: 'cover', objectPosition: 'top', borderRadius: 26, boxShadow: `0 30px 60px ${shade(p.background, -0.35)}`, scale: String(prog(frame, SNAP + T.beats(2), 30, ease.backOut)) }} />
              )}
              <WordsIn text={p.promise} frame={frame} start={SNAP + T.beats(1)} stagger={4} style={{ position: 'absolute', left: 60, right: 60, top: hasShot ? 838 : 690, justifyContent: 'center', fontSize: 54, fontWeight: 500, lineHeight: 1.2, opacity: 1 - swap, translate: `0 ${-swap * 40}px` }} />
              <div style={{ position: 'absolute', left: 0, right: 0, top: hasShot ? 820 : 684, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28, opacity: prog(frame, CLOSE + 10, 20), translate: `0 ${mix(50, 0, prog(frame, CLOSE + 10, 30))}px` }}>
                <span style={{ fontSize: 58, fontWeight: 700, lineHeight: 1, letterSpacing: '-0.015em' }}>{p.when}</span>
                <span style={{ padding: '26px 42px', borderRadius: 24, background: p.ink, color: p.background, fontWeight: 700, fontSize: 46, lineHeight: 1, whiteSpace: 'nowrap', scale: String(mix(0.8, 1, prog(frame, CLOSE + T.beats(1), 24, ease.backOut)) * (1 + 0.02 * Math.sin(((frame - CLOSE) / T.beats(2)) * Math.PI * 2))) }}>{p.cta}</span>
              </div>
            </div>
          </>
        )}
      </AbsoluteFill>
      <AbsoluteFill style={{ background: '#FFF6EC', opacity: flash * 0.9 }} />
      <FilmOverlay grain={0.09} vignette={0} frame={frame} />
    </AbsoluteFill>
  );
}
