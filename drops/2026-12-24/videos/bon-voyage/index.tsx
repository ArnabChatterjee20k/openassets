import { AbsoluteFill, Img, useCurrentFrame } from 'remotion';
import { z } from 'zod';
import { color, font, image, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { FilmOverlay, clamp, displayFace, ease, hexA, keys, mix, prog, rand, shade, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Bon Voyage',
  category: 'greeting',
  description: 'A story-format send-off: a roadside neon sign stutters on, their names go up letter by letter on the motel board, and a jet crosses the moon.',
  tags: ['greeting', 'bon voyage', 'travel', 'story', 'vertical', 'neon'],
};

const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1080, height: 1920, fps: FPS, durationInFrames: T.bars(4) };

export const schema = z.object({
  line1: text('Sign, line 1').default('Bon'),
  line2: text('Sign, line 2').default('Voyage'),
  name: text('Names').default('Ines & Marc'),
  message1: text('Board, line 1').default('11 days in Lisbon'),
  message2: text('Board, line 2').default('Pack the good hat'),
  from: text('Signed').default('Love, everyone at Vacancy'),
  photo: image('Photo (optional, becomes a postcard)').default(''),
  font: font('Sign font').default('monoton'),
  sky: color('Night sky').default('#173D3B'),
  horizon: color('Horizon').default('#D98A5B'),
  neon: color('Neon').default('#F0763F'),
  board: color('Sign board').default('#2C7873'),
  light: color('Lightbox').default('#F9EBCF'),
  pop: color('Bulbs').default('#F2BE55'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'desert-dusk': { sky: '#2B1B2E', horizon: '#E5487A', neon: '#FF8E5E', board: '#5A2C52', pop: '#FFD27F', name: 'Priya', message1: 'See you in Marfa', message2: 'Bring us a rock' },
  'welcome-home': { line1: 'Welcome', line2: 'Home', name: 'Team Osaka', message1: 'Eight days, 41 bowls', message2: 'Desks as you left them', from: 'From the whole studio', sky: '#1D2A4A', horizon: '#E8A0A8', neon: '#FF6F7D', board: '#34508C' },
  'happy-holidays': { line1: 'Happy', line2: 'Holidays', name: 'To all our guests', message1: 'Thanks for 2026', message2: 'Where to next year?', from: 'Love, everyone at Vacancy', sky: '#123329', horizon: '#C8553D', neon: '#FF5A4A', board: '#1F5B45', pop: '#FFE08A' },
};

type P = z.infer<typeof schema>;
const W = 1080;
const H = 1920;
const ON1 = T.beats(2); // first word lights
const ON2 = T.beats(3); // second word
const FULL = T.bars(1); // bulbs, starburst, spill light
const LETTERS = T.beats(5);
const JET = T.bars(2);
const SIGNED = T.beats(10);
const GROUND = 1610;

/** Tube that stutters before it holds. */
const strike = (f: number, at: number) => (f < at ? 0 : keys(f - at, [0, 2, 5, 9, 12, 15, 22], [0, 1, 0.1, 0.8, 0.25, 0.9, 1], ease.linear));

const burst = (R: number, waist = 0.26, mid = 0.66) =>
  Array.from({ length: 16 }, (_, i) => {
    const a = (i * Math.PI) / 8;
    const r = i % 2 ? R * waist : i % 4 === 0 ? R : R * mid;
    return `${(Math.sin(a) * r).toFixed(1)},${(-Math.cos(a) * r).toFixed(1)}`;
  }).join(' ');

function Neon({ children, size, y, x = W / 2, on, p }: { children: string; size: number; y: number; x?: number; on: number; p: P }) {
  const base = { position: 'absolute' as const, left: x - 600, width: 1200, top: y, textAlign: 'center' as const, ...displayFace(p.font), fontSize: size, lineHeight: 1.1, whiteSpace: 'nowrap' as const, textTransform: 'uppercase' as const };
  return (
    <>
      <div style={{ ...base, color: hexA(p.light, 0.17) }}>{children}</div>
      <div style={{ ...base, color: shade(p.neon, 0.5), opacity: on, textShadow: `0 0 ${size * 0.05}px ${p.neon}, 0 0 ${size * 0.16}px ${p.neon}, 0 0 ${size * 0.45}px ${hexA(p.neon, 0.6)}` }}>{children}</div>
    </>
  );
}

/** Row of changeable letters. Each one drops onto its rail in turn. */
function Rail({ children, y, size, start, frame, p, step = 2.5 }: { children: string; y: number; size: number; start: number; frame: number; p: P; step?: number }) {
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', height: size * 1.16 }}>
      <div style={{ position: 'absolute', left: 34, right: 34, bottom: 0, height: 4, background: hexA('#2A2018', 0.22) }} />
      {[...children].map((ch, i) => {
        const t = prog(frame, start + i * step, 13, ease.backOut);
        return (
          <span key={i} style={{ display: 'inline-block', width: ch === ' ' ? size * 0.34 : undefined, fontFamily: FONTS.syne, fontWeight: 700, fontSize: size, lineHeight: 1.12, letterSpacing: '0.01em', color: '#2A2018', opacity: clamp(t * 3), translate: `0 ${mix(-34, 0, t)}px`, rotate: `${(rand(i * 3.3 + y) - 0.5) * 3.4}deg` }}>{ch}</span>
        );
      })}
    </div>
  );
}

function Palm({ x, h, lean, s, sway }: { x: number; h: number; lean: number; s: number; sway: number }) {
  return (
    <g transform={`translate(${x} ${GROUND + 6}) rotate(${sway})`}>
      <path d={`M${-9 * s} 0 Q${lean * 0.2} ${-h * 0.5} ${lean - 4 * s} ${-h} H${lean + 4 * s} Q${lean * 0.2 + 14 * s} ${-h * 0.5} ${9 * s} 0Z`} />
      {[-172, -146, -112, -72, -38, -10, 16, 164].map((a) => (
        <path key={a} transform={`translate(${lean} ${-h}) rotate(${a + sway * 2}) scale(${s * 1.7} ${s * 1.7 * (Math.abs(a) > 90 ? -1 : 1)})`} d="M0 0 Q34 -20 82 14 L70 13 L66 22 L56 12 L50 22 L41 9 L33 18 L26 6 L18 13Z" />
      ))}
    </g>
  );
}

export default function BonVoyage(p: P) {
  const frame = useCurrentFrame();
  const end = video.durationInFrames;
  const off = prog(frame, end - 34, 6, ease.linear); // the switch goes at the end
  const lit = 1 - off;
  const on1 = strike(frame, ON1) * lit;
  const on2 = strike(frame, ON2) * lit;
  const full = prog(frame, FULL, 20, ease.out) * lit;
  const boardOn = strike(frame, LETTERS - 14) * lit;
  const glow = Math.max(on1 * 0.5, on2 * 0.8, full);
  const flash = keys(frame, [FULL - 1, FULL + 2, FULL + 26], [0, 0.5, 0], [ease.out, ease.outSoft]);
  const push = mix(1.0, 1.045, prog(frame, 0, end, ease.inOutSoft));
  const dusk = prog(frame, 0, FULL, ease.linear);

  const night = shade(p.sky, -0.55);
  const factor = p.font === 'monoton' ? 0.86 : p.font === 'syne' ? 0.9 : 0.74;
  const size1 = Math.min(250, 760 / (Math.max(p.line1.length, 2) * factor));
  const size2 = Math.min(230, 760 / (Math.max(p.line2.length, 2) * factor));
  const nameSize = Math.min(104, 700 / (Math.max(p.name.length, 4) * 0.68));
  const small = Math.min(62, 730 /(Math.max(p.message1.length, p.message2.length, 6) * 0.62));

  // Marquee bulbs around the board, chasing.
  const B = { x: 90, y: 400, w: 900, h: 560, r: 96 };
  const bulbs = Array.from({ length: 58 }, (_, i) => {
    const per = 2 * (B.w - 2 * B.r + B.h - 2 * B.r) + 2 * Math.PI * B.r;
    let d = (i / 58) * per;
    const seg: [number, (t: number) => [number, number]][] = [
      [B.w - 2 * B.r, (t) => [B.x + B.r + t, B.y]],
      [(Math.PI / 2) * B.r, (t) => [B.x + B.w - B.r + Math.sin(t / B.r) * B.r, B.y + B.r - Math.cos(t / B.r) * B.r]],
      [B.h - 2 * B.r, (t) => [B.x + B.w, B.y + B.r + t]],
      [(Math.PI / 2) * B.r, (t) => [B.x + B.w - B.r + Math.cos(t / B.r) * B.r, B.y + B.h - B.r + Math.sin(t / B.r) * B.r]],
      [B.w - 2 * B.r, (t) => [B.x + B.w - B.r - t, B.y + B.h]],
      [(Math.PI / 2) * B.r, (t) => [B.x + B.r - Math.sin(t / B.r) * B.r, B.y + B.h - B.r + Math.cos(t / B.r) * B.r]],
      [B.h - 2 * B.r, (t) => [B.x, B.y + B.h - B.r - t]],
      [(Math.PI / 2) * B.r, (t) => [B.x + B.r - Math.cos(t / B.r) * B.r, B.y + B.r - Math.sin(t / B.r) * B.r]],
    ];
    for (const [len, fn] of seg) {
      if (d <= len) return fn(d);
      d -= len;
    }
    return seg[0][1](0);
  });

  const jet = prog(frame, JET - 20, 150, ease.linear);
  const jx = mix(-140, W + 260, jet);
  const jy = mix(330, 96, jet);
  const car = prog(frame, T.beats(5), T.bars(2), ease.inOutSoft);
  const carX = mix(-660, W + 300, car);
  const photo = prog(frame, T.beats(9), 32, ease.backOut);

  return (
    <AbsoluteFill style={{ background: p.sky, overflow: 'hidden' }}>
      <AbsoluteFill style={{ scale: String(push), transformOrigin: '50% 40%' }}>
        <AbsoluteFill style={{ background: `linear-gradient(180deg, ${night} 0%, ${p.sky} 46%, ${p.horizon} 84%)` }} />
        <AbsoluteFill style={{ background: `linear-gradient(180deg, transparent 40%, ${hexA(night, 0.55)} 100%)`, opacity: dusk }} />

        <svg width={W} height={H} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
          <defs>
            {[['bv-neon', p.neon], ['bv-light', p.light]].map(([id, c]) => (
              <radialGradient key={id} id={id}>
                <stop offset="0" stopColor={c} stopOpacity="0.7" />
                <stop offset="0.5" stopColor={c} stopOpacity="0.2" />
                <stop offset="1" stopColor={c} stopOpacity="0" />
              </radialGradient>
            ))}
            <linearGradient id="bv-beam">
              <stop offset="0" stopColor={p.light} stopOpacity="0.45" />
              <stop offset="1" stopColor={p.light} stopOpacity="0" />
            </linearGradient>
          </defs>
          {/* Stars come out through the first bar; a few are atomic */}
          {Array.from({ length: 80 }, (_, i) => (
            <circle key={i} cx={rand(i * 3.1) * W} cy={rand(i * 7.7) * 1250} r={1.4 + rand(i * 1.9) * 2.4} fill={p.light} opacity={prog(frame, rand(i * 5) * 110, 30) * (0.35 + 0.45 * Math.abs(Math.sin(frame / (24 + rand(i) * 40) + i)))} />
          ))}
          {[[116, 200, 34], [330, 110, 20], [980, 330, 24], [66, 1080, 22], [1016, 1130, 28]].map(([x, y, r], i) => (
            <polygon key={i} points={burst(r)} fill={p.pop} transform={`translate(${x} ${y}) rotate(${frame * 0.3}) scale(${prog(frame, JET + i * 8, 26, ease.backOut) * (1 + 0.14 * Math.sin(frame / 14 + i))})`} />
          ))}
          <circle cx="790" cy="210" r="330" fill="url(#bv-light)" opacity="0.55" />
          <circle cx="790" cy="210" r="112" fill={p.light} />
          <circle cx="752" cy="180" r="17" fill={shade(p.light, -0.09)} />
          <circle cx="826" cy="246" r="24" fill={shade(p.light, -0.09)} />
          <circle cx="822" cy="158" r="10" fill={shade(p.light, -0.09)} />

          {/* Jet and its trail, straight across the moon */}
          {jet > 0 && jet < 1 && (
            <g transform={`translate(${jx} ${jy}) rotate(-9.3)`}>
              <rect x="-640" y="-3" width="560" height="5" fill={p.light} opacity="0.32" />
              <rect x="-420" y="7" width="340" height="4" fill={p.light} opacity="0.22" />
              <g fill={shade(p.sky, -0.7)}>
                <path d="M-88 -8 Q-70 -17 -30 -18 L46 -18 Q76 -17 86 -4 Q88 4 74 9 Q60 13 20 13 L-34 11 Q-70 6 -88 -8Z" />
                <path d="M-74 -10 L-96 -46 L-74 -46 L-46 -13Z" />
                <path d="M8 3 L-42 42 L-20 42 L40 5Z M-6 -14 L-40 -42 L-24 -42 L26 -14Z" />
              </g>
              {[-34, -18, -2, 14, 30].map((x) => <circle key={x} cx={x} cy="-5" r="3.8" fill={p.pop} />)}
            </g>
          )}

          {/* Hills, motel and road */}
          <path d={`M-60 1500 L120 1400 L260 1462 L420 1370 L600 1470 L760 1388 L930 1456 L1140 1360 V1700 H-60Z`} fill={shade(p.sky, -0.25)} />
          <path d={`M-60 1570 L170 1492 L380 1554 L620 1478 L830 1550 L1140 1472 V1720 H-60Z`} fill={shade(p.sky, -0.45)} />
          <g fill={shade(p.sky, -0.72)}>
            <Palm x={110} h={330} lean={-34} s={1.05} sway={Math.sin(frame / 50) * 0.9} />
            <Palm x={226} h={210} lean={26} s={0.75} sway={Math.sin(frame / 44 + 1) * 1.1} />
            <Palm x={1000} h={270} lean={24} s={0.95} sway={Math.sin(frame / 47 + 2)} />
            <path d={`M600 1500 L770 1524 L968 1488 L970 1504 L770 1542 L598 1514Z`} />
            <rect x="624" y="1518" width="322" height="100" />
          </g>
          {[0, 1, 2, 3].map((i) => {
            const w = prog(frame, 20 + i * 22, 6) * (i === 2 ? 0.72 + 0.28 * Math.sin(frame / 26) : 1);
            return <rect key={i} x={646 + i * 74} y="1552" width="46" height="42" fill={p.pop} opacity={0.14 + w * 0.86} />;
          })}
          <rect x="-60" y={GROUND} width="1240" height="420" fill={shade(p.sky, -0.6)} />
          <rect x="-60" y="1660" width="1240" height="190" fill={shade(p.sky, -0.78)} />
          {Array.from({ length: 9 }, (_, i) => <rect key={i} x={i * 150 - 40} y="1734" width="84" height="7" fill={p.pop} opacity="0.6" />)}
          {/* Sign light spilling on the ground */}
          <ellipse cx="540" cy="1660" rx="760" ry="150" fill="url(#bv-neon)" opacity={glow * 0.7} />
          <ellipse cx="540" cy="1645" rx="460" ry="74" fill="url(#bv-light)" opacity={boardOn * 0.55} />

          {/* Poles */}
          <rect x="300" y="900" width="34" height="724" fill={shade(p.board, -0.62)} />
          <rect x="746" y="900" width="34" height="724" fill={shade(p.board, -0.62)} />
          <rect x="300" y="1360" width="9" height="264" fill={p.neon} opacity={glow * 0.5} />
          <rect x="746" y="1360" width="9" height="264" fill={p.neon} opacity={glow * 0.5} />

          {/* Board with a hard-shadow slab behind it */}
          <rect x={B.x + 16} y={B.y + 20} width={B.w} height={B.h} rx={B.r} fill={shade(p.board, -0.68)} />
          <rect x={B.x} y={B.y} width={B.w} height={B.h} rx={B.r} fill={shade(p.board, mix(-0.5, -0.24, glow))} />
          <rect x={B.x + 44} y={B.y + 44} width={B.w - 88} height={B.h - 88} rx={B.r - 36} fill={shade(p.board, mix(-0.62, -0.42, glow))} />
          {bulbs.map(([x, y], i) => {
            const chase = full * (0.35 + 0.65 * ((((i - Math.floor(frame / 7)) % 3) + 3) % 3 === 0 ? 1 : 0));
            return (
              <g key={i}>
                {chase > 0.6 && <circle cx={x} cy={y} r="22" fill={p.pop} opacity="0.28" />}
                <circle cx={x} cy={y} r="10" fill={mixHex(shade(p.board, -0.6), shade(p.pop, 0.35), chase)} />
              </g>
            );
          })}
          {/* Starburst topper */}
          <g transform={`translate(206 ${B.y - 62})`}>
            <circle r={300} fill="url(#bv-neon)" opacity={full * 0.6} />
            <polygon points={burst(mix(120, 146, prog(frame, FULL, 26, ease.backOut)), 0.2)} fill={mixHex(shade(p.neon, -0.6), p.neon, Math.max(0.12, full))} transform={`rotate(${full * (frame - FULL) * 0.25})`} />
            <circle r="24" fill={mixHex(shade(p.pop, -0.6), shade(p.pop, 0.4), full)} />
          </g>
          {/* Car heading out */}
          <g transform={`translate(${carX} ${1716 + Math.sin(frame / 4) * 1.2}) scale(1.15)`}>
            <path d="M112 -34 L420 -60 L420 10 L112 -14Z" fill="url(#bv-beam)" />
            <path d="M-130 0 L-132 -34 Q-130 -46 -100 -48 L-52 -52 L-22 -84 Q-16 -90 0 -90 L36 -90 Q48 -90 56 -80 L76 -50 L112 -44 Q124 -40 124 -26 L122 0Z" fill={p.neon} />
            <path d="M-38 -54 L-14 -80 H10 V-54Z M20 -54 V-80 H36 Q42 -80 46 -74 L60 -54Z" fill={shade(p.sky, -0.55)} />
            <path d="M-132 -26 H124" stroke={p.light} strokeWidth="5" />
            <rect x="-22" y="-104" width="62" height="14" rx="4" fill={p.pop} />
            {[-78, 74].map((x) => <g key={x}><circle cx={x} cy="0" r="24" fill={shade(p.sky, -0.85)} /><circle cx={x} cy="0" r="10" fill={p.light} /></g>)}
            <circle cx="118" cy="-32" r="7" fill={p.light} />
          </g>
        </svg>

        <Neon size={size1} y={B.y + 182 - size1 * 0.55} on={on1} p={p}>{p.line1}</Neon>
        <Neon size={size2} y={B.y + 402 - size2 * 0.55} on={on2 * (0.95 + 0.05 * Math.sin(frame / 4))} p={p}>{p.line2}</Neon>

        {/* Changeable-letter lightbox */}
        <div style={{ position: 'absolute', left: 126, top: 1000, width: 828, height: 366, borderRadius: 18, border: `12px solid ${shade(p.board, -0.55)}`, background: mixHex(shade(p.light, -0.62), p.light, boardOn), boxShadow: `0 0 ${90 * boardOn}px ${hexA(p.light, 0.42 * boardOn)}` }}>
          <Rail y={26 + (120 - nameSize * 1.16) / 2} size={nameSize} start={LETTERS} frame={frame} p={p}>{p.name}</Rail>
          <Rail y={166} size={small} start={LETTERS + 34} frame={frame} p={p} step={1.8}>{p.message1}</Rail>
          <Rail y={250} size={small} start={LETTERS + 66} frame={frame} p={p} step={1.8}>{p.message2}</Rail>
        </div>

        {p.photo && (
          <div style={{ position: 'absolute', left: 560, top: 1310, width: 420, padding: '20px 20px 64px', background: '#FFFAF0', rotate: `${mix(18, 5, photo)}deg`, translate: `0 ${mix(700, 0, photo)}px`, boxShadow: '12px 16px 0 rgba(0,0,0,0.35)' }}>
            <Img src={p.photo} style={{ width: '100%', height: 270, objectFit: 'cover', display: 'block' }} />
          </div>
        )}

        <div style={{ position: 'absolute', left: 60, right: 60, top: 1756, textAlign: 'center', fontFamily: FONTS.syne, fontWeight: 700, fontSize: Math.min(50, 1500 / Math.max(20, p.from.length)), color: p.light, opacity: prog(frame, SIGNED, 26), translate: `0 ${mix(28, 0, prog(frame, SIGNED, 30))}px` }}>{p.from}</div>
      </AbsoluteFill>

      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 36%, ${hexA(shade(p.neon, 0.6), flash)} 0%, transparent 62%)`, mixBlendMode: 'screen' }} />
      <AbsoluteFill style={{ background: shade(p.sky, -0.85), opacity: prog(frame, end - 24, 22, ease.inOut) }} />
      <FilmOverlay grain={0.07} vignette={0.4} frame={frame} />
    </AbsoluteFill>
  );
}

function mixHex(a: string, b: string, t: number) {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(mix((pa >> s) & 255, (pb >> s) & 255, clamp(t))).toString(16).padStart(2, '0');
  return `#${ch(16)}${ch(8)}${ch(0)}`;
}
