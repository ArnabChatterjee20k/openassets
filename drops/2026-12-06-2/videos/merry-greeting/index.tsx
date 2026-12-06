import type { CSSProperties } from 'react';
import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, image, num, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { FilmOverlay, Glint, WordsIn, clamp, ease, hexA, keys, mix, prog, rand, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Merry Greeting',
  category: 'greeting',
  description:
    'Square, share-ready Christmas greeting: the child’s name switches on bulb by bulb in a marquee under a sunset sky, snow-confetti bursts on the beat, then the greeting, a message from Santa and a North Pole postmark that thumps in.',
  tags: ['christmas', 'greeting', 'santa', 'name', 'marquee', 'square', 'social'],
};

const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1080, height: 1080, fps: FPS, durationInFrames: T.bars(4) };

export const schema = z.object({
  greeting: text().default('Merry Christmas'),
  childName: text('Child’s name').default('Maya'),
  message: textarea().default('You’ve been extra kind this year. Keep shining!'),
  signature: text().default('— Santa, North Pole'),
  postmark: text('Postmark').default('N. POLE · DEC 24'),
  photo: image('Child photo (optional)').default(''),
  skyTop: color('Sky top').default('#7B2CBF'),
  skyMid: color('Sky middle').default('#FF4F6D'),
  snow: color('Snow / ground').default('#FFEDE1'),
  ink: color('Text').default('#3D0E2A'),
  sign: color('Marquee').default('#3D0E2A'),
  pop: color('Bulbs').default('#FFB627'),
  confetti: num(0, 200, 10, 'Confetti amount').default(120),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'silent-night': { skyTop: '#0F1B3D', skyMid: '#5E4AE3', snow: '#E9EEF1', ink: '#17242E', sign: '#231942', pop: '#FFD27F', greeting: 'Silent Night', message: 'Sleep tight. The sleigh leaves at midnight.' },
  'cherry-cola': { skyTop: '#2A0A10', skyMid: '#E3173E', snow: '#FFE8E0', ink: '#2A0A10', sign: '#3F1019', pop: '#F7B32B', childName: 'Theodore' },
  candy: { skyTop: '#8A7BFF', skyMid: '#FF7EB6', snow: '#FDF3F8', ink: '#3A1F4A', sign: '#3A1F4A', pop: '#FFD54F', greeting: 'Happy Holidays', childName: 'Leo', message: 'Santa heard you’ve been reading to your sister. So proud!' },
};

type P = z.infer<typeof schema>;

const LIGHT = '#FFF4F0';

/** Falling snow with drift. */
function Snow({ frame, W, H, count = 80 }: { frame: number; W: number; H: number; count?: number }) {
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {Array.from({ length: count }, (_, i) => {
        const r = (k: number) => rand(i * 5.71 + k * 1.3 + 40);
        const depth = 0.3 + r(1) * 0.7;
        const s = 3 + depth * 10;
        const y = ((r(2) * (H + 40) + frame * (0.5 + depth * 1.5)) % (H + 40)) - 20;
        const x = r(3) * W + Math.sin(frame / (36 + r(4) * 40) + r(5) * 6) * 24 * depth;
        return <div key={i} style={{ position: 'absolute', left: x, top: y, width: s, height: s, borderRadius: '50%', background: '#FFFFFF', opacity: 0.4 + depth * 0.55, filter: depth > 0.85 ? 'blur(2px)' : undefined }} />;
      })}
    </AbsoluteFill>
  );
}

/** Snow-confetti burst from a point: drag + terminal velocity so it hangs, then drifts down. */
function Burst({ frame, at, count, cx, cy, colors }: { frame: number; at: number; count: number; cx: number; cy: number; colors: string[] }) {
  const t = (frame - at) / FPS;
  if (t < 0 || count === 0) return null;
  return (
    <>
      {Array.from({ length: count }, (_, i) => {
        const r = (k: number) => rand(i * 3.97 + k * 2.1 + at);
        const a = -Math.PI / 2 + (r(1) - 0.5) * Math.PI * 1.7;
        const speed = 900 + r(2) * 1300;
        const drag = 2.2;
        const g = 900;
        const decay = (1 - Math.exp(-drag * t)) / drag;
        const x = cx + Math.cos(a) * speed * decay + Math.sin(t * 3 + i) * 18 * clamp(t);
        const y = cy + Math.sin(a) * speed * decay + (g / drag) * (t - decay);
        if (y > 1140) return null;
        const flake = r(3) > 0.55;
        const w = flake ? 8 + r(4) * 10 : 12 + r(4) * 14;
        const flutter = Math.cos(t * (8 + r(5) * 9) + i);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x,
              top: y,
              width: w,
              height: flake ? w : w * 0.45,
              borderRadius: flake ? '50%' : 3,
              background: flake ? '#FFFFFF' : colors[i % colors.length],
              rotate: `${(r(6) - 0.5) * 900 * t}deg`,
              scale: flake ? undefined : `1 ${flutter}`,
              opacity: clamp(3.5 - t),
            }}
          />
        );
      })}
    </>
  );
}

export default function MerryGreeting(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const end = video.durationInFrames;
  const NAME = p.childName.toUpperCase();

  // Beat grid (30 frames per beat, 120 per bar)
  const STAMP_IN = 6;
  const ON = T.beats(2); // beat 3: the marquee switches on
  const GREET = T.bars(1);
  const MSG = T.bars(1) + T.beats(2);
  const SIGN = T.bars(2);
  const THUMP = T.bars(2) + T.beats(2);
  const GLINT = T.bars(2) + T.beat;

  const push = mix(1.04, 1, prog(frame, 0, end, ease.inOutSoft));
  const flash = keys(frame, [ON + 14, ON + 17, ON + 40], [0, 0.55, 0], [ease.out, ease.outSoft]);
  const thumpShake = frame >= THUMP && frame < THUMP + 12 ? Math.sin((frame - THUMP) * 2.6) * (1 - (frame - THUMP) / 12) * 7 : 0;
  const outro = prog(frame, end - 26, 26, ease.in);

  // Marquee
  const mw = 820, mh = 330, mx = (W - mw) / 2, my = 300;
  const signIn = prog(frame, 10, 34, ease.out);
  const nameSize = Math.min(190, (mw * 0.78) / Math.max(3, NAME.length * 0.8));
  const bulbs: [number, number][] = [];
  {
    const inset = 26, gap = 46;
    const iw = mw - inset * 2, ih = mh - inset * 2;
    const nx = Math.round(iw / gap), ny = Math.round(ih / gap);
    for (let i = 0; i < nx; i++) bulbs.push([inset + (iw * i) / nx, inset]);
    for (let i = 0; i < ny; i++) bulbs.push([mw - inset, inset + (ih * i) / ny]);
    for (let i = 0; i < nx; i++) bulbs.push([mw - inset - (iw * i) / nx, mh - inset]);
    for (let i = 0; i < ny; i++) bulbs.push([inset, mh - inset - (ih * i) / ny]);
  }
  const lightUp = clamp((frame - ON) / 16); // bulbs switch on around the ring over half a beat
  const nameOn = prog(frame, ON + 14, 16, ease.out);
  const chase = Math.floor(frame / 6);

  const photoDrop = prog(frame, STAMP_IN, 30, ease.backOut);
  const greetIn = prog(frame, GREET, 26, ease.out);
  const sigIn = prog(frame, SIGN, 26, ease.out);
  const thump = keys(frame, [THUMP - 1, THUMP, THUMP + 6, THUMP + 16], [0, 1.6, 0.92, 1], [ease.linear, ease.out, ease.outSoft]);

  const nameBlock: CSSProperties = {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 92,
    height: 170,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: FONTS.bungee,
    fontSize: nameSize,
    lineHeight: 1,
    whiteSpace: 'nowrap',
  };

  return (
    <AbsoluteFill style={{ background: p.snow, overflow: 'hidden' }}>
      <AbsoluteFill style={{ scale: String(push), translate: `${thumpShake}px ${thumpShake * 0.5}px` }}>
        {/* sunset sky */}
        <AbsoluteFill style={{ background: `linear-gradient(180deg, ${p.skyTop} 0%, ${p.skyMid} 52%, ${p.pop} 74%, ${p.snow} 86%)` }} />
        {/* low sun */}
        <div style={{ position: 'absolute', left: W / 2 - 330, top: 520, width: 660, height: 660, borderRadius: '50%', background: `radial-gradient(circle, ${hexA('#FFF1C9', 0.95)} 0%, ${hexA(p.pop, 0.6)} 35%, transparent 68%)`, opacity: 0.8 + Math.sin(frame / 50) * 0.08 }} />
        {/* sky stars */}
        {Array.from({ length: 26 }, (_, i) => {
          const tw = 0.4 + 0.6 * Math.abs(Math.sin(frame / (24 + rand(i) * 30) + i));
          return <div key={i} style={{ position: 'absolute', left: rand(i * 2.3) * W, top: rand(i * 5.9) * 260, width: 4, height: 4, borderRadius: '50%', background: '#FFF6D8', opacity: tw * 0.85, boxShadow: '0 0 8px #FFF6D8' }} />;
        })}
        {/* snowy hills */}
        <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
          <path d={`M0 ${H * 0.8} C ${W * 0.25} ${H * 0.74}, ${W * 0.45} ${H * 0.8}, ${W * 0.62} ${H * 0.78} S ${W * 0.9} ${H * 0.72}, ${W} ${H * 0.76} L ${W} ${H} L 0 ${H} Z`} fill={hexA(p.snow, 0.75)} />
          <path d={`M0 ${H * 0.86} C ${W * 0.2} ${H * 0.82}, ${W * 0.5} ${H * 0.9}, ${W * 0.7} ${H * 0.85} S ${W * 0.95} ${H * 0.84}, ${W} ${H * 0.86} L ${W} ${H} L 0 ${H} Z`} fill={p.snow} />
          {/* tiny pines on the far hill */}
          {[0.08, 0.14, 0.82, 0.9, 0.95].map((k, i) => {
            const x = W * k, y = H * (0.79 - (i % 2) * 0.01);
            const s = 26 + (i % 3) * 8;
            return <path key={i} d={`M${x} ${y - s * 1.6} L${x + s * 0.6} ${y} L${x - s * 0.6} ${y} Z`} fill={hexA(p.ink, 0.55)} />;
          })}
        </svg>
        <Snow frame={frame} W={W} H={H} />

        <AbsoluteFill style={{ opacity: 1 - outro }}>
          {/* Greeting above the marquee (bar 2) */}
          <div
            style={{
              position: 'absolute',
              left: 60,
              right: 60,
              top: 112,
              textAlign: 'center',
              fontFamily: FONTS.bungee,
              fontSize: p.greeting.length > 16 ? 78 : 92,
              lineHeight: 1,
              textTransform: 'uppercase',
              color: LIGHT,
              textShadow: `6px 6px 0 ${p.ink}`,
              opacity: greetIn,
              translate: `0 ${mix(-30, 0, greetIn)}px`,
              filter: greetIn < 1 ? `blur(${(1 - greetIn) * 12}px)` : undefined,
            }}
          >
            {p.greeting}
          </div>

          {/* Marquee sign */}
          <div style={{ position: 'absolute', left: mx, top: my, width: mw, height: mh, opacity: signIn, translate: `0 ${mix(50, 0, signIn)}px`, scale: String(mix(0.94, 1, signIn)) }}>
            <div style={{ position: 'absolute', left: 14, top: 16, width: mw, height: mh, borderRadius: 34, background: p.ink, opacity: 0.85 }} />
            <div style={{ position: 'absolute', inset: 0, borderRadius: 34, background: `linear-gradient(165deg, ${p.skyTop} 0%, ${p.sign} 100%)`, boxShadow: `0 0 ${140 * nameOn}px ${hexA(p.skyMid, 0.7)}`, overflow: 'hidden' }}>
              <div style={{ position: 'absolute', inset: 46, borderRadius: 20, border: `3px solid ${hexA(p.pop, 0.35)}`, background: hexA('#000000', 0.15) }} />
            </div>
            <svg width={mw} height={mh} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
              {bulbs.map(([x, y], i) => {
                const on = lightUp * bulbs.length > i;
                const lit = on && (frame < ON + 30 || (i + chase) % 3 !== 0);
                return (
                  <g key={i}>
                    {lit && <circle cx={x} cy={y} r={26} fill={hexA(p.pop, 0.35)} />}
                    <circle cx={x} cy={y} r={10} fill={lit ? '#FFF6D8' : hexA(p.pop, 0.35)} stroke={hexA(p.ink, 0.5)} strokeWidth={2.5} />
                  </g>
                );
              })}
            </svg>
            <div style={{ position: 'absolute', left: 0, right: 0, top: 62, textAlign: 'center', fontFamily: FONTS.vt323, fontSize: 44, letterSpacing: '0.36em', paddingLeft: '0.36em', color: p.pop, opacity: nameOn }}>★ STARRING ★</div>
            <div
              style={{
                ...nameBlock,
                color: nameOn > 0 ? LIGHT : hexA(LIGHT, 0.12),
                WebkitTextStroke: `3px ${hexA(p.skyMid, mix(0.3, 1, nameOn))}`,
                textShadow: nameOn > 0 ? `0 0 ${16 * nameOn}px ${p.skyMid}, 0 0 ${60 * nameOn}px ${p.skyMid}` : undefined,
                scale: String(mix(1.1, 1, nameOn)),
              }}
            >
              {NAME}
            </div>
            <Glint frame={frame} start={GLINT} dur={44} style={{ ...nameBlock, color: '#FFFFFF' }}>
              {NAME}
            </Glint>

            {/* stamp with the photo (or the initial), tilted on the corner */}
            <div
              style={{
                position: 'absolute',
                right: -88,
                top: -64,
                width: 150,
                height: 182,
                background: '#FFF8F2',
                padding: 12,
                rotate: `${mix(-30, 8, photoDrop)}deg`,
                translate: `0 ${mix(-260, 0, photoDrop)}px`,
                opacity: clamp(photoDrop * 2),
                filter: `drop-shadow(6px 8px 0 ${hexA(p.ink, 0.85)})`,
                WebkitMaskImage: 'radial-gradient(circle at 9px 9px, transparent 6px, black 6.5px), linear-gradient(black, black)',
                WebkitMaskSize: '18px 18px, calc(100% - 18px) calc(100% - 18px)',
                WebkitMaskPosition: '-9px -9px, center',
                WebkitMaskRepeat: 'repeat, no-repeat',
              }}
            >
              <div style={{ width: '100%', height: '100%', overflow: 'hidden', background: `linear-gradient(170deg, ${p.skyMid}, ${p.skyTop})`, display: 'grid', placeItems: 'center', position: 'relative' }}>
                {p.photo ? <Img src={p.photo} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <div style={{ fontFamily: FONTS.bungee, fontSize: 88, color: LIGHT, textShadow: `5px 5px 0 ${p.ink}` }}>{NAME.slice(0, 1)}</div>}
                <div style={{ position: 'absolute', left: 0, right: 0, bottom: 6, textAlign: 'center', fontFamily: FONTS.vt323, fontSize: 24, color: LIGHT, letterSpacing: '0.1em' }}>99¢</div>
              </div>
            </div>
          </div>

          {/* Message from Santa (bar 2, beat 3) */}
          <WordsIn
            text={p.message}
            frame={frame}
            start={MSG}
            stagger={4}
            style={{ position: 'absolute', left: 110, right: 110, top: 690, justifyContent: 'center', textAlign: 'center', fontFamily: FONTS.outfit, fontWeight: 800, fontSize: 48, lineHeight: 1.22, color: p.ink }}
          />

          {/* Signature + postmark (bar 3) */}
          <div style={{ position: 'absolute', left: 110, top: 900, fontFamily: FONTS.outfit, fontWeight: 500, fontStyle: 'italic', fontSize: 46, color: p.ink, opacity: sigIn, translate: `${mix(-24, 0, sigIn)}px 0` }}>{p.signature}</div>
          <div
            style={{
              position: 'absolute',
              right: 90,
              top: 840,
              width: 190,
              height: 190,
              borderRadius: '50%',
              border: `6px double ${p.ink}`,
              display: 'grid',
              placeItems: 'center',
              rotate: '-14deg',
              scale: String(thump),
              opacity: frame >= THUMP ? 0.82 : 0,
              color: p.ink,
              fontFamily: FONTS.vt323,
              fontSize: 30,
              letterSpacing: '0.08em',
              textAlign: 'center',
              lineHeight: 1,
              mixBlendMode: 'multiply',
            }}
          >
            <div>
              ★<br />
              {p.postmark}
              <br />★
            </div>
          </div>
        </AbsoluteFill>
      </AbsoluteFill>

      <Burst frame={frame} at={ON + 14} count={p.confetti} cx={W / 2} cy={my + mh / 2} colors={[p.pop, p.skyMid, LIGHT, p.skyTop]} />
      <Burst frame={frame} at={T.bars(3)} count={Math.round(p.confetti * 0.35)} cx={W / 2} cy={my + 40} colors={[p.pop, p.skyMid]} />
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% ${my + mh / 2}px, ${hexA('#FFFFFF', flash)} 0%, transparent 55%)`, mixBlendMode: 'screen', pointerEvents: 'none' }} />
      <FilmOverlay grain={0.045} vignette={0.3} frame={frame} />
    </AbsoluteFill>
  );
}
