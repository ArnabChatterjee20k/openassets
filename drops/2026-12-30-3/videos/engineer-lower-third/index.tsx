import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { FONTS } from '@/lib/fonts';
import { color, font, image, select, text } from '@/lib/params';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Grain, clamp, displayFace, ease, keys, mix, prog, shade, tempo } from '@/kit';
import { Collar, Tube, at, beside, lengthOf, stretch, trace, type V } from './pipes';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Engineer Lower Third',
  category: 'lower-third',
  description: 'Name strap for site films and public meetings: twin pipes push in cold, a sign plate opens off the stop, then heat arrives and lights the line under the name. The second line swaps to your plug before it all draws back.',
  tags: ['lower third', 'name tag', 'interview', 'engineer', 'public meeting', 'utility', 'transit sign'],
};

// 60 fps on a 120 BPM grid: 1 beat = 30 frames. 8 s = 4 bars.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1920, height: 1080, fps: FPS, durationInFrames: T.bars(4) };

export const schema = z.object({
  name: text('Name').default('Marek Dunning'),
  role: text('Role').default('Chief engineer, Line 1'),
  plug: text('Second line (empty to skip)').default('Heat on from Monday 1 February'),
  headshot: image('Headshot (optional)').default(''),
  footage: image('Background still (optional)').default(''),
  stage: select(['plant room', 'empty room', 'plain'], 'Background').default('plant room'),
  plain: color('Plain background (for keying)').default('#00B140'),
  font: font('Name font').default('shoulders'),
  plate: color('Sign plate').default('#1A0A06'),
  ink: color('Text').default('#FFEDE0'),
  flow: color('Flow pipe').default('#FF4D00'),
  back: color('Return pipe').default('#FFB000'),
  cold: color('Pipe before the heat').default('#8A4630'),
  disc: color('Stop marker').default('#FFF6EC'),
});

const portrait = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" fill="#FFB000"/><path d="M100 0H200V200H100Z" fill="#F09A00"/><path d="M22 200C26 156 62 142 100 142S174 156 178 200Z" fill="#2F6F8F"/><path d="M82 118H118V150C110 162 90 162 82 150Z" fill="#7A4730"/><path d="M60 84C60 46 78 36 100 36S140 46 140 84C140 116 122 134 100 134S60 116 60 84Z" fill="#9A5F42"/><path d="M100 36C122 36 140 46 140 84C140 116 122 134 100 134Z" fill="#8A5238"/><path d="M50 100C36 40 66 18 100 18S164 40 150 100C150 74 140 58 124 52C104 62 76 60 66 66C58 76 52 86 50 100Z" fill="#1F130E"/><circle cx="84" cy="86" r="4" fill="#1F130E"/><circle cx="116" cy="86" r="4" fill="#1F130E"/><path d="M86 108C94 116 106 116 114 108" fill="none" stroke="#4A2417" stroke-width="4" stroke-linecap="round"/></svg>`,
)}`;

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'with-headshot': { stage: 'empty room', headshot: portrait, name: 'Imani Castellane', role: 'Resident liaison, Quay Street', plug: 'Questions? Library, Tuesdays, 5 to 7 pm' },
  'daylight-sign': { plate: '#FFFFFF', ink: '#17130F', flow: '#E3000F', back: '#F2A900', cold: '#A9A49A', name: 'Tomasz Wren', role: 'Furnace manager, Dunmore Glassworks', plug: 'We had heat to spare' },
  blueprint: { stage: 'empty room', plate: '#0F3B8C', ink: '#FFFFFF', flow: '#FFDD00', back: '#7FB2FF', cold: '#3E62A8', disc: '#FFFFFF', name: 'Noor Halvorsen', role: 'Route planner, Line 2', plug: 'Public meeting, 18 February, 7 pm' },
  'key-colour': { stage: 'plain' },
};

type P = z.infer<typeof schema>;

/** Stand-in for real footage: an engineer in the pump room, cut from flat shapes. */
function PlantRoom({ frame, guest }: { frame: number; guest: boolean }) {
  const breathe = Math.sin(frame / 46) * 4;
  const nod = Math.sin(frame / 55 + 1) * 1.8;
  const lamp = 0.82 + 0.1 * Math.sin(frame / 23);
  const run = (pts: V[], w: number, c: string) => <Tube line={trace(pts, w * 1.4)} w={w} color={c} shine={0.35} />;
  return (
    <svg viewBox="0 0 1920 1080" width="1920" height="1080" style={{ position: 'absolute', inset: 0 }}>
      <defs>
        <radialGradient id="pr-lamp" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#FFD9A0" stopOpacity="0.75" />
          <stop offset="1" stopColor="#FFD9A0" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="pr-foot" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#170B08" stopOpacity="0" />
          <stop offset="1" stopColor="#170B08" stopOpacity="0.72" />
        </linearGradient>
        <filter id="pr-dof" x="-5%" y="-5%" width="110%" height="110%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
      </defs>
      <g filter="url(#pr-dof)">
        <rect width="1920" height="1080" fill="#7E8C86" />
        {/* Tiled wall */}
        <g stroke="#73817B" strokeWidth="4">
          {Array.from({ length: 13 }, (_, i) => (
            <line key={i} x1="0" x2="1920" y1={i * 84 + 20} y2={i * 84 + 20} />
          ))}
          {Array.from({ length: 24 }, (_, i) => (
            <line key={i} y1="0" y2="1080" x1={i * 84 + 30} x2={i * 84 + 30} />
          ))}
        </g>
        <rect y="800" width="1920" height="280" fill="#59645F" />
        {run([[-60, 190], [560, 190], [760, 390], [760, 1100]], 104, '#C9572B')}
        {run([[-60, 330], [470, 330], [610, 470], [610, 1100]], 104, '#D9A13F')}
        {run([[1020, -60], [1020, 240], [1200, 420], [2000, 420]], 86, '#B9C2BD')}
        {/* Pump, with its dial */}
        <rect x="120" y="560" width="330" height="330" rx="38" fill="#2F5C66" />
        <rect x="120" y="560" width="330" height="150" rx="38" fill="#3B6F7A" />
        <circle cx="285" cy="690" r="84" fill="#F3EFE4" />
        <circle cx="285" cy="690" r="84" fill="none" stroke="#1D3C43" strokeWidth="16" />
        <line x1="285" y1="690" x2="285" y2="632" stroke="#D9381E" strokeWidth="10" strokeLinecap="round" transform={`rotate(${28 + Math.sin(frame / 19) * 9} 285 690)`} />
        <circle cx="285" cy="690" r="11" fill="#1D3C43" />
        {/* Bulkhead lamp */}
        <circle cx="900" cy="150" r="330" fill="url(#pr-lamp)" opacity={lamp} />
        <rect x="842" y="104" width="116" height="92" rx="40" fill="#FFF0CF" />
        <rect x="830" y="94" width="140" height="22" rx="11" fill="#3A443F" />
      </g>
      {/* The engineer: overalls, hi-vis vest, hard hat */}
      <g transform={`translate(1420 ${breathe})`} display={guest ? undefined : 'none'}>
        <path d="M-370 1120C-366 830-210 742 0 742S366 830 370 1120Z" fill="#26424A" />
        <path d="M0 742C210 742 366 830 370 1120H0Z" fill="#1F373E" />
        <path d="M-66 640H66V764C40 812-40 812-66 764Z" fill="#A86B48" />
        <path d="M-246 806L-104 752L0 900L104 752L246 806L262 1120H-262Z" fill="#FFC21F" />
        <path d="M0 900L104 752L246 806L262 1120H0Z" fill="#F2AD0A" />
        <path d="M-196 787L-150 770L-128 1120H-190ZM196 787L150 770L128 1120H190Z" fill="#E8EDEA" />
        <path d="M-256 1000H256L259 1056H-259Z" fill="#E8EDEA" />
        <line x1="0" y1="900" x2="0" y2="1120" stroke="#8A5E00" strokeWidth="7" />
        <g transform={`rotate(${nod} 0 700)`}>
          <ellipse cx="-134" cy="536" rx="22" ry="36" fill="#C98A62" />
          <ellipse cx="134" cy="536" rx="22" ry="36" fill="#A96C49" />
          <path d="M-130 510C-134 410-76 370 0 370S134 410 130 510C128 640 66 716 0 716S-128 640-130 510Z" fill="#CF9068" />
          <path d="M0 370C76 370 134 410 130 510C128 640 66 716 0 716Z" fill="#BF8059" />
          {/* Stubble, moustache, brows, eyes, nose */}
          <path d="M-126 566C-116 670-62 722 0 722S116 670 126 566C100 622 60 616 0 612C-60 616-100 622-126 566Z" fill="#6B4632" opacity="0.55" />
          <path d="M-58 618C-34 590-12 596 0 604C12 596 34 590 58 618C34 628 14 622 0 618C-14 622-34 628-58 618Z" fill="#4A2D1E" />
          <path d="M-84 478C-70 466-44 466-30 476M30 476C44 466 70 466 84 478" fill="none" stroke="#4A2D1E" strokeWidth="11" strokeLinecap="round" />
          {[-56, 56].map((x) => (
            <ellipse key={x} cx={x} cy={514} rx="9" ry={frame % 190 > 183 ? 1.5 : 12} fill="#2A1A12" />
          ))}
          <path d="M-2 516C-12 548-20 562-14 572C-6 580 8 578 14 572" fill="none" stroke="#9A5F40" strokeWidth="8" strokeLinecap="round" />
          <path d={`M-30 646C-12 ${658 + Math.sin(frame / 8) * 4} 12 ${658 + Math.sin(frame / 8) * 4} 30 646`} fill="none" stroke="#7A3F2A" strokeWidth="9" strokeLinecap="round" />
          {/* Hard hat */}
          <path d="M-142 440C-146 320-84 262 0 262S146 320 142 440Z" fill="#F4F1EA" />
          <path d="M0 262C84 262 146 320 142 440H0Z" fill="#DAD6CC" />
          <path d="M-24 440V268C-24 246 24 246 24 268V440Z" fill="#FFFFFF" />
          <path d="M-172 432H172C176 452 168 462 150 462H-150C-168 462-176 452-172 432Z" fill="#E6E2D8" />
          <path d="M-14 356H14V376H-14Z" fill="#FF7A00" />
          <path d="M-34 330H-12V402H-34Z" fill="#FF4D00" />
          <path d="M12 330H34V402H12Z" fill="#FFB000" />
        </g>
      </g>
      <rect y="560" width="1920" height="520" fill="url(#pr-foot)" />
    </svg>
  );
}

export default function EngineerLowerThird(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const OUT = T.bars(3) + T.beats(2);
  const SWAP = T.bars(2);

  const nameSize = p.name.length > 18 ? 104 : 132;
  const lineSize = 48;
  const pic = !!p.headshot;
  const w = 46; // pipe width
  const gap = 9;
  const plateH = nameSize + 136;
  const X = pic ? 330 : 300; // where the plate starts: the stop sits on this edge
  const Y = H - 104 - plateH;
  const mid = Y + plateH / 2;
  const inset = pic ? 176 : 74;
  const textW = Math.max(p.name.length * nameSize * 0.465, Math.max(p.role.length, p.plug.length) * lineSize * 0.52);
  const plateW = Math.min(W - X - 110, textW + inset + 64);

  // Up from the bottom edge, one 45-degree bend, into the stop.
  const route = trace([[118, H + 60], [118, mid + 96], [214, mid], [X, mid]], 66);
  const flow = beside(route, -(w + gap) / 2);
  const back = beside(route, (w + gap) / 2);

  const shut = prog(frame, OUT + 8, 26, ease.inOut);
  const pipes = prog(frame, 0, T.beats(1) + 8, ease.inOutSoft) * (1 - prog(frame, OUT + 26, T.beats(1), ease.in));
  const heat = prog(frame, T.beats(2) - 6, T.beats(1), ease.inOutSoft);
  const stop = prog(frame, T.beats(1), 20, ease.backOut) * (1 - prog(frame, OUT + 24, 14, ease.in));
  const open = prog(frame, T.beats(1) + 8, 30, ease.inOutSoft) * (1 - shut);
  const lit = prog(frame, T.beats(3) - 6, 44, ease.inOutSoft);
  const hit = keys(frame, [T.beats(3) - 8, T.beats(3), T.beats(4)], [0, 1, 0], [ease.out, ease.outSoft]);
  const swap = p.plug ? prog(frame, SWAP, 28, ease.inOut) : 0;
  const swapHit = p.plug ? keys(frame, [SWAP, SWAP + 14, SWAP + 50], [0, 1, 0], [ease.out, ease.outSoft]) : 0;
  const roleIn = prog(frame, T.beats(3), 28, ease.out);

  const pipe = (line: V[], c: string) => (
    <>
      <Tube line={stretch(line, 0, Math.max(0.001, pipes))} w={w} color={p.cold} />
      {heat > 0.004 && pipes > 0.01 && <Tube line={stretch(line, 0, Math.max(0.001, Math.min(heat, pipes)))} w={w} color={c} />}
    </>
  );
  const flowLen = lengthOf(flow);
  const edge = parseInt(p.plate.slice(1, 3), 16) > 150 ? p.ink : p.plate; // the marker always gets a dark rim
  const bar = 14;
  const pulse = ((frame - T.beats(4)) / T.beats(4)) % 1; // one bead of heat runs the stripe per bar

  return (
    <AbsoluteFill style={{ backgroundColor: p.stage === 'plain' && !p.footage ? p.plain : '#7E8C86', overflow: 'hidden' }}>
      {p.footage ? <Img src={p.footage} style={{ position: 'absolute', inset: 0, width: W, height: H, objectFit: 'cover' }} /> : p.stage !== 'plain' ? <PlantRoom frame={frame} guest={p.stage === 'plant room'} /> : null}

      {/* Sign plate, opening away from the stop */}
      <div style={{ position: 'absolute', left: X, top: Y, width: plateW, height: plateH, visibility: open > 0.03 ? 'visible' : 'hidden', clipPath: `inset(0 ${(1 - open) * 100}% 0 0 round 0 18px 18px 0)`, background: p.plate }}>
        <div style={{ position: 'absolute', left: inset, top: 22, ...displayFace(p.font), fontSize: nameSize, lineHeight: 1, letterSpacing: '-0.005em', textTransform: 'uppercase', color: p.ink, whiteSpace: 'nowrap', display: 'flex', columnGap: '0.2em' }}>
          {p.name.split(' ').map((word, i) => {
            const k = prog(frame, T.beats(2) - 8 + i * 7, 30, ease.out);
            return (
              <span key={i} style={{ display: 'inline-block', overflow: 'hidden' }}>
                <span style={{ display: 'inline-block', translate: `0 ${(1 - k) * 104}%` }}>{word}</span>
              </span>
            );
          })}
        </div>
        <div style={{ position: 'absolute', left: inset + 2, right: 24, top: 24 + nameSize, height: lineSize * 1.34, overflow: 'hidden', fontFamily: FONTS.outfit, fontWeight: 500, fontSize: lineSize, lineHeight: 1.3, color: p.ink }}>
          {[{ s: p.role, k: roleIn * (1 - swap), y: (1 - roleIn) * 44 - swap * lineSize * 1.3 }, { s: p.plug, k: swap, y: (1 - swap) * lineSize * 1.3 }].map(
            (l, i) => l.s && <div key={i} style={{ position: 'absolute', left: 0, top: 0, whiteSpace: 'nowrap', opacity: clamp(l.k * 1.6 - 0.2), translate: `0 ${l.y}px` }}>{l.s}</div>,
          )}
        </div>
        {/* The line carries on along the foot of the sign */}
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: bar * 2 }}>
          {[p.flow, p.back].map((c, i) => (
            <div key={i} style={{ position: 'absolute', left: 0, right: 0, top: i * bar, height: bar, background: shade(p.cold, -0.45) }}>
              <div style={{ position: 'absolute', inset: 0, background: c, transformOrigin: '0 50%', scale: `${clamp((lit - i * 0.12) / (1 - i * 0.12))} 1` }} />
            </div>
          ))}
          {frame > T.beats(4) && frame < OUT + 20 && (
            <div style={{ position: 'absolute', top: 0, left: `${mix(-16, 104, pulse)}%`, width: '12%', height: bar, background: `linear-gradient(90deg, transparent, ${shade(p.flow, 0.75)}, transparent)` }} />
          )}
        </div>
      </div>

      <svg width={W} height={H} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
        {pipes > 0.004 && (
          <>
            {pipe(back, p.back)}
            {pipe(flow, p.flow)}
            {pipes > 0.5 && (
              <>
                <Collar line={back} u={0.45} w={w} color={heat > 0.45 ? p.back : p.cold} />
                <Collar line={flow} u={0.45} w={w} color={heat > 0.45 ? p.flow : p.cold} />
              </>
            )}
            {/* Beads of heat on their way to the sign */}
            {heat >= 1 && pipes > 0.98 &&
              [0, 1, 2].map((i) => {
                const u = ((frame / 48 + i / 3) % 1) * 0.92;
                const a = at(flow, u);
                const b = at(flow, Math.min(1, u + 30 / flowLen));
                return <line key={i} x1={a.x - 3} y1={a.y - 3} x2={b.x - 3} y2={b.y - 3} stroke={shade(p.flow, 0.8)} strokeWidth={7} strokeLinecap="round" />;
              })}
          </>
        )}
        {/* The stop: a white capsule over both pipes, or the headshot disc */}
        <g transform={`translate(${X} ${mid}) scale(${Math.max(0.0001, stop * (1 + (hit + swapHit * 0.5) * 0.09))})`}>
          {hit > 0 && <circle r={(pic ? 150 : 110) + (1 - hit) * 90} fill="none" stroke={p.flow} strokeWidth={14 * hit} opacity={hit} />}
          {pic ? (
            <>
              <circle r="150" fill={p.disc} stroke={edge} strokeWidth="12" />
              <clipPath id="lt-face">
                <circle r="131" />
              </clipPath>
              <image href={p.headshot} x="-131" y="-131" width="262" height="262" preserveAspectRatio="xMidYMid slice" clipPath="url(#lt-face)" />
            </>
          ) : (
            <>
              <rect x="-34" y="-92" width="68" height="184" rx="34" fill={p.disc} stroke={edge} strokeWidth="13" />
              <circle cy="0" r="13" fill={heat >= 1 ? p.flow : p.cold} />
            </>
          )}
        </g>
      </svg>
      {p.stage !== 'plain' && !p.footage && <Grain opacity={0.14} frame={frame} />}
    </AbsoluteFill>
  );
}
