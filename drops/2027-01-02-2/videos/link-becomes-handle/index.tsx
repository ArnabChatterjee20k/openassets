import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { FONTS } from '@/lib/fonts';
import { color, font, image, text } from '@/lib/params';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Grain, clamp, displayFace, ease, hexA, keys, mix, prog, shade, tempo } from '@/kit';
import { BillApp, Hook, ListApp, Pot, RotaApp, SHAPES, WheelApp, handlePoints, screenOf, type Look, type PotShape } from './pot';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Link Becomes Handle',
  category: 'launch',
  description: 'Launch film for stories: a web address is typed, bends into a handle and a small clay computer swings in underneath it. It builds the app you asked for, joins a rail of others, and the product name lands.',
  tags: ['launch', 'product', 'small apps', 'share', 'story', 'vertical', 'terracotta'],
};

// 60 fps on a 120 BPM grid: 1 beat = 30 frames, 1 bar = 120. 12 s = 6 bars.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1080, height: 1920, fps: FPS, durationInFrames: T.bars(6) };

export const schema = z.object({
  link: text('Link').default('pipkin.example/new'),
  line1: text('Line 1').default('Open a link.'),
  line2: text('Line 2').default('Say what you need.'),
  line3: text('Line 3').default('It builds the app.'),
  line4: text('Line 4').default('Now hand it over.'),
  request: text('Typed request').default('a rota for the van, please'),
  app: text('App name').default('Van Rota'),
  row1: text('Row 1 (day, name)').default('Thu, Theo'),
  row2: text('Row 2 (day, name)').default('Fri, Ana'),
  row3: text('Row 3 (day, name)').default('Sat, Mrs Obi'),
  tag: text('Tag on the handle').default('for the street'),
  screenshot: image('Your app (replaces the rota)').default(''),
  product: text('Product name').default('Pipkin'),
  tagline: text('Tagline').default('A small computer in a link.'),
  date: text('Date or call to action').default('Opens Tuesday 19 January'),
  font: font('Headline font').default('fraunces'),
  wall: color('Wall').default('#F1E4D3'),
  ink: color('Text').default('#3B1F14'),
  clay: color('Clay').default('#C8553D'),
  clay2: color('Second clay').default('#E0A24A'),
  glaze: color('Glaze').default('#4F6D58'),
  live: color('Screen light').default('#F2A541'),
  paper: color('Paper').default('#FFF6E8'),
});

const shot = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 248 168"><rect width="248" height="168" fill="#CFE0D6"/><path d="M0 104C50 84 84 120 130 100S214 78 248 96V168H0Z" fill="#8FB39A"/><path d="M0 132C60 116 100 146 160 128S226 120 248 126V168H0Z" fill="#4F6D58"/><path d="M36 96C70 60 120 112 158 66S204 44 216 40" fill="none" stroke="#FFF6E8" stroke-width="6" stroke-dasharray="2 12" stroke-linecap="round"/><path d="M216 44C200 24 206 8 216 8S232 24 216 44Z" fill="#C8553D"/><circle cx="216" cy="21" r="5" fill="#FFF6E8"/><circle cx="36" cy="96" r="9" fill="#F2A541"/></svg>`,
)}`;

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'your-screenshot': {
    screenshot: shot, request: 'dog walks near us, with mud levels', app: 'Mud Map', tag: 'for dog people', line3: 'It draws the map.',
    wall: '#4F6D58', ink: '#FFF6E8', clay: '#D9694F', clay2: '#F2A541', glaze: '#F1E4D3',
  },
  frost: {
    wall: '#E9EEF1', ink: '#17242E', clay: '#2F6F8F', clay2: '#E4572E', glaze: '#A7C4D4', live: '#FFB38A', paper: '#FFFFFF', font: 'bricolage',
    request: 'who is reading with whom', app: 'Reading Pairs', row1: 'Mon, Idris + Mae', row2: 'Tue, Lena + Sol', row3: 'Wed, Kofi + Bea', tag: 'for Year 5', date: 'Free for schools this term',
  },
  cola: {
    wall: '#2A0A10', ink: '#FFE8E0', clay: '#E3173E', clay2: '#F7B32B', glaze: '#F5C6AA', live: '#F7B32B', font: 'gloock',
    request: 'who is on the door tonight', app: 'Door List', row1: '8 pm, Jo', row2: '9 pm, Wren', row3: '10 pm, Dev', tag: 'for the band', date: 'Out today, three free',
  },
};

type P = z.infer<typeof schema>;

const N = 41;
const HANDLE = handlePoints(SHAPES.classic, N);
const TYPE = [14, 74] as const; // address typed in
const BEND = T.beats(3) + 12; // key pressed, the bar starts to bend
const LAND = T.beats(5); // computer meets its handle
const ASK = T.beats(6);
const BUILD = T.bars(2);
const BACK = T.bars(3); // camera pulls back to the rail
const END = T.bars(4) + T.beats(2);

/** A swing that starts at `at` and dies away. */
const swing = (frame: number, at: number, amp: number, rate = 5.4, damp = 1.25) => {
  const t = (frame - at) / FPS;
  return t < 0 ? 0 : amp * Math.exp(-t * damp) * Math.sin(t * rate);
};
const pair = (s: string): [string, string] => {
  const i = s.indexOf(',');
  return i < 0 ? [s, ''] : [s.slice(0, i).trim(), s.slice(i + 1).trim()];
};

/** Headline that rises word by word and leaves upward. */
function Caption({ frame, start, stop, children, p }: { frame: number; start: number; stop: number; children: string; p: P }) {
  if (frame < start - 2 || frame > stop + 20) return null;
  const size = Math.min(154, 2600 / Math.max(13, children.length));
  return (
    <div style={{ position: 'absolute', left: 84, width: 760, top: 132, ...displayFace(p.font), fontSize: size, lineHeight: 0.98, letterSpacing: '-0.035em', color: p.ink, display: 'flex', flexWrap: 'wrap', columnGap: '0.24em' }}>
      {children.split(' ').map((w, i) => {
        const a = prog(frame, start + i * 5, 24, ease.out);
        const b = prog(frame, stop + i * 2, 14, ease.in);
        return (
          <span key={i} style={{ display: 'inline-block', overflow: 'hidden', paddingBottom: '0.16em', marginBottom: '-0.1em' }}>
            <span style={{ display: 'inline-block', translate: `0 ${(1 - a) * 115 - b * 120}%` }}>{w}</span>
          </span>
        );
      })}
    </div>
  );
}

/** Five fat drops of glaze thrown out from a point. */
function Sparks({ frame, at, x, y, r, colors }: { frame: number; at: number; x: number; y: number; r: number; colors: string[] }) {
  const t = prog(frame, at, 30, ease.out);
  const gone = prog(frame, at + 12, 22, ease.in);
  if (frame < at || gone >= 1) return null;
  return (
    <g transform={`translate(${x} ${y})`}>
      {[-72, -36, 0, 36, 72].map((a, i) => (
        <rect key={a} x={-13} y={-r - t * 130 - 66 * (1 - gone)} width="26" height={Math.max(0, 76 * (1 - gone))} rx="13" fill={colors[i % colors.length]} transform={`rotate(${a})`} />
      ))}
    </g>
  );
}

export default function LinkBecomesHandle(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const dark = parseInt(p.wall.slice(1, 3), 16) < 130;
  const shape = SHAPES.classic;
  const look: Look = { clay: p.clay, glaze: p.glaze, screen: '#2E1710', paper: p.paper, live: p.live };
  const rail = dark ? shade(p.wall, 0.62) : p.ink;

  // ---- Camera: close on one computer, then back to the rail, then down for the name.
  const back = prog(frame, BACK - 6, 52, ease.inOut);
  const down = prog(frame, END - 8, 54, ease.inOut);
  const K = 2.3;
  const KR = 1.26;
  const RAIL1 = 560, RAIL2 = 1180;
  const hx = mix(W / 2, 304, back);
  const hy = mix(mix(880, 590, prog(frame, BEND, 40, ease.inOut)), RAIL1 + 38, back);
  const k = mix(K, KR, back);
  const push = 1 + 0.05 * prog(frame, LAND, BACK - LAND, ease.linear) * (1 - back);

  // ---- The address bar bends into the handle
  const typedN = Math.round(clamp((frame - TYPE[0]) / (TYPE[1] - TYPE[0])) * p.link.length);
  const bend = prog(frame, BEND, 34, ease.inOut);
  const barIn = prog(frame, 2, 24, ease.backOut);
  const press = keys(frame, [T.beats(3) - 6, T.beats(3), BEND], [0, 1, 0], ease.out);
  const line = HANDLE.map(([x, y], i): [number, number] => {
    const t = i / (N - 1);
    // Lift the middle first, so it bows before the ends turn down.
    const local = clamp(bend * 1.25 - Math.abs(t - 0.5) * 0.5 * (1 - bend));
    return [mix((t - 0.5) * 356, x, local), mix(0, y, local)];
  });
  const d = `M${line.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join('L')}`;
  const barW = mix(60, 32, bend);
  const inkNow = bend > 0.5 ? p.paper : '#2E1710';

  // ---- The computer arrives under it
  const rise = prog(frame, LAND - 34, 35, ease.inOutSoft);
  const landed = frame >= LAND;
  const tilt = swing(frame, LAND, 7) + swing(frame, BACK + 30, -6) + (landed ? Math.sin(frame / 31) * 0.8 : 0);
  const bump = keys(frame, [LAND, LAND + 5, LAND + 22], [0, 16, 0], [ease.out, ease.outSoft]);

  // ---- Its screen
  const s = screenOf(shape);
  const reqN = Math.round(clamp((frame - ASK) / 46) * p.request.length);
  const asked = 1 - prog(frame, BUILD - 8, 12, ease.in);
  const built = [0, 1, 2].reduce((sum, i) => sum + prog(frame, BUILD + i * T.beat, 20, ease.out), 0);
  const glow = Math.max(keys(frame, [LAND, LAND + 6, LAND + 34], [0, 0.8, 0], ease.out), keys(frame, [BUILD - 6, BUILD, BUILD + 20], [0, 0.55, 0], ease.out), keys(frame, [BUILD + T.beats(3) - 2, BUILD + T.beats(3) + 5, BUILD + T.beats(3) + 34], [0, 0.45, 0], ease.out));
  const reqSize = 29;
  const reqLines = p.request.slice(0, reqN).split(' ').reduce<string[]>((acc, w) => {
    const last = acc[acc.length - 1];
    if (last !== undefined && (last + ' ' + w).length <= 14) acc[acc.length - 1] = last + ' ' + w;
    else acc.push(w);
    return acc;
  }, []);

  // ---- The others, each arriving on a beat
  const others: { shape: PotShape; x: number; y: number; at: number; from: number; clay: string; glaze: string; k: number; app: 'bill' | 'wheel' | 'list' }[] = [
    { shape: SHAPES.tall, x: 822, y: RAIL1, at: BACK + T.beats(1) + 15, from: 1, clay: p.clay2, glaze: p.paper, k: 1.18, app: 'bill' },
    { shape: SHAPES.wide, x: 318, y: RAIL2, at: BACK + T.beats(2) + 15, from: -1, clay: p.glaze, glaze: p.clay, k: 1.22, app: 'wheel' },
    { shape: SHAPES.classic, x: 812, y: RAIL2, at: BACK + T.beats(3) + 15, from: 1, clay: dark ? shade(p.wall, 0.42) : p.paper, glaze: dark ? p.paper : p.glaze, k: 1.16, app: 'list' },
  ];
  const world = `translate(0 ${down * 480})`;
  const sunX = frame * 0.35;
  const outro = prog(frame, video.durationInFrames - 14, 14, ease.in);

  const Rail = ({ y, t }: { y: number; t: number }) => (
    <g transform={`translate(${(t - 1) * 1300} ${y})`}>
      <rect x="-80" y="26" width={W + 160} height="16" fill={shade(p.wall, -0.5)} opacity="0.3" filter="url(#lh-edge)" />
      <rect x="-80" y="-11" width={W + 160} height="22" rx="11" fill={rail} />
      <rect x="-80" y="-7" width={W + 160} height="6" rx="3" fill={shade(rail, 0.45)} />
    </g>
  );
  const shadowOf = (sh: PotShape, op: number) => (
    <g opacity={op} filter="url(#lh-soft)">
      <rect x={-sh.w / 2} y={sh.drop} width={sh.w} height={sh.h + 20} rx={sh.r} fill={shade(p.wall, -0.72)} />
    </g>
  );

  return (
    <AbsoluteFill style={{ backgroundColor: p.wall, overflow: 'hidden' }}>
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <radialGradient id="lh-sun" cx="0.7" cy="0.3" r="0.85">
            <stop offset="0" stopColor={shade(p.wall, dark ? 0.16 : 0.5)} />
            <stop offset="0.6" stopColor={p.wall} />
            <stop offset="1" stopColor={shade(p.wall, -0.15)} />
          </radialGradient>
          <filter id="lh-soft" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="16" />
          </filter>
          <filter id="lh-edge" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="9" />
          </filter>
        </defs>
        <rect width={W} height={H} fill="url(#lh-sun)" />
        {/* Window light crossing the plaster */}
        <g fill="#FFFFFF" opacity={dark ? 0.07 : 0.38} filter="url(#lh-edge)" transform={`translate(${260 + sunX} ${180 + down * 200}) skewX(-20)`}>
          {[0, 1].map((i) => [0, 1, 2].map((j) => <rect key={`${i}${j}`} x={i * 420} y={j * 500} width="380" height="460" />))}
        </g>

        <g transform={world}>
          {/* Hooks sit behind the handles, the rails in front of the hooks */}
          {others.map((o, i) => {
            const t = prog(frame, o.at - 24, 34, ease.outSoft);
            return t > 0 ? (
              <g key={i} transform={`translate(${o.x + (1 - t) * o.from * 900} ${o.y + 38}) scale(${o.k})`}>
                <Hook part="back" rail={38 / o.k} c={shade(rail, 0.1)} />
              </g>
            ) : null;
          })}
          {back > 0.5 && (
            <g transform={`translate(${hx} ${hy}) scale(${k})`} opacity={clamp((back - 0.5) * 6)}>
              <Hook part="back" rail={38 / k} c={shade(rail, 0.1)} />
            </g>
          )}
          <Rail y={RAIL1} t={prog(frame, BACK + 4, 40, ease.out)} />
          <Rail y={RAIL2} t={prog(frame, BACK + T.beats(1) + 10, 40, ease.out)} />

          {others.map((o, i) => {
            const t = prog(frame, o.at - 24, 34, ease.outSoft);
            if (t <= 0) return null;
            const l: Look = { ...look, clay: o.clay, glaze: o.glaze };
            const sc = screenOf(o.shape);
            const a = swing(frame, o.at - 6, o.from * -11, 5.8, 1.1) + (1 - t) * o.from * -10 + Math.sin(frame / 29 + i * 2) * 0.9;
            return (
              <g key={i} transform={`translate(${o.x + (1 - t) * o.from * 900} ${o.y + 38})`}>
                <g transform={`translate(34 42) rotate(${a}) scale(${o.k})`}>{shadowOf(o.shape, dark ? 0.5 : 0.32)}</g>
                <g transform={`scale(${o.k})`}>
                  <g transform={`rotate(${a})`}>
                    <Pot id={`lh${i}`} shape={o.shape} look={l}>
                      {o.app === 'bill' && <BillApp {...sc} look={l} amount="$18.50" note="each" paid={frame > o.at + 90 ? 4 : 3} />}
                      {o.app === 'wheel' && <WheelApp {...sc} look={l} spin={-40 + 410 * prog(frame, o.at - 10, 110, ease.out)} />}
                      {o.app === 'list' && <ListApp {...sc} look={l} title="Sunday Lunch" items={['Bread, Ana', 'Fish, Theo', 'Pudding']} done={frame > o.at + 70 ? 3 : frame > o.at + 24 ? 2 : 1} />}
                    </Pot>
                  </g>
                  <Hook part="front" rail={0} c={shade(rail, 0.1)} />
                </g>
              </g>
            );
          })}

          {/* The hero */}
          <g transform={`translate(${hx} ${hy + bump}) scale(${k * push})`}>
            <g transform={`translate(${34 / k} ${44 / k}) rotate(${tilt})`}>{(landed || rise > 0.02) && <g transform={`translate(0 ${(1 - rise) * 620})`}>{shadowOf(shape, dark ? 0.5 : 0.32)}</g>}</g>
            <g transform={`rotate(${tilt})`}>
              {/* Address bar, on its way to being a handle; the lugs close over its ends */}
              {!landed && (
                <g fill="none" strokeLinecap="round" strokeLinejoin="round" transform={`scale(${barIn * (1 - press * 0.04)})`}>
                  <path d={d} stroke={bend > 0.02 ? shade(p.clay, -0.24) : p.clay} strokeWidth={barW + mix(6, 0, bend)} transform="translate(0 1.5)" />
                  <path d={d} stroke={mixHex(p.paper, p.clay, clamp(bend * 2.2))} strokeWidth={mix(barW - 2, 26, bend)} transform="translate(0 -0.5)" />
                  <path id="lh-bar" d={d} />
                  <text fontFamily={FONTS.outfit} fontWeight="800" fontSize={mix(Math.min(33, 590 / p.link.length), Math.min(19, 380 / p.link.length), bend)} fill={inkNow} textAnchor="middle" dy="0.34em">
                    <textPath href="#lh-bar" startOffset="50%">{p.link.slice(0, typedN) + (bend === 0 && Math.floor(frame / 12) % 2 === 0 ? '|' : bend === 0 ? '\u2009' : '')}</textPath>
                  </text>
                </g>
              )}
              <g transform={`translate(0 ${landed ? 0 : (1 - rise) * 620})`} display={landed || rise > 0.02 ? undefined : 'none'}>
                <Pot id="hero" shape={shape} look={look} handle={landed} link={landed ? p.link : undefined} glow={glow} tag={p.tag} tagTilt={swing(frame, BACK + 20, 16, 7)} tagIn={prog(frame, BACK + 20, 24, ease.backOut)}>
                  {frame < BUILD + 6 && landed && (
                    <g opacity={asked}>
                      {reqN === 0 ? null : reqLines.map((t, i) => (
                        <text key={i} x="22" y={46 + i * 36} fontFamily={FONTS.outfit} fontWeight="500" fontSize={reqSize} fill={look.paper}>{t}</text>
                      ))}
                      <rect x={reqN ? 26 + (reqLines[reqLines.length - 1]?.length ?? 0) * reqSize * 0.495 : 22} y={reqN ? 22 + (reqLines.length - 1) * 36 : 22} width="13" height="30" rx="3" fill={p.live} opacity={reqN >= p.request.length && Math.floor(frame / 12) % 2 ? 0.2 : 1} />
                    </g>
                  )}
                  {frame >= BUILD &&
                    (p.screenshot ? (
                      <g>
                        <image href={p.screenshot} width={s.w} height={s.h} preserveAspectRatio="xMidYMid slice" style={{ clipPath: `inset(0 0 ${(1 - prog(frame, BUILD, 60, ease.inOut)) * 100}% 0)` }} />
                        <rect x="0" y={prog(frame, BUILD, 60, ease.inOut) * s.h - 3} width={s.w} height="6" fill={p.live} opacity={1 - prog(frame, BUILD + 50, 12)} />
                      </g>
                    ) : (
                      <RotaApp {...s} look={look} title={p.app} rows={[pair(p.row1), pair(p.row2), pair(p.row3)]} built={built} now={frame >= BUILD + T.beats(3) ? 1 : -1} />
                    ))}
                </Pot>
              </g>
            </g>
            {back > 0.9 && <Hook part="front" rail={0} c={shade(rail, 0.1)} />}
          </g>
        </g>
        <Sparks frame={frame} at={LAND} x={W / 2} y={590 + 90} r={170} colors={[p.live, p.glaze, p.live]} />
        <Sparks frame={frame} at={BUILD + T.beats(3)} x={W / 2} y={590 + 90} r={170} colors={[p.glaze, p.live, p.glaze]} />
      </svg>

      <Caption frame={frame} start={6} stop={LAND - 18} p={p}>{p.line1}</Caption>
      <Caption frame={frame} start={LAND} stop={BUILD - 18} p={p}>{p.line2}</Caption>
      <Caption frame={frame} start={BUILD} stop={BACK - 16} p={p}>{p.line3}</Caption>
      <Caption frame={frame} start={BACK + 6} stop={END - 16} p={p}>{p.line4}</Caption>

      {/* Name */}
      {frame > END - 4 && (
        <AbsoluteFill style={{ color: p.ink }}>
          <div style={{ position: 'absolute', left: 76, top: 196, ...displayFace(p.font), fontSize: Math.min(330, 1680 / Math.max(5, p.product.length)), lineHeight: 1, letterSpacing: '-0.05em', color: dark ? p.live : p.clay, display: 'flex', whiteSpace: 'pre' }}>
            {[...p.product].map((ch, i) => {
              const a = prog(frame, END + i * 3, 34, ease.backOut);
              return (
                <span key={i} style={{ display: 'inline-block', translate: `0 ${(1 - a) * -420}px`, rotate: `${(1 - a) * (i % 2 ? 14 : -14)}deg`, transformOrigin: '50% 0' }}>{ch}</span>
              );
            })}
          </div>
          <div style={{ position: 'absolute', left: 88, width: 900, top: 560, fontFamily: FONTS.outfit, fontWeight: 500, fontSize: Math.min(66, 1740 / p.tagline.length), lineHeight: 1.15, opacity: prog(frame, END + 26, 20), translate: `0 ${(1 - prog(frame, END + 26, 30)) * 34}px` }}>{p.tagline}</div>
          <div style={{ position: 'absolute', left: 88, top: 690, scale: String(prog(frame, END + T.beats(2), 26, ease.backOut)), rotate: `${-2 + swing(frame, END + T.beats(2), 3, 8)}deg`, transformOrigin: '0 50%', background: p.paper, color: '#2E1710', fontFamily: FONTS.caveat, fontWeight: 700, fontSize: Math.min(82, 2000 / p.date.length), lineHeight: 1, padding: '20px 44px 24px 74px', borderRadius: 14, boxShadow: `8px 12px 0 ${hexA('#2E1710', 0.18)}`, whiteSpace: 'nowrap' }}>
            <span style={{ position: 'absolute', left: 28, top: '50%', width: 22, height: 22, marginTop: -11, borderRadius: '50%', background: dark ? p.wall : p.ink }} />
            {p.date}
          </div>
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{ backgroundColor: p.wall, opacity: outro }} />
      <Grain opacity={dark ? 0.14 : 0.2} frame={frame} />
    </AbsoluteFill>
  );
}

function mixHex(a: string, b: string, t: number) {
  const ch = (h: string, i: number) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);
  return `#${[0, 1, 2].map((i) => Math.round(mix(ch(a, i), ch(b, i), t)).toString(16).padStart(2, '0')).join('')}`;
}
