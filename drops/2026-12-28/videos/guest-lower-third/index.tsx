import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { FONTS } from '@/lib/fonts';
import { color, font, image, select, text, toggle } from '@/lib/params';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Grain, clamp, displayFace, ease, mix, prog, shade, tempo } from '@/kit';
import { Flower, Leaf, Vine, type Growth, type Pt, type Tones } from './botany';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Guest Lower Third',
  category: 'lower-third',
  description: 'Name strap for interviews and video editions: a bean vine runs in and unrolls a paper plate behind it, a flower opens at the corner, the second line swaps to your plug, then it all winds back.',
  tags: ['lower third', 'name tag', 'interview', 'newsletter', 'video podcast', 'guest', 'botanical'],
};

// 60 fps on a 120 BPM grid: 1 beat = 30 frames. 8 s = 4 bars.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1920, height: 1080, fps: FPS, durationInFrames: T.bars(4) };

export const schema = z.object({
  name: text('Name').default('Tobias Renn'),
  role: text('Role').default('Repairs clocks at Renn & Daughter, Leeds'),
  plug: text('Second line (empty to skip)').default('Full story in Runner Bean no. 84, this Sunday'),
  headshot: image('Headshot (optional)').default(''),
  footage: image('Background still (optional)').default(''),
  stage: select(['studio', 'empty room', 'plain'], 'Background').default('studio'),
  plain: color('Plain background (for keying)').default('#2B6CFF'),
  bee: toggle('Visiting bee').default(true),
  font: font('Name font').default('dmserif'),
  plate: color('Plate').default('#FBF8EC'),
  ink: color('Text').default('#1E2A1A'),
  leaf: color('Leaf').default('#7FA548'),
  deep: color('Leaf, shaded half').default('#3B5B2B'),
  flower: color('Flower').default('#E85D3F'),
  gold: color('Second accent').default('#C9A227'),
});

const portrait = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" fill="#C9A227"/><path d="M100 0H200V200H100Z" fill="#B58F1C"/><path d="M28 200C30 150 66 138 100 138S170 150 172 200Z" fill="#33502A"/><path d="M84 120H116V150C108 160 92 160 84 150Z" fill="#B9764F"/><path d="M62 78C62 44 80 34 100 34S138 44 138 78C138 112 120 130 100 130S62 112 62 78Z" fill="#D8946A"/><path d="M100 34C120 34 138 44 138 78C138 112 120 130 100 130Z" fill="#C9845B"/><path d="M56 84C46 40 72 20 102 20S152 36 144 86C138 66 128 56 112 54C92 60 70 60 62 66C60 72 58 78 56 84Z" fill="#33231B"/></svg>`,
)}`;

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'with-headshot': { stage: 'empty room', headshot: portrait, name: 'Maya Castellan', role: 'Runs a seed library from a phone box', plug: '' },
  'night-garden': { stage: 'empty room', plate: '#17291D', ink: '#EAF2DC', leaf: '#A6CF5B', deep: '#4E8A5B', flower: '#FF8A5C', gold: '#D9B84A', name: 'Ines Marlow', role: 'Writes Runner Bean every Sunday', plug: 'Subscribe free, link below' },
  lilac: { stage: 'empty room', plate: '#F3EEFC', ink: '#231942', leaf: '#9C8DF0', deep: '#4B3BB5', flower: '#E0578A', gold: '#2EA79B', font: 'gloock', name: 'Priya Anand', role: 'Founder, Soft Launch', plug: 'Next workshop: Tuesday 12 January' },
  'key-colour': { stage: 'plain', bee: false },
};

type P = z.infer<typeof schema>;

/** Stand-in for real footage: a cut-paper guest in a plant-filled workshop. */
function Studio({ frame, p }: { frame: number; p: P }) {
  const breathe = Math.sin(frame / 46) * 5;
  const nod = Math.sin(frame / 58 + 1) * 1.6;
  const tones: Tones = { leaf: '#9DB97A', deep: '#6E8F55', flower: '#D98A74', eye: '#F2DDA0', shadow: '#33442B' };
  const sun = Math.sin(frame / 90) * 14;
  return (
    <svg viewBox="0 0 1920 1080" width="1920" height="1080" style={{ position: 'absolute', inset: 0 }}>
      <rect width="1920" height="1080" fill="#C9D6B4" />
      <rect y="0" width="1920" height="1080" fill="#B7C79E" clipPath="polygon(0 62%, 100% 62%, 100% 100%, 0 100%)" />
      {/* Window and the light it throws. */}
      <g>
        <rect x="120" y="70" width="470" height="560" fill="#F3EFD8" />
        <path d="M120 70H355V630H120Z" fill="#FBF8E8" />
        <path d="M120 470C220 420 300 470 380 440S520 400 590 430V630H120Z" fill="#B9CD96" />
        <path d="M120 540C240 500 340 560 440 530S560 500 590 512V630H120Z" fill="#9DB97A" />
        <path d="M112 62H598V638H112ZM132 82V618H345V82ZM365 82V618H578V82Z" fill="#8A6C46" fillRule="evenodd" />
        <rect x="92" y="630" width="526" height="26" fill="#755A38" />
        <polygon points={`${640 + sun},1080 ${1010 + sun},1080 ${720 + sun},640 ${520 + sun},640`} fill="#FFF6D2" opacity="0.28" />
      </g>
      {/* Shelf: jars, books, a clock (he does mend them). */}
      <g transform="translate(-590 0)">
        <rect x="1290" y="330" width="560" height="22" fill="#8A6C46" />
        <rect x="1290" y="352" width="560" height="10" fill="#6B5130" />
        {[[1310, 150, 44, '#D98A74'], [1358, 170, 34, '#F0E5C2'], [1396, 134, 52, '#6E8F55'], [1452, 160, 38, '#C9A95A']].map(([x, h, w, c]) => (
          <g key={x as number}>
            <rect x={x as number} y={330 - (h as number)} width={w as number} height={h as number} fill={c as string} />
            <rect x={(x as number) + (w as number) * 0.55} y={330 - (h as number)} width={(w as number) * 0.45} height={h as number} fill={shade(c as string, -0.12)} />
          </g>
        ))}
        <circle cx="1610" cy="244" r="84" fill="#8A6C46" />
        <circle cx="1610" cy="244" r="68" fill="#FBF8E8" />
        <g stroke="#33442B" strokeWidth="7" strokeLinecap="round">
          <line x1="1610" y1="244" x2="1610" y2="200" transform={`rotate(${frame * 0.05} 1610 244)`} />
          <line x1="1610" y1="244" x2="1642" y2="262" />
        </g>
        <path d="M1732 262H1822L1810 330H1744Z" fill="#B66A52" />
        <g transform="translate(1777 266)">
          {[-58, -18, 26, 66].map((a, i) => (
            <g key={a} transform={`rotate(${a + Math.sin(frame / 40 + i) * 2}) scale(${1.05 + (i % 2) * 0.25})`}>
              <Leaf tones={tones} flip={i % 2 === 0} />
            </g>
          ))}
        </g>
      </g>
      {/* The guest */}
      <g transform={`translate(1530 ${breathe})`} display={p.stage === 'studio' ? undefined : 'none'}>
        <path d="M-330 1120C-330 820-190 752 0 752S330 820 330 1120Z" fill="#33442B" opacity="0.14" transform="translate(16 18)" />
        <path d="M-330 1120C-330 820-190 752 0 752S330 820 330 1120Z" fill="#3F6B77" />
        <path d="M0 752C190 752 330 820 330 1120H0Z" fill="#335863" />
        <path d="M-92 764L0 880L92 764L64 730H-64Z" fill="#F0E5C2" />
        <path d="M0 880L92 764L64 730H0Z" fill="#DDD0A6" />
        <path d="M-150 780L-96 756L-70 1120H-150ZM150 780L96 756L70 1120H150Z" fill="#B66A52" />
        <path d="M-62 640H62V752C40 800-40 800-62 752Z" fill="#B9764F" />
        <g transform={`rotate(${nod} 0 700)`}>
          <path d="M-132 520C-136 408-78 356 0 356S136 408 132 520C130 640 62 712 0 712S-130 640-132 520Z" fill="#DB9A70" />
          <path d="M0 356C78 356 136 408 132 520C130 640 62 712 0 712Z" fill="#CC895F" />
          <ellipse cx="-138" cy="540" rx="22" ry="34" fill="#DB9A70" />
          <ellipse cx="138" cy="540" rx="22" ry="34" fill="#C07F57" />
          <path d="M-140 516C-172 372-92 300 10 304S172 380 140 520C132 470 112 442 78 430C20 452-60 446-108 446C-126 470-134 494-140 516Z" fill="#E9E2CF" />
          <path d="M10 304C112 308 172 380 140 520C132 470 112 442 78 430C54 438 32 442 10 444Z" fill="#D3C9AE" />
          {/* Round glasses, brows, nose, smile, short beard */}
          <path d="M-118 600C-110 690-60 738 0 738S110 690 118 600C92 640 50 640 0 636C-50 640-92 640-118 600Z" fill="#E9E2CF" />
          <path d="M0 636C50 640 92 640 118 600C110 690 60 738 0 738Z" fill="#D3C9AE" />
          <g fill="none" stroke="#33442B" strokeWidth="7">
            <circle cx="-56" cy="528" r="38" />
            <circle cx="56" cy="528" r="38" />
            <path d="M-18 522C-8 514 8 514 18 522" />
          </g>
          {[-56, 56].map((x) => (
            <ellipse key={x} cx={x} cy={530} rx="9" ry={frame % 170 > 163 ? 1.5 : 11} fill="#2A2A20" />
          ))}
          <path d="M-4 536C-14 566-20 580-14 588C-6 596 8 594 14 588" fill="none" stroke="#A9683F" strokeWidth="7" strokeLinecap="round" />
          <path d={`M-34 646C-14 ${662 + Math.sin(frame / 9) * 3} 14 ${662 + Math.sin(frame / 9) * 3} 34 646`} fill="none" stroke="#8A4B3A" strokeWidth="8" strokeLinecap="round" />
        </g>
      </g>
      <linearGradient id="lt-foot" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#33442B" stopOpacity="0" />
        <stop offset="1" stopColor="#33442B" stopOpacity="0.4" />
      </linearGradient>
      <rect y="640" width="1920" height="440" fill="url(#lt-foot)" />
    </svg>
  );
}

function Bee({ x, y, frame, p }: { x: number; y: number; frame: number; p: P }) {
  const flap = Math.sin(frame * 1.6) * 24;
  return (
    <g transform={`translate(${x} ${y}) rotate(${Math.sin(frame / 14) * 9}) scale(-1.25 1.25)`}>
      <g fill="#FFFFFF" fillOpacity={0.85} stroke={p.ink} strokeWidth={1.5} strokeOpacity={0.35}>
        <ellipse cx={-2} cy={-17} rx={9} ry={16} transform={`rotate(${-18 + flap} -2 -6)`} />
        <ellipse cx={7} cy={-17} rx={9} ry={16} transform={`rotate(${26 - flap} 7 -6)`} />
      </g>
      <ellipse rx={20} ry={13} fill="#F2B632" />
      <path d="M-7-12.4V12.4M4-13V13" stroke="#2A2618" strokeWidth={6} />
      <circle cx={-17} cy={-2} r={8.5} fill="#2A2618" />
    </g>
  );
}

export default function GuestLowerThird(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const OUT = T.bars(3) + T.beats(2); // starts winding back
  const SWAP = T.bars(2);

  // Plate size follows the longest line.
  const nameSize = p.name.length > 18 ? 92 : 116;
  const lineSize = 46;
  const longest = Math.max(p.role.length, p.plug.length);
  const pic = p.headshot ? 236 : 0;
  const textW = Math.max(p.name.length * nameSize * 0.485, longest * lineSize * 0.505);
  const plateW = Math.min(W - 260, textW + 124 + pic);
  const plateH = 256;
  const X = 110;
  const Y = H - 118 - plateH;

  const back = prog(frame, OUT, T.beats(2) - 4, ease.inOut);
  const grow = prog(frame, 2, T.beats(3), ease.inOutSoft) * (1 - back);
  const unroll = prog(frame, 18, T.beats(2), ease.inOutSoft) * (1 - prog(frame, OUT + 6, T.beats(1) + 8, ease.inOut));
  const bloom = prog(frame, T.beats(3), 26, ease.backOut) * (1 - prog(frame, OUT - 8, 18, ease.in));
  const swap = p.plug ? prog(frame, SWAP, 26, ease.inOut) : 0;

  // Vine: in from the left edge, along the foot of the plate, up and over its right end.
  const R = X + plateW;
  const foot = Y + plateH + 8;
  const pts: Pt[] = [[-60, foot + 44], [60, foot + 4], [X + plateW * 0.2, foot + 18], [X + plateW * 0.42, foot - 8], [X + plateW * 0.64, foot + 16], [X + plateW * 0.86, foot - 4], [R + 26, foot - 34], [R + 30, Y + plateH * 0.5], [R - 6, Y + 22], [R - 24, Y - 44]];
  const tones: Tones = { leaf: p.leaf, deep: p.deep, flower: p.flower, eye: shade(p.gold, 0.45), shadow: '#101A0C' };
  const growths: Growth[] = [
    { t: 0.07, kind: 'leaf', side: 1, size: 92, turn: -40 },
    { t: 0.16, kind: 'leaf', side: 1, size: 84, turn: -12 },
    { t: 0.27, kind: 'leaf', side: 1, size: 88, turn: -24 },
    { t: 0.36, kind: 'curl', side: 1, size: 72, turn: 10 },
    { t: 0.45, kind: 'leaf', side: 1, size: 82, turn: -30 },
    { t: 0.56, kind: 'pod', side: 1, size: 92, turn: 6 },
    { t: 0.66, kind: 'leaf', side: 1, size: 96, turn: -26 },
    { t: 0.76, kind: 'leaf', side: 1, size: 104, turn: -10 },
    { t: 0.83, kind: 'trio', side: 1, size: 92, turn: 6 },
    { t: 0.91, kind: 'leaf', side: 1, size: 96, turn: 4 },
    { t: 0.965, kind: 'curl', side: 1, size: 70, turn: 24 },
  ];
  const tip = pts[pts.length - 1];

  // The bee drops in once the flower is open, hovers, and leaves before the strap does.
  const visit = prog(frame, T.beats(5), T.beats(2), ease.inOutSoft);
  const leave = prog(frame, OUT - T.beats(2), T.beats(2), ease.in);
  // It stays on the plate's side of the flower, clear of whoever is talking.
  const bx = mix(tip[0] - 620, tip[0] - 104, visit) - leave * 420 + Math.sin(frame / 17) * 20;
  const by = mix(-70, tip[1] - 84, visit) - leave * 760 + Math.sin(frame / 11) * 14;

  const line = (s: string, k: number, dy: number) => (
    <div style={{ position: 'absolute', left: 0, top: 0, whiteSpace: 'nowrap', opacity: clamp(k * 1.5 - 0.2), translate: `0 ${dy}px` }}>{s}</div>
  );
  const roleIn = prog(frame, T.beats(2) + 12, 26, ease.out);

  return (
    <AbsoluteFill style={{ backgroundColor: p.stage === 'plain' && !p.footage ? p.plain : '#C9D6B4', overflow: 'hidden' }}>
      {p.footage ? <Img src={p.footage} style={{ position: 'absolute', inset: 0, width: W, height: H, objectFit: 'cover' }} /> : p.stage !== 'plain' ? <Studio frame={frame} p={p} /> : null}

      {/* Plate: unrolled left to right just behind the growing tip. */}
      <div style={{ position: 'absolute', left: X, top: Y, width: plateW, height: plateH, visibility: unroll > 0.004 ? 'visible' : 'hidden', clipPath: `inset(-40px ${(1 - unroll) * 100}% -40px -40px)` }}>
        <div style={{ position: 'absolute', inset: 0, background: p.plate, boxShadow: '0 16px 40px rgba(16,26,12,0.28)' }} />
        {p.headshot && (
          <div style={{ position: 'absolute', left: 0, top: 0, width: pic, height: plateH, overflow: 'hidden' }}>
            <Img src={p.headshot} style={{ width: '100%', height: '100%', objectFit: 'cover', scale: String(mix(1.16, 1, prog(frame, 24, 80))) }} />
          </div>
        )}
        <div style={{ position: 'absolute', left: 54 + pic, top: 30, ...displayFace(p.font, { italic: false }), fontSize: nameSize, lineHeight: 1.12, letterSpacing: '-0.025em', color: p.ink, whiteSpace: 'nowrap', display: 'flex', columnGap: '0.24em' }}>
          {p.name.split(' ').map((w, i) => {
            const k = prog(frame, T.beats(1) + 8 + i * 8, 34, ease.out);
            return (
              <span key={i} style={{ display: 'inline-block', overflow: 'hidden', paddingBottom: '0.08em' }}>
                <span style={{ display: 'inline-block', translate: `0 ${(1 - k) * 110}%`, rotate: `${(1 - k) * 5}deg`, transformOrigin: '0 100%' }}>{w}</span>
              </span>
            );
          })}
        </div>
        <div style={{ position: 'absolute', left: 58 + pic, top: 44 + nameSize * 1.12, right: 40, height: lineSize * 1.36, overflow: 'hidden', fontFamily: FONTS.bricolage, fontWeight: 600, fontSize: lineSize, lineHeight: 1.3, letterSpacing: '-0.01em', color: p.ink }}>
          {line(p.role, roleIn * (1 - swap), (1 - roleIn) * 40 - swap * lineSize * 1.3)}
          {p.plug && line(p.plug, swap, (1 - swap) * lineSize * 1.3)}
        </div>
      </div>

      <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
        <Vine pts={pts} tones={tones} growths={growths} grow={grow} width={15} frame={frame} />
        {bloom > 0.01 && (
          <g transform={`translate(${tip[0]} ${tip[1] + 6}) rotate(${-14 + Math.sin(frame / 38) * 4}) scale(${1.22 * bloom})`}>
            <Flower tones={tones} open={clamp(bloom)} />
          </g>
        )}
        {p.bee && frame > T.beats(5) && <Bee x={bx} y={by} frame={frame} p={p} />}
      </svg>
      {p.stage !== 'plain' && !p.footage && <Grain opacity={0.16} frame={frame} />}
    </AbsoluteFill>
  );
}
