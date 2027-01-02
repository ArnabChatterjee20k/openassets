import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { FONTS } from '@/lib/fonts';
import { color, font, image, select, text } from '@/lib/params';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Grain, clamp, displayFace, ease, hexA, keys, mix, prog, shade, tempo } from '@/kit';
import { Hook, Pot, RotaApp, SHAPES, screenOf, type Look } from './pot';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Maker Lower Third',
  category: 'lower-third',
  description: 'Name strap for demo streams and maker interviews: a small clay computer slides in along a rail, swings to a stop, and a slab with the name slides out from behind it. The second line swaps to the app they made.',
  tags: ['lower third', 'name tag', 'maker', 'demo', 'stream', 'interview', 'small apps'],
};

// 60 fps on a 120 BPM grid: 1 beat = 30 frames. 8 s = 4 bars.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1920, height: 1080, fps: FPS, durationInFrames: T.bars(4) };

export const schema = z.object({
  name: text('Name').default('Nadia Ferro'),
  role: text('Role').default('Runs the van share on Elm Street'),
  plug: text('Second line (empty to skip)').default('pipkin.example/van-rota'),
  greeting: text('First thing on screen').default('hello'),
  app: text('App name on screen').default('Van Rota'),
  headshot: image('Headshot (replaces the screen)').default(''),
  footage: image('Background still (optional)').default(''),
  stage: select(['kitchen', 'empty kitchen', 'plain'], 'Background').default('kitchen'),
  plain: color('Plain background (for keying)').default('#00B140'),
  font: font('Name font').default('fraunces'),
  slab: color('Slab').default('#FFF6E8'),
  ink: color('Text').default('#3B1F14'),
  clay: color('Computer').default('#C8553D'),
  glaze: color('Glaze').default('#4F6D58'),
  live: color('Screen light').default('#F2A541'),
  rail: color('Rail').default('#3B1F14'),
});

const portrait = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 170"><rect width="240" height="170" fill="#8FB39A"/><path d="M0 0H84V170H0Z" fill="#7DA389"/><path d="M34 170C40 134 82 126 120 126S200 134 206 170Z" fill="#E4572E"/><path d="M102 104H138V132C130 144 110 144 102 132Z" fill="#B97A55"/><path d="M84 74C84 42 100 32 120 32S156 42 156 74C156 104 140 120 120 120S84 104 84 74Z" fill="#D69A73"/><path d="M78 78C66 34 92 16 122 16S172 34 162 78C158 60 152 50 142 46C124 56 100 54 90 52C84 58 80 66 78 78Z" fill="#E8E2D8"/><circle cx="106" cy="78" r="4" fill="#2A1A12"/><circle cx="134" cy="78" r="4" fill="#2A1A12"/><path d="M107 98C114 106 126 106 133 98" fill="none" stroke="#7A3F2A" stroke-width="4" stroke-linecap="round"/></svg>`,
)}`;

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'with-headshot': { headshot: portrait, stage: 'empty kitchen', name: 'Theo Marsh', role: 'Made the allotment water rota', plug: 'pipkin.example/whose-water', clay: '#4F7F74', glaze: '#F1E4D3' },
  frost: { stage: 'empty kitchen', slab: '#17242E', ink: '#E9EEF1', clay: '#2F6F8F', glaze: '#A7C4D4', live: '#FF9B73', rail: '#17242E', font: 'bricolage', name: 'Priya Raman', role: 'Teaches Year 5, codes on Sundays', plug: 'pipkin.example/reading-buddies', app: 'Reading Buddies' },
  cola: { slab: '#2A0A10', ink: '#FFE8E0', clay: '#E3173E', glaze: '#F5C6AA', live: '#F7B32B', rail: '#2A0A10', font: 'gloock', name: 'Jo Adeyemi', role: 'Host, Show and Tell', plug: 'Next one: Thursday 28 January, 6 pm', app: 'Guest List' },
  'key-colour': { stage: 'plain' },
};

type P = z.infer<typeof schema>;

/** Stand-in for real footage: a maker at a kitchen table, cut from flat shapes. */
function Kitchen({ frame, guest }: { frame: number; guest: boolean }) {
  const breathe = Math.sin(frame / 48) * 4;
  const nod = Math.sin(frame / 57 + 1) * 1.6;
  const jar = (x: number, y: number, w: number, h: number, c: string) => (
    <g key={x + y}>
      <rect x={x} y={y - h} width={w} height={h} rx={w * 0.26} fill={c} />
      <rect x={x + w * 0.16} y={y - h - 16} width={w * 0.68} height="26" rx="10" fill={shade(c, -0.25)} />
      <rect x={x + w * 0.16} y={y - h * 0.82} width={w * 0.14} height={h * 0.55} rx={w * 0.07} fill="#FFFFFF" opacity="0.25" />
    </g>
  );
  return (
    <svg viewBox="0 0 1920 1080" width="1920" height="1080" style={{ position: 'absolute', inset: 0 }}>
      <defs>
        <radialGradient id="kt-day" cx="0.16" cy="0.3" r="0.9">
          <stop offset="0" stopColor="#FFF1D6" stopOpacity="0.95" />
          <stop offset="1" stopColor="#FFF1D6" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="kt-foot" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2E1710" stopOpacity="0" />
          <stop offset="1" stopColor="#2E1710" stopOpacity="0.5" />
        </linearGradient>
        <filter id="kt-dof" x="-5%" y="-5%" width="110%" height="110%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
      </defs>
      <g filter="url(#kt-dof)">
        <rect width="1920" height="1080" fill="#CDB497" />
        {/* Window with a tree outside */}
        <rect x="120" y="70" width="520" height="560" rx="14" fill="#F6EAD6" />
        <rect x="150" y="100" width="222" height="500" fill="#CFE0D6" />
        <rect x="388" y="100" width="222" height="500" fill="#CFE0D6" />
        <path d="M150 600V420C210 360 270 400 372 340V600Z" fill="#8FB39A" />
        <path d="M388 600V350C450 300 520 380 610 330V600Z" fill="#7DA389" />
        <rect x="100" y="620" width="560" height="34" rx="10" fill="#FFF6E8" />
        {jar(220, 622, 78, 96, '#C8553D')}
        <path d="M259 510C220 440 236 400 258 372C286 410 300 450 259 510ZM259 512C300 470 330 462 352 466C344 500 310 520 259 512Z" fill="#4F6D58" />
        {/* Shelves of crockery */}
        {[330, 600].map((y) => (
          <rect key={y} x="800" y={y} width="1180" height="26" fill="#8A5A3C" />
        ))}
        {jar(840, 330, 110, 130, '#E0A24A')}
        {jar(970, 330, 84, 90, '#F6EAD6')}
        {jar(1080, 330, 120, 160, '#4F6D58')}
        {jar(1690, 330, 130, 130, '#C8553D')}
        {jar(1840, 330, 90, 170, '#F6EAD6')}
        {jar(830, 600, 130, 110, '#F6EAD6')}
        {jar(980, 600, 90, 150, '#C8553D')}
        {jar(1760, 600, 140, 120, '#8FB39A')}
        <rect y="860" width="1920" height="220" fill="#9A6A48" />
        <rect y="860" width="1920" height="16" fill="#B5815B" />
        <rect width="1920" height="1080" fill="url(#kt-day)" opacity={0.8 + 0.06 * Math.sin(frame / 35)} />
      </g>
      <g transform={`translate(1400 ${breathe})`} display={guest ? undefined : 'none'}>
        {/* Hair behind, shirt, apron */}
        <path d="M-176 640C-230 380-150 250 0 250S230 380 176 640C120 720-120 720-176 640Z" fill="#3A211A" />
        <path d="M-370 1120C-366 850-210 764 0 764S366 850 370 1120Z" fill="#F2E3CC" />
        <path d="M0 764C210 764 366 850 370 1120H0Z" fill="#E4D0B3" />
        <path d="M-62 650H62V780C38 826-38 826-62 780Z" fill="#B97A55" />
        <path d="M-170 800L-128 782V910H128V782L170 800L196 1120H-196Z" fill="#4F6D58" />
        <path d="M0 910H128V782L170 800L196 1120H0Z" fill="#456150" />
        <rect x="-70" y="970" width="140" height="120" rx="14" fill="#3C5546" />
        <g transform={`rotate(${nod} 0 700)`}>
          <path d="M-126 520C-130 420-74 372 0 372S130 420 126 520C124 644 64 724 0 724S-124 644-126 520Z" fill="#D69A73" />
          <path d="M0 372C74 372 130 420 126 520C124 644 64 724 0 724Z" fill="#C98B64" />
          <path d="M-142 540C-168 360-90 290 6 290S172 372 142 540C134 470 112 428 66 404C10 452-70 452-104 440C-128 466-138 500-142 540Z" fill="#4A2B20" />
          <path d="M-90 494C-76 476-50 472-32 478M32 478C50 472 76 476 90 494" fill="none" stroke="#3A211A" strokeWidth="10" strokeLinecap="round" />
          {[-58, 58].map((x) => (
            <ellipse key={x} cx={x} cy={528} rx="9" ry={frame % 200 > 193 ? 1.5 : 12} fill="#2A1A12" />
          ))}
          <path d="M-2 534C-10 560-18 574-12 584C-4 592 8 590 14 584" fill="none" stroke="#A8694A" strokeWidth="8" strokeLinecap="round" />
          <path d={`M-48 624C-24 636 24 636 48 624C34 ${668 + Math.sin(frame / 8) * 7} -34 ${668 + Math.sin(frame / 8) * 7} -48 624Z`} fill="#7A2F22" />
          <path d="M-36 631C-16 638 16 638 36 631C28 645 -28 645 -36 631Z" fill="#FFF6E8" />
          {[-132, 132].map((x) => (
            <circle key={x} cx={x} cy={622} r="17" fill="#F2A541" />
          ))}
        </g>
      </g>
      <rect y="560" width="1920" height="520" fill="url(#kt-foot)" />
    </svg>
  );
}

export default function MakerLowerThird(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const OUT = T.bars(3) + T.beats(1);
  const SWAP = T.bars(2);

  // Rail, then the computer rides in along it and brakes: the swing is what is left of its speed.
  const railIn = prog(frame, 0, 26, ease.out) * (1 - prog(frame, OUT + 40, 30, ease.in));
  const ride = prog(frame, 8, 46, ease.outSoft);
  const leave = prog(frame, OUT + 22, 34, ease.in);
  const shape = SHAPES.classic;
  const k = 0.9;
  const potX = mix(mix(-330, 268, ride), -360, leave);
  const railY = H - 504;
  const hookY = railY + 30;
  const since = (frame - 30) / FPS;
  const swing = since > 0 ? Math.exp(-since * 1.5) * Math.cos(since * 6.2) * -15 : mix(0, -15, prog(frame, 8, 22, ease.inOut));
  const kick = frame > SWAP ? Math.exp(-((frame - SWAP) / FPS) * 2.2) * Math.sin(((frame - SWAP) / FPS) * 7) * 6 : 0;
  const idle = Math.sin(frame / 34) * 0.9;
  const tilt = swing + kick + idle + leave * 16;

  const slab = prog(frame, T.beats(2), 34, ease.inOutSoft) * (1 - prog(frame, OUT, 28, ease.inOut));
  const swap = p.plug ? prog(frame, SWAP, 30, ease.inOut) : 0;
  const roleIn = prog(frame, T.beats(4), 28, ease.out);
  const on = prog(frame, T.beats(2), 16, ease.out);
  const flash = Math.max(keys(frame, [T.beats(2), T.beats(2) + 6, T.beats(2) + 30], [0, 0.55, 0], ease.out), p.plug ? keys(frame, [SWAP + 6, SWAP + 14, SWAP + 40], [0, 0.5, 0], ease.out) : 0);

  const nameSize = p.name.length > 17 ? 100 : 128;
  const lineSize = 50;
  const slabX = 268;
  const inset = 196;
  const textW = Math.max(p.name.length * nameSize * 0.57, Math.max(p.role.length, p.plug.length) * lineSize * 0.53);
  const slabW = Math.min(W - slabX - 90, inset + textW + 76);
  const slabH = 262;
  const slabY = hookY + k * (shape.drop + shape.h / 2) - slabH / 2 + 4;

  const look: Look = { clay: p.clay, glaze: p.glaze, screen: '#2E1710', paper: '#FFF6E8', live: p.live };
  const s = screenOf(shape);
  const isUrl = p.plug.includes('/') && !p.plug.includes(' ');
  const edge = shade(p.slab, parseInt(p.slab.slice(1, 3), 16) > 130 ? -0.24 : 0.2);

  return (
    <AbsoluteFill style={{ backgroundColor: p.stage === 'plain' && !p.footage ? p.plain : '#CDB497', overflow: 'hidden' }}>
      {p.footage ? <Img src={p.footage} style={{ position: 'absolute', inset: 0, width: W, height: H, objectFit: 'cover' }} /> : p.stage !== 'plain' ? <Kitchen frame={frame} guest={p.stage === 'kitchen'} /> : null}

      {/* Slab, sliding out from behind the computer */}
      <div style={{ position: 'absolute', left: slabX, top: slabY, width: slabW, height: slabH + 14, overflow: 'hidden', visibility: slab > 0.01 ? 'visible' : 'hidden' }}>
        <div style={{ position: 'absolute', inset: '0 0 14px 0', translate: `${(slab - 1) * 100}% 0`, background: p.slab, borderRadius: '0 62px 62px 0', boxShadow: `inset -3px -12px 0 ${edge}` }}>
          <div style={{ position: 'absolute', left: inset, top: 30, ...displayFace(p.font), fontSize: nameSize, lineHeight: 1.08, letterSpacing: '-0.03em', color: p.ink, whiteSpace: 'nowrap', display: 'flex', columnGap: '0.24em' }}>
            {p.name.split(' ').map((word, i) => {
              const a = prog(frame, T.beats(3) - 8 + i * 8, 26, ease.out);
              return (
                <span key={i} style={{ display: 'inline-block', overflow: 'hidden', paddingBottom: '0.1em', marginBottom: '-0.1em' }}>
                  <span style={{ display: 'inline-block', translate: `0 ${(1 - a) * 108}%` }}>{word}</span>
                </span>
              );
            })}
          </div>
          <div style={{ position: 'absolute', left: inset + 3, right: 30, top: 38 + nameSize * 1.08, height: lineSize * 1.42, overflow: 'hidden', fontFamily: FONTS.outfit, fontWeight: 500, fontSize: lineSize, lineHeight: 1.3, color: p.ink, whiteSpace: 'nowrap' }}>
            <div style={{ position: 'absolute', opacity: clamp(roleIn * 1.4) * (1 - swap), translate: `0 ${(1 - roleIn) * 46 - swap * 70}px` }}>{p.role}</div>
            {p.plug && (
              <div style={{ position: 'absolute', opacity: swap, translate: `0 ${(1 - swap) * 70}px`, fontWeight: isUrl ? 800 : 500 }}>
                {p.plug}
                {isUrl && <div style={{ position: 'absolute', left: 0, right: 0, bottom: 2, height: 6, borderRadius: 3, background: p.clay, transformOrigin: '0 50%', scale: `${prog(frame, SWAP + 22, 30, ease.inOutSoft)} 1` }} />}
              </div>
            )}
          </div>
        </div>
      </div>

      <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
        <g transform={`translate(${potX} ${hookY}) scale(${k})`}>
          <Hook part="back" rail={34} c={shade(p.rail, 0.12)} />
        </g>
        {/* Rail: comes in from the edge and stops past the computer */}
        <g transform={`translate(${(railIn - 1) * 700} 0)`}>
          <rect x="-60" y={railY + 16} width="640" height="14" rx="7" fill={hexA('#1A0D08', 0.25)} transform="translate(0 10)" />
          <rect x="-60" y={railY - 9} width="640" height="18" rx="9" fill={p.rail} />
          <rect x="-60" y={railY - 5} width="632" height="5" rx="2.5" fill={shade(p.rail, 0.45)} />
          <circle cx="584" cy={railY} r="17" fill={shade(p.rail, 0.1)} />
          <circle cx="579" cy={railY - 5} r="5" fill={shade(p.rail, 0.5)} />
        </g>
        <g transform={`translate(${potX} ${hookY}) scale(${k})`}>
          <g transform={`rotate(${tilt})`}>
            <Pot id="lt" look={look} shape={shape} glow={flash}>
              {p.headshot ? (
                <image href={p.headshot} width={s.w} height={s.h} preserveAspectRatio="xMidYMid slice" opacity={on} />
              ) : (
                <>
                  <g opacity={on * (1 - swap)}>
                    <text x={s.w / 2} y={s.h * 0.58} textAnchor="middle" fontFamily={FONTS.fraunces} fontWeight="900" fontSize={Math.min(78, (s.w * 1.55) / Math.max(3, p.greeting.length))} letterSpacing="-2" fill={p.live}>{p.greeting}</text>
                    <rect x={s.w / 2 - 24} y={s.h * 0.72} width="48" height="8" rx="4" fill={look.paper} opacity={Math.floor(frame / 15) % 2 ? 0.25 : 1} />
                  </g>
                  {swap > 0 && <RotaApp {...s} look={look} title={p.app} rows={[['Thu', 'Theo'], ['Fri', 'Ana'], ['Sat', 'Mrs Obi']]} built={clamp((frame - SWAP - 12) / 15, 0, 3)} now={frame > SWAP + T.beats(3) ? 2 : 1} />}
                </>
              )}
            </Pot>
          </g>
          <Hook part="front" rail={0} c={shade(p.rail, 0.12)} />
        </g>
      </svg>
      {p.stage !== 'plain' && !p.footage && <Grain opacity={0.14} frame={frame} />}
    </AbsoluteFill>
  );
}
