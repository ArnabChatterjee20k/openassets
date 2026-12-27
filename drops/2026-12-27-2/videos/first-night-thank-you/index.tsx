import { useMemo } from 'react';
import { AbsoluteFill, Img, useCurrentFrame } from 'remotion';
import { z } from 'zod';
import { color, font, image, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Grain, WordsIn, clamp, displayFace, ease, mix, prog, rand, shade, tempo } from '@/kit';
import { Halftone, Jelly, Plate, type DishColors } from './dish';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'First Night Thank You',
  category: 'thank-you',
  description: 'Square thank-you post for the morning after: a spoon eats the jelly in three bites, each one landing a number from the night, then the clean plate tips up to say thank you. Room for a team photo on the plate.',
  tags: ['thank you', 'restaurant', 'recap', 'customers', 'square', 'social'],
};

// 60 fps at 100 BPM: a beat is 36 frames.
const T = tempo(60, 100);
export const video: VideoConfig = { width: 1080, height: 1080, fps: 60, durationInFrames: T.beats(16) };

export const schema = z.object({
  intro: text('Opening line').default('Last night at Big Spoon'),
  stat1: text('Bite 1: number').default('212'),
  label1: text('Bite 1: label').default('plates carried out'),
  stat2: text('Bite 2: number').default('44'),
  label2: text('Bite 2: label').default('seats, every one taken'),
  stat3: text('Bite 3: number').default('0'),
  label3: text('Bite 3: label').default('jellies left'),
  thanks1: text('Thanks line 1').default('Thank'),
  thanks2: text('Thanks line 2').default('You'),
  message: text('Message').default('You came hungry. Come back soon.'),
  signature: text('Signed').default('Ida, Marco and the kitchen'),
  photo: image('Team photo (on the plate)').default(''),
  font: font('Headline font').default('anton'),
  ink: color('Ink').default('#3A1F4A'),
  paper: color('Paper').default('#FDF3F8'),
  field1: color('Field 1').default('#FF86BD'),
  field2: color('Field 2').default('#B7A8FF'),
  field3: color('Field 3').default('#7FE3D8'),
  jelly: color('Jelly').default('#FF3D93'),
  spoon: color('Spoon').default('#C9C0F2'),
  trim: color('Plate trim').default('#4FD1C5'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  citrus: { intro: 'Opening day at Pip & Pith', stat1: '380', label1: 'eggs cracked', stat2: '61', label2: 'dogs under tables', stat3: '1', label3: 'very tired barista', message: 'Same again next Saturday?', signature: 'Noor and the brunch crew', paper: '#FFF8E1', ink: '#1C2B1A', field1: '#FF9A3D', field2: '#FFD04A', field3: '#A5DB6B', jelly: '#FF5A1F', spoon: '#F3E3B8', trim: '#2BB24C' },
  cherry: { intro: 'One year of Lucille\'s', stat1: '9k', label1: 'slices of pie', stat2: '365', label2: 'early mornings', stat3: '2', label3: 'new ovens', message: 'Here\'s to year two.', signature: 'Lucille and family', font: 'bebas', paper: '#FFE8E0', ink: '#2A0A10', field1: '#FF6A6F', field2: '#FFA97D', field3: '#FFD58A', jelly: '#D3122F', spoon: '#F1DACB', trim: '#F7B32B' },
  'for-staff': { intro: 'To everyone on shift', stat1: '16', label1: 'hour day', stat2: '3', label2: 'broken glasses, max', stat3: '100', label3: 'percent showed up', thanks1: 'You', thanks2: 'Rock', message: 'Staff supper is on us this Monday.', signature: 'Ida', paper: '#EEF1E6', ink: '#1E2A1A', field1: '#B9D67B', field2: '#E9DE8E', field3: '#F4B8A0', jelly: '#5F9A2E', spoon: '#D8DECB', trim: '#E85D3F' },
};

type P = z.infer<typeof schema>;

const BITES = [T.beats(3), T.beats(5.5), T.beats(8)];
const TURN = T.beats(10); // plate faces us
const SWAP = 0.4; // point in the turn where the side view hands over
const EM: Partial<Record<P['font'], number>> = { anton: 0.455, bebas: 0.41, archivo: 0.74, shoulders: 0.44 };
const fit = (s: string, f: P['font'], w: number, max: number) => Math.min(max, w / (Math.max(1, s.length) * (EM[f] ?? 0.62)));

// Where each bite lands, in dish units: centre and radius of the scoop.
const SCOOPS: { x: number; y: number; r: number }[] = [
  { x: 24, y: -330, r: 186 },
  { x: 176, y: -96, r: 176 },
  { x: -110, y: -70, r: 260 },
];

function Spoon({ c, id, load }: { c: string; id: string; load?: string }) {
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-s`} x1="0" x2="1" y1="0" y2="0.4">
          <stop offset="0" stopColor={shade(c, -0.3)} />
          <stop offset="0.3" stopColor={shade(c, 0.75)} />
          <stop offset="0.6" stopColor={c} />
          <stop offset="1" stopColor={shade(c, -0.42)} />
        </linearGradient>
      </defs>
      <path d="M-15 -86C-13 -210 -22 -480 -30 -640C-32 -700 32 -700 30 -640C22 -480 13 -210 15 -86Z" fill={`url(#${id}-s)`} />
      <path d="M-78 -8C-78 -66 -44 -104 0 -104S78 -66 78 -8S44 108 0 108S-78 50 -78 -8Z" fill={`url(#${id}-s)`} />
      <path d="M-60 -6C-60 -52 -34 -82 0 -82S60 -52 60 -6S34 86 0 86S-60 40 -60 -6Z" fill={shade(c, -0.2)} opacity="0.7" />
      <path d="M-46 2C-46 -34 -28 -60 -8 -68C-26 -40 -30 -10 -24 34C-36 28 -46 18 -46 2Z" fill="#FFFFFF" opacity="0.7" />
      {load && (
        <g>
          <path d="M-62 4C-70 -50 -30 -88 8 -80C52 -76 74 -34 60 10C50 58 24 72 -4 70C-36 70 -58 44 -62 4Z" fill={load} />
          <path d="M-40 -8C-42 -40 -20 -62 4 -62C-14 -44 -24 -20 -24 8Z" fill="#FFFFFF" opacity="0.65" />
          <path d="M-52 24C-30 62 30 62 56 18C50 54 24 72 -4 70C-28 70 -46 52 -52 24Z" fill={shade(load, -0.32)} opacity="0.6" />
        </g>
      )}
    </g>
  );
}

export default function FirstNightThankYou(p: P) {
  const frame = useCurrentFrame();
  const c: DishColors = { jelly: p.jelly, lid: p.spoon, lining: p.field1, plate: '#FFF9FC', trim: p.trim, cherry: '#D9143A' };
  const fields = [p.field1, p.field2, p.field3, p.paper];
  const cuts = [...BITES, TURN];
  const face = displayFace(p.font);

  const eaten = BITES.map((b, i) => prog(frame, b, 7, ease.out) * SCOOPS[i].r);
  const lean = BITES.reduce((s, b, i) => (frame < b ? s : s + (i === 1 ? -52 : 58) * Math.exp(-(frame - b) / 20) * Math.sin((frame - b) / 4.2)), 0) + Math.sin(frame / 15) * 6;

  const enter = prog(frame, 0, 30, ease.backOut);
  const turn = prog(frame, TURN - 14, 34, ease.inOut);
  const K = mix(0.92, 1.0, prog(frame, 0, TURN, ease.linear));
  const baseY = 905;
  const shake = BITES.reduce((s, b) => (frame >= b && frame < b + 16 ? s + Math.exp(-(frame - b) / 4.5) * Math.sin((frame - b) * 2) * 13 : s), 0);

  // Which number is up.
  const cur = BITES.reduce((n, b, i) => (frame >= b ? i : n), -1);
  const stats = [[p.stat1, p.label1], [p.stat2, p.label2], [p.stat3, p.label3]];
  const statsOut = prog(frame, TURN - 16, 12, ease.in);

  const halftone = useMemo(() => <Halftone w={1080} h={1080} step={27} color="#FFFFFF" from={0.05} to={1.1} max={0.72} />, []);
  const big = Math.min(fit(p.thanks1, p.font, 560, 290), fit(p.thanks2, p.font, 470, 290)); // line 2 sits lower, where the plate narrows

  // The plate once it faces us.
  const PR = 392;
  const pcx = 540;
  const pcy = mix(baseY, 470, turn);
  const settle = Math.sin(frame / 34) * 1.2 + (frame > TURN + 18 ? Math.exp(-(frame - TURN - 18) / 16) * Math.sin((frame - TURN - 18) / 4.5) * 3 : 0);

  return (
    <AbsoluteFill style={{ background: p.field1, color: p.ink, overflow: 'hidden' }}>
      {/* A new ink wipes across the sheet on every bite. */}
      {cuts.map((at, i) => {
        const t = prog(frame, at - 3, 16, ease.out);
        if (t <= 0) return null;
        const s = SCOOPS[Math.min(i, 2)];
        const cx = i < 3 ? 540 + s.x * K : 540;
        const cy = i < 3 ? baseY + s.y * K : 470;
        return <div key={i} style={{ position: 'absolute', inset: 0, background: fields[i === 3 ? 3 : i + 1] ?? p.paper, clipPath: `circle(${t * 1250}px at ${cx}px ${cy}px)` }} />;
      })}
      {turn > 0 && <AbsoluteFill style={{ opacity: turn, background: `linear-gradient(${172 + Math.sin(frame / 40) * 8}deg, ${p.field1} 0%, ${p.field2} 58%, ${p.field3} 100%)` }} />}
      <svg width={1080} height={1080} style={{ position: 'absolute', inset: 0, translate: `0 ${(frame * 0.3) % 27}px` }} opacity={0.34}>{halftone}</svg>
      {turn > 0 && (
        <svg width={1080} height={1080} viewBox="0 0 1080 1080" style={{ position: 'absolute', inset: 0 }} opacity={turn * 0.26}>
          <g transform={`translate(${pcx} ${pcy}) rotate(${frame * 0.22})`}>
            {Array.from({ length: 16 }, (_, i) => {
              const a = (i / 16) * Math.PI * 2;
              return <path key={i} d={`M0 0L${Math.cos(a) * 1200} ${Math.sin(a) * 1200}L${Math.cos(a + 0.19) * 1200} ${Math.sin(a + 0.19) * 1200}Z`} fill="#FFFFFF" />;
            })}
          </g>
        </svg>
      )}

      <AbsoluteFill style={{ translate: `${shake * 0.4}px ${shake}px` }}>
        {/* Opening line */}
        <WordsIn
          text={p.intro}
          frame={frame}
          start={10}
          stagger={5}
          rise={60}
          style={{ position: 'absolute', left: 80, right: 80, top: 92, columnGap: '0.22em', ...face, fontSize: p.intro.length > 26 ? 128 : 148, lineHeight: 1.05, textTransform: 'uppercase', letterSpacing: '-0.01em', opacity: 1 - prog(frame, BITES[0] - 8, 8, ease.in), translate: `0 ${-prog(frame, BITES[0] - 8, 8, ease.in) * 60}px` }}
        />

        {/* Numbers */}
        {cur >= 0 && statsOut < 1 && (
          <div style={{ position: 'absolute', left: 80, right: 80, top: 78, opacity: 1 - statsOut, translate: `0 ${-statsOut * 80}px` }}>
            {stats.map(([n, l], i) => {
              if (i !== cur) return null;
              const t = prog(frame, BITES[i] - 1, 13, ease.out);
              const lt = prog(frame, BITES[i] + 9, 18, ease.out);
              const size = fit(n, p.font, 820, 400);
              return (
                <div key={i} style={{ display: 'flex', alignItems: 'flex-end', gap: 36 }}>
                  <div style={{ ...face, fontSize: size, lineHeight: 1, letterSpacing: '-0.015em', scale: String(mix(1.55, 1, t) * mix(1, 1.04, clamp((frame - BITES[i]) / 90))), rotate: `${mix(-7, 0, t)}deg`, transformOrigin: '0 80%' }}>{n}</div>
                  <div style={{ fontFamily: FONTS.familjen, fontWeight: 700, fontSize: 62, lineHeight: 1.02, letterSpacing: '-0.02em', maxWidth: 360, paddingBottom: size * 0.13, opacity: lt, translate: `${(1 - lt) * 50}px 0` }}>{l}</div>
                </div>
              );
            })}
          </div>
        )}

        {/* Side view: the jelly, eaten bite by bite */}
        {turn < SWAP && (
          <svg width={1080} height={1080} viewBox="0 0 1080 1080" style={{ position: 'absolute', inset: 0 }}>
            <defs>
              <mask id="ty-bites" maskUnits="userSpaceOnUse" x="-420" y="-520" width="840" height="640">
                <rect x="-420" y="-520" width="840" height="640" fill="#FFFFFF" />
                {SCOOPS.map((s, i) => (
                  <circle key={i} cx={s.x} cy={s.y} r={eaten[i]} fill="#000000" />
                ))}
              </mask>
            </defs>
            {/* Grows to the facing plate's width, so the two swap without a seam. */}
            <g transform={`translate(540 ${pcy + (1 - enter) * 500}) scale(${K * mix(1, 1.12, turn / SWAP)} ${K * mix(1, 1.15, turn / SWAP)})`}>
              <Plate c={c} id="ty-p" shadow={p.ink} />
              {eaten[2] < SCOOPS[2].r && (
                <g mask="url(#ty-bites)">
                  <Jelly c={c} id="ty-j" lean={lean} squash={1 + Math.sin(frame / 9) * 0.012} />
                  {/* Wet, lighter edge along each scoop */}
                  {SCOOPS.slice(0, 2).map((s, i) => eaten[i] > 2 && <circle key={i} cx={s.x} cy={s.y} r={eaten[i] + 9} fill="none" stroke={shade(p.jelly, 0.5)} strokeWidth="18" opacity="0.8" clipPath="url(#ty-body)" />)}
                </g>
              )}
              <clipPath id="ty-body">
                <path d="M-190 14C-196 -80 -186 -140 -140 -160C-128 -230 -112 -270 -70 -284H70C112 -270 128 -230 140 -160C186 -140 196 -80 190 14Z" />
              </clipPath>
              {/* Crumbs of jelly that jump at each bite */}
              {BITES.map((b, i) =>
                frame >= b && frame < b + 50
                  ? Array.from({ length: 9 }, (_, j) => {
                      const u = (frame - b) / 40;
                      const a = -Math.PI * (0.1 + 0.8 * rand(i * 17 + j * 3.3));
                      const v = 170 + rand(i * 5 + j * 7.9) * 230;
                      return <circle key={`${i}-${j}`} cx={SCOOPS[i].x * 0.6 + Math.cos(a) * v * u} cy={-150 + Math.sin(a) * v * u + u * u * 300} r={Math.max(0, (8 + rand(j * 2.2) * 13) * (1 - clamp((u - 0.5) / 0.7)))} fill={j % 3 ? p.jelly : p.paper} />;
                    })
                  : null,
              )}
              {/* Leftovers */}
              <g opacity={prog(frame, BITES[2] + 4, 8)}>
                <ellipse cx="-60" cy="18" rx="70" ry="9" fill={p.jelly} opacity="0.45" />
                <ellipse cx="66" cy="26" rx="26" ry="5" fill={p.jelly} opacity="0.55" />
              </g>
            </g>
            {/* The spoon */}
            {BITES.map((b, i) => {
              const inT = prog(frame, b - 18, 18, ease.in);
              const out = prog(frame, b + 3, 26, ease.inOut);
              if (inT <= 0 || out >= 1) return null;
              const s = SCOOPS[i];
              const left = i === 2;
              const tx = 540 + (s.x + (left ? -20 : 10)) * K;
              const ty = baseY + (s.y + (i === 0 ? 110 : 10)) * K;
              const off = left ? -760 : 760;
              const x = mix(mix(tx + off * 0.7, tx, inT), tx + off, out);
              const y = mix(mix(ty - 560, ty, inT), ty - 700, out);
              return (
                <g key={i} transform={`translate(${x} ${y}) rotate(${(left ? -1 : 1) * mix(mix(18, 46, inT), 20, out)}) scale(0.98)`}>
                  <Spoon c={p.spoon} id={`ty-s${i}`} load={frame > b ? p.jelly : undefined} />
                </g>
              );
            })}
          </svg>
        )}

        {/* The clean plate, facing us */}
        {turn >= SWAP && (
          <>
            <div
              style={{
                position: 'absolute',
                left: pcx - PR,
                top: pcy - PR,
                width: PR * 2,
                height: PR * 2,
                borderRadius: '50%',
                scale: `1 ${mix(0.2, 1, clamp((turn - SWAP) / (1 - SWAP)))}`,
                rotate: `${settle}deg`,
                background: `radial-gradient(circle at 38% 30%, #FFFFFF 0%, ${c.plate} 55%, ${shade(c.plate, -0.1)} 100%)`,
                boxShadow: `inset 0 0 0 16px ${shade(c.plate, -0.03)}, inset 0 0 0 28px ${p.trim}, 0 34px 0 -6px ${shade(p.field2, -0.32)}, 0 60px 70px rgba(40,14,60,0.32)`,
                overflow: 'hidden',
              }}
            >
              <div style={{ position: 'absolute', inset: 78, borderRadius: '50%', overflow: 'hidden', boxShadow: `inset 0 10px 26px ${shade(c.plate, -0.24)}` }}>
                {p.photo ? <Img src={p.photo} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : (
                  // Licked clean: three swipes of jelly round the rim.
                  <svg viewBox="-314 -314 628 628" width="100%" height="100%">
                    {[[205, 262, 0.35], [18, 58, 0.3], [112, 140, 0.4]].map(([a, b, o]) => {
                      const pt = (d: number, r: number) => `${(Math.cos((d * Math.PI) / 180) * r).toFixed(1)} ${(Math.sin((d * Math.PI) / 180) * r).toFixed(1)}`;
                      return <path key={a} d={`M${pt(a, 268)}A268 268 0 0 1 ${pt(b, 268)}A300 300 0 0 0 ${pt(a, 268)}`} fill="none" stroke={p.jelly} strokeWidth="17" strokeLinecap="round" strokeLinejoin="round" opacity={o} />;
                    })}
                  </svg>
                )}
              </div>
            </div>
            {/* Thank you: on the plate, or across the foot of the photo */}
            <div style={{ position: 'absolute', left: 0, width: 1080, top: p.photo ? pcy + 96 : pcy - big * 1.02, textAlign: 'center', rotate: `${-4 + settle}deg` }}>
              {(p.photo ? [`${p.thanks1} ${p.thanks2}`] : [p.thanks1, p.thanks2]).map((l, i) => {
                const at = TURN + 12 + i * T.beat * 0.5;
                const t = prog(frame, at - 3, 14, ease.out);
                const size = p.photo ? fit(l, p.font, 820, 210) : big;
                return (
                  <div key={i} style={{ opacity: clamp(t * 3), scale: String(mix(1.7, 1, t)) }}>
                    <span style={{ ...face, display: 'inline-block', fontSize: size, lineHeight: 1.02, textTransform: 'uppercase', letterSpacing: '-0.012em', whiteSpace: 'nowrap', color: p.ink, ...(p.photo ? { background: p.field1, padding: '0 34px', boxShadow: `10px 12px 0 ${p.ink}` } : {}) }}>{l}</span>
                  </div>
                );
              })}
            </div>
            {/* Spoon laid down beside the plate */}
            <svg width={1080} height={1080} viewBox="0 0 1080 1080" style={{ position: 'absolute', inset: 0 }}>
              <g transform={`translate(${mix(1300, 968, prog(frame, TURN + 14, 30, ease.out))} 742) rotate(${8 + settle * 1.4}) scale(0.74)`}>
                <Spoon c={p.spoon} id="ty-rest" />
              </g>
              {/* Sparkles on the clean china */}
              {[[262, 196, 34, 0], [300, 128, 18, 9], [812, 258, 26, 40]].map(([x, y, r, d]) => {
                const t = Math.max(0, Math.sin(clamp((((frame - TURN - 40 - d) % 72) + 72) % 72 / 44) * Math.PI)) * (frame > TURN + 40 + d ? 1 : 0);
                const R = r * t * 1.5;
                return <path key={x} d={`M${x} ${y - R}Q${x} ${y} ${x + R} ${y}Q${x} ${y} ${x} ${y + R}Q${x} ${y} ${x - R} ${y}Q${x} ${y} ${x} ${y - R}Z`} fill={p.jelly} />;
              })}
            </svg>
            <div style={{ position: 'absolute', left: 70, right: 70, bottom: 74 }}>
              <WordsIn text={p.message} frame={frame} start={TURN + T.beats(1.5)} stagger={3} style={{ justifyContent: 'center', fontFamily: FONTS.familjen, fontWeight: 700, fontSize: Math.min(58, 1850 / Math.max(1, p.message.length)), lineHeight: 1, letterSpacing: '-0.02em' }} />
              <div style={{ textAlign: 'center', marginTop: 18, fontFamily: FONTS.mono, fontWeight: 700, fontSize: 30, letterSpacing: '0.02em', opacity: prog(frame, TURN + T.beats(2.5), 20), translate: `0 ${(1 - prog(frame, TURN + T.beats(2.5), 20)) * 20}px` }}>{p.signature}</div>
            </div>
          </>
        )}
      </AbsoluteFill>
      <Grain opacity={0.24} frame={frame} />
    </AbsoluteFill>
  );
}
