import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, font, image, num, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { FilmOverlay, WordsIn, clamp, displayFace, ease, hexA, keys, mix, prog, rand, shade, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Streams Milestone',
  category: 'milestone',
  description: 'Square milestone post: a pot is coiled on the wheel, one coil per tenth of your number, while the counter climbs. It is fired on the beat, then your thank-you and signature.',
  tags: ['music', 'milestone', 'streams', 'thank you', 'counter', 'square', 'pottery'],
};

// 60 fps on a 120 BPM grid: 1 beat = 30 frames, 1 bar = 120.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1080, height: 1080, fps: FPS, durationInFrames: T.bars(5) };

export const schema = z.object({
  milestone: num(1000, 100000000, 1000, 'Number reached').default(1000000),
  unit: text('What was counted').default('streams of “Kiln”'),
  message: text('Thank-you').default('One coil for every hundred thousand plays. Thank you.'),
  signature: text('Signature').default('Marla'),
  photo: image('Photo (optional)').default(''),
  font: font('Number font').default('fraunces'),
  background: color('Studio').default('#F1E4D3'),
  ink: color('Text').default('#3B1F14'),
  clay: color('Raw clay').default('#B98A6A'),
  fired: color('Fired background').default('#C8553D'),
  onFired: color('Text on fired').default('#FFF1DF'),
  glaze: color('Glaze').default('#4F6D58'),
  stripe: color('Glaze stripe').default('#F2A541'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'followers-50k': {
    milestone: 50000, unit: 'followers on the roof with us', message: 'We counted twice. Come and sing the next one.', signature: 'Pocket Choir', font: 'bricolage',
    background: '#F4EFE6', ink: '#1F2A6B', clay: '#8FB6DA', fired: '#0078BF', onFired: '#FFFBEA', glaze: '#FF48B0', stripe: '#FFE800',
  },
  'dusk-10m': {
    milestone: 10000000, unit: 'streams of “Low Tide”', message: 'Ten million evenings. Thank you for spending them here.', signature: 'Ivo', font: 'youngserif',
    background: '#2B1B2E', ink: '#FFE9D6', clay: '#8C6272', fired: '#E5487A', onFired: '#FFF0E2', glaze: '#2B1B2E', stripe: '#FFD27F',
  },
  'tickets-matcha': {
    milestone: 25000, unit: 'tickets for the spring tour', message: 'Every night is sold out. See you at the front.', signature: 'Hana & the Ferns', font: 'gloock',
    background: '#EEF1E6', ink: '#1E2A1A', clay: '#C2B48E', fired: '#4C6A28', onFired: '#F6F8E8', glaze: '#C9A227', stripe: '#E85D3F',
  },
};

type P = z.infer<typeof schema>;

// Four coils on the beat, then six on the half beat, then a held breath before the fire.
const STARTS = [0, 1, 2, 3, 4, 4.5, 5, 5.5, 6, 6.5].map((b) => T.beats(b));
const lay = (i: number) => (i < 4 ? T.beat : T.beat / 2);
const FIRE = T.bars(2);
const THANKS = T.bars(3);
const OUT = T.bars(5) - 30;

/** Coil radii, foot to lip. */
const COILS = [118, 152, 184, 204, 212, 202, 174, 134, 104, 122];
const PITCH = 43;
const TILT = 0.2; // how much we look down into the pot

function Pot({ frame, p, fired }: { frame: number; p: P; fired: number }) {
  const spin = frame * 4.2;
  return (
    <g>
      {COILS.map((r, i) => {
        const t = prog(frame, STARTS[i], lay(i), i < 4 ? ease.inOutSoft : ease.outSoft);
        if (t <= 0) return null;
        const y = -i * PITCH - 24;
        // Soft clay sits a little proud, then settles under the next coil.
        const press = 1 + 0.05 * Math.sin(Math.PI * clamp((frame - STARTS[i] - lay(i)) / 16)) * (1 - fired);
        const wob = (1 - fired) * Math.sin(frame * 0.17 + i * 0.9) * 2.2;
        const rx = r * press;
        const ry = r * TILT;
        const isStripe = i === 5 || i === 3;
        const id = `sm-${i}`;
        const len = Math.PI * (3 * (rx + ry) - Math.sqrt((3 * rx + ry) * (rx + 3 * ry)));
        const done = t >= 1;
        const base = (c: string, o: number, key: string) => (
          <ellipse
            key={key}
            cx={wob}
            cy={y}
            rx={rx}
            ry={ry}
            fill={done ? hexA(shade(c.startsWith('#') ? c : p.clay, -0.62), o) : 'none'}
            stroke={`url(#${id}-${key})`}
            strokeWidth={PITCH + 5}
            opacity={o}
            strokeDasharray={done ? undefined : `${t * len} ${len}`}
            strokeLinecap="round"
          />
        );
        const grad = (c: string, key: string) => (
          <linearGradient id={`${id}-${key}`} gradientUnits="userSpaceOnUse" x1={-r - 24} x2={r + 24} y1={0} y2={0}>
            <stop offset="0" stopColor={shade(c, -0.34)} />
            <stop offset="0.3" stopColor={shade(c, 0.2)} />
            <stop offset="0.58" stopColor={c} />
            <stop offset="1" stopColor={shade(c, -0.45)} />
          </linearGradient>
        );
        const glaze = isStripe ? p.stripe : p.glaze;
        return (
          <g key={i}>
            <defs>
              {grad(p.clay, 'raw')}
              {grad(glaze, 'glz')}
            </defs>
            {base(p.clay, 1, 'raw')}
            {fired > 0 && base(glaze, clamp(fired * 2.4 - i * 0.12), 'glz')}
            {/* Finger marks riding round with the wheel: front half only. */}
            {done && (
              <path
                d={`M${wob - rx * 0.98},${y + 6} A${rx},${ry} 0 0 0 ${wob + rx * 0.98},${y + 6}`}
                fill="none"
                stroke={fired > 0.5 ? shade(glaze, 0.35) : shade(p.clay, -0.3)}
                strokeOpacity={fired > 0.5 ? 0.35 : 0.5}
                strokeWidth={3.5}
                strokeLinecap="round"
                strokeDasharray="34 52 12 40"
                strokeDashoffset={-spin * (r / 120) - i * 37}
              />
            )}
          </g>
        );
      })}
      {/* Glaze highlight */}
      <path d={`M-150,-${PITCH * 4 + 60} C-168,-${PITCH * 4} -160,-${PITCH * 3} -146,-${PITCH * 2 + 24}`} stroke="#FFFFFF" strokeOpacity={0.5 * fired} strokeWidth={13} strokeLinecap="round" fill="none" />
    </g>
  );
}

function Wheel({ frame, c, dark }: { frame: number; c: string; dark: string }) {
  return (
    <g>
      <ellipse cx={0} cy={58} rx={330} ry={56} fill={hexA(dark, 0.22)} />
      <path d="M-286,8 L-286,34 A286,57 0 0 0 286,34 L286,8 Z" fill={shade(c, -0.38)} />
      <ellipse cx={0} cy={8} rx={286} ry={57} fill={c} />
      <ellipse cx={0} cy={8} rx={236} ry={47} fill="none" stroke={shade(c, -0.18)} strokeWidth={3} />
      <ellipse cx={0} cy={8} rx={186} ry={37} fill="none" stroke={shade(c, -0.18)} strokeWidth={3} />
      {/* Clay slurry dots show the turning */}
      {Array.from({ length: 9 }, (_, i) => {
        const a = (frame * 4.2 * Math.PI) / 180 + i * 0.698 + rand(i) * 0.4;
        const r = 206 + rand(i * 3.3) * 62;
        return <ellipse key={i} cx={Math.cos(a) * r} cy={8 + Math.sin(a) * r * TILT} rx={6 + rand(i * 7) * 9} ry={2.5 + rand(i * 7) * 2.5} fill={shade(c, -0.3)} />;
      })}
    </g>
  );
}

export default function StreamsMilestone(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();

  const laid = STARTS.reduce((n, s, i) => n + prog(frame, s, lay(i), i < 4 ? ease.inOutSoft : ease.outSoft), 0);
  const count = frame >= FIRE - T.beats(1) ? p.milestone : Math.round((laid / COILS.length) * p.milestone);
  const digits = count.toLocaleString('en-US');
  const full = p.milestone.toLocaleString('en-US');
  const numSize = Math.min(216, (W - 170) / (full.length * 0.58)); // leaves room for the pop on the hit

  const fired = prog(frame, FIRE, 34, ease.outSoft);
  const flash = keys(frame, [FIRE - 3, FIRE + 1, FIRE + 28], [0, 1, 0], [ease.out, ease.outSoft]);
  const heat = prog(frame, FIRE - T.beats(1.5), T.beats(1.5), ease.inSoft);
  const shake = frame >= FIRE ? Math.exp(-(frame - FIRE) / 7) * 12 : heat * 2.5;
  const step = prog(frame, THANKS - 8, 44, ease.inOut);
  const close = prog(frame, OUT, 28, ease.in);
  const wipe = frame >= FIRE ? prog(frame, FIRE, 40, ease.out) * 1500 * (1 - close) : 0;

  const potX = mix(W / 2, 796, step);
  const potY = mix(842, 902, step);
  const potScale = mix(1.0, p.photo ? 0.44 : 0.83, step) * (1 + 0.05 * keys(frame, [FIRE, FIRE + 8, FIRE + 34], [0, 1, 0], [ease.out, ease.inOut]));
  const pop = frame >= FIRE ? mix(1.09, 1, prog(frame, FIRE, 30, ease.backOut)) : 1;

  const number = (c: string) => (
    // Centred on its own width, whatever the font, then slides to the left margin.
    <div style={{ position: 'absolute', left: mix(W / 2, 76, step), top: mix(96, 78, step), translate: `${mix(-50, 0, step)}% 0`, transformOrigin: `${mix(50, 0, step)}% ${mix(60, 0, step)}%`, scale: String(pop * mix(1, 0.72, step)), color: c, ...displayFace(p.font), fontSize: numSize, lineHeight: 1, letterSpacing: '-0.045em', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>{digits}</div>
  );
  const unit = (c: string) => (
    <div style={{ position: 'absolute', left: mix(0, 80, step), top: mix(96 + numSize * 1.08, 78 + numSize * 0.8, step), width: step > 0.5 ? 620 : W, textAlign: step > 0.5 ? 'left' : 'center', fontFamily: FONTS.outfit, fontWeight: 500, fontSize: mix(50, 44, step), lineHeight: 1.15, color: c, opacity: prog(frame, 6, 20) * (1 - Math.sin(Math.PI * step) * 0.9) }}>{p.unit}</div>
  );
  const msgSize = p.message.length > 60 ? 62 : 70;

  return (
    <AbsoluteFill style={{ background: p.background, overflow: 'hidden', translate: `${Math.sin(frame * 2.1) * shake}px ${Math.cos(frame * 1.7) * shake * 0.6}px` }}>
      {/* Studio light and the shelf the wheel stands on */}
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 60% at 50% 42%, ${hexA('#FFFFFF', 0.45)}, transparent 72%), linear-gradient(180deg, transparent 80%, ${hexA(p.clay, 0.4)} 80%, ${hexA(p.clay, 0.24)} 100%)` }} />
      <AbsoluteFill style={{ opacity: 1 - prog(frame, OUT + 6, 20, ease.in) }}>
        {number(p.ink)}
        {unit(p.ink)}
      </AbsoluteFill>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 66%, ${hexA(p.stripe, heat * 0.75)}, transparent 60%)`, opacity: frame < FIRE ? 1 : 0 }} />

      {/* The fired room opens from the pot and closes back to the studio, so the post loops */}
      {wipe > 0 && (
        <AbsoluteFill style={{ background: p.fired, clipPath: `circle(${wipe}px at ${potX}px ${potY - 200}px)` }}>
          <AbsoluteFill style={{ background: `radial-gradient(circle at ${(potX / W) * 100}% 62%, ${hexA(p.stripe, 0.42 + Math.sin(frame / 26) * 0.07)}, transparent 52%), linear-gradient(180deg, transparent 80%, ${hexA(shade(p.fired, -0.6), 0.32)} 80%)` }} />
          {/* Heat rings, starting outside the pot */}
          <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
            {[0, 8, 18].map((d, k) => {
              const r = prog(frame, FIRE + d, 62, ease.out);
              return r > 0 && <circle key={k} cx={W / 2} cy={640} r={300 + r * 620} fill="none" stroke={k === 1 ? p.stripe : p.onFired} strokeWidth={mix(16, 1, r)} opacity={(1 - r) * 0.7} />;
            })}
          </svg>
          {number(p.onFired)}
          {unit(p.onFired)}

          {/* Embers drifting up through every hold */}
          {Array.from({ length: 34 }, (_, i) => {
            const life = 90 + rand(i * 5.1) * 90;
            const u = ((frame - FIRE + rand(i * 2.7) * life) % life) / life;
            const x = rand(i * 9.7) * W + Math.sin(u * 5 + i) * 26;
            const s = 5 + rand(i * 4.4) * 9;
            return <div key={i} style={{ position: 'absolute', left: x, top: H * 1.02 - u * H * 0.8, width: s, height: s, borderRadius: '50%', background: i % 3 ? p.stripe : p.onFired, opacity: Math.sin(Math.PI * u) * 0.75 }} />;
          })}

          {frame >= THANKS && (
            <>
              <WordsIn text={p.message} frame={frame} start={THANKS + 14} stagger={5} dur={26} rise={34} style={{ position: 'absolute', left: 80, width: 525, top: 430, ...displayFace('fraunces', { weight: 600 }), fontSize: msgSize, lineHeight: 1.04, letterSpacing: '-0.025em', columnGap: '0.22em', color: p.onFired }} />
              <div style={{ position: 'absolute', left: 80, top: 878, fontFamily: FONTS.caveat, fontWeight: 700, fontSize: p.signature.length > 10 ? 82 : 118, lineHeight: 1, color: p.stripe, rotate: '-4deg', transformOrigin: '0% 50%', whiteSpace: 'nowrap', padding: '0 20px 0 0', clipPath: `inset(-20% ${(1 - prog(frame, THANKS + T.beats(2.5), 40, ease.inOutSoft)) * 100}% -30% -5%)` }}>{p.signature}</div>
              {p.photo && (
                <div style={{ position: 'absolute', left: 622, top: 300, width: 390, height: 500, borderRadius: '195px 195px 24px 24px', overflow: 'hidden', border: `10px solid ${p.onFired}`, opacity: prog(frame, THANKS + 10, 20), translate: `0 ${mix(70, 0, prog(frame, THANKS + 10, 44))}px`, scale: String(1 + (frame - THANKS) * 0.00012) }}>
                  <Img src={p.photo} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
              )}
            </>
          )}
        </AbsoluteFill>
      )}

      {/* Wheel and pot sit above both rooms */}
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0, overflow: 'visible', opacity: 1 - prog(frame, OUT + 6, 20, ease.in) * 1 }}>
        <g transform={`translate(${potX} ${potY}) scale(${potScale})`}>
          <Wheel frame={frame} c={fired > 0 ? shade(p.background, -0.06) : shade(p.background, -0.14)} dark={fired > 0.5 ? shade(p.fired, -0.7) : p.ink} />
          <Pot frame={frame} p={p} fired={fired} />
          {heat > 0 && fired < 1 && (
            <g opacity={frame < FIRE ? heat * 0.55 : (1 - fired) * 0.9} style={{ mixBlendMode: 'screen' }}>
              {COILS.map((r, i) => (
                <ellipse key={i} cx={0} cy={-i * PITCH - 24} rx={r} ry={r * TILT} fill="none" stroke={p.stripe} strokeWidth={PITCH + 5} />
              ))}
            </g>
          )}
        </g>
      </svg>

      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 60%, ${hexA('#FFF8EA', flash)} 0%, ${hexA('#FFE3AE', flash * 0.7)} 45%, transparent 90%)` }} />
      <FilmOverlay grain={0.16} vignette={0.05} frame={frame} />
    </AbsoluteFill>
  );
}
