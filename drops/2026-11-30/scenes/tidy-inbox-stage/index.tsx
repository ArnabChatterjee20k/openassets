import type { ReactNode } from 'react';
import { z } from 'zod';
import { color, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, SceneConfig } from '@/lib/types';
import { IsoBox, IsoCylinder, IsoWindow, iso, pts, rand, shade, type P3 } from '@/kit';

export const meta: AssetMeta = {
  kind: 'scene',
  name: 'Tidy Inbox Stage',
  description:
    'Landing-page hero for a self-sorting mail app: a giant isometric phone stands on a Memphis terrazzo plinth. Mail tumbles out of a cloud of squiggles into it, gets scanned, and flies into four coloured trays while a little broom bot sweeps up. Once a loop an "inbox zero" badge pops with confetti.',
  tags: ['hero', 'isometric', 'email', 'memphis', 'animated svg', 'empty state'],
};

// Every SMIL duration divides this loop (6, 3, 2, 1.5, 1, 0.5 s).
export const scene: SceneConfig = { width: 1200, height: 900, loop: 6 };

export const schema = z.object({
  brand: text('Phone header').default('kempt'),
  badge: text('Badge').default('0'),
  sky: color('Wall top').default('#FFF6E9'),
  sky2: color('Wall bottom').default('#FFE3D3'),
  plinth: color('Plinth').default('#FFD7C4'),
  phone: color('Phone body').default('#2A2A44'),
  screen: color('Screen').default('#FFFDF8'),
  ink: color('Ink').default('#1A1A2E'),
  accent: color('Accent').default('#FF6F91'),
  accent2: color('Second').default('#00B3A4'),
  pop: color('Pop').default('#FFC93C'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  night: { sky: '#151528', sky2: '#2B2450', plinth: '#4A4470', phone: '#0E0E1A', screen: '#F4EFFF', ink: '#0B0B14' },
  riso: { sky: '#F4EFE6', sky2: '#EAE2D3', plinth: '#E6D9C2', phone: '#1F2A6B', ink: '#1F2A6B', accent: '#FF48B0', accent2: '#0078BF', pop: '#FFE800' },
  bauhaus: { sky: '#F2EBDD', sky2: '#E4D9C4', plinth: '#D9CDB4', phone: '#111111', ink: '#111111', accent: '#D9381E', accent2: '#1D4E9E', pop: '#F2B90F' },
  dusk: { sky: '#2B1B2E', sky2: '#6B3550', plinth: '#8A4A5C', phone: '#1E1220', screen: '#FFE9D6', ink: '#160C17', accent: '#FF8E5E', accent2: '#E5487A', pop: '#FFD27F' },
};

type P = z.infer<typeof schema>;

const U = 34;
const LOOP = scene.loop;
const OX = 541;
const OY = 345;
const C30 = Math.cos(Math.PI / 6);
const S = (p: P3) => iso(p, U);
const poly = (ps: P3[]) => pts(ps, U);
const spline = { calcMode: 'spline', keySplines: '0.45 0 0.55 1;0.45 0 0.55 1', keyTimes: '0;0.5;1' } as const;
const rep = { repeatCount: 'indefinite' } as const;

// Trays sit in a row along y in front of the phone.
const TRAY_X = 6.2;
const TRAY_W = 3;
const TRAY_D = 1.9;
const trayY = (i: number) => 0.4 + i * 2.35;
const TRAY_H = [1.0, 1.25, 0.9, 1.1];

/** A tiny envelope centred on (0,0) in screen space. */
function Env({ fill, ink, s = 1 }: { fill: string; ink: string; s?: number }) {
  return (
    <g transform={`scale(${s})`}>
      <rect x={-13} y={-9} width={26} height={18} rx={2.5} fill={fill} stroke={ink} strokeWidth={2} />
      <path d="M-12 -8 L0 1 L12 -8" fill="none" stroke={ink} strokeWidth={2} strokeLinejoin="round" />
    </g>
  );
}

function Shadow({ ps }: { ps: P3[] }) {
  return <polygon points={poly(ps)} fill="#1A1A2E" opacity="0.18" filter="url(#ts-blur)" />;
}

export default function TidyInboxStage(p: P) {
  const lanes = [p.accent, p.pop, p.accent2, shade(p.plinth, 0.35)];
  const laneNames = ['HUMANS', 'RECEIPTS', 'DIGEST', 'MUTED'];
  const ink = { stroke: p.ink, strokeWidth: 2 };
  const dark = parseInt(p.sky.slice(1, 3), 16) < 0x70;

  // Phone geometry: thin slab, screen on its +x face.
  const PX = 2;
  const PY = 2;
  const PW = 0.7;
  const PD = 5;
  const PH = 8;
  const SX = PX + PW + 0.01;

  const [srcX, srcY] = S([SX, 4.5, 6.3]);
  const [topX, topY] = S([PX + PW / 2, PY + PD / 2, PH]);
  const cloud: [number, number] = [-330, -228];

  const [bX, bY] = S([2.6, 1.6, PH + 0.9]); // badge
  const bot: P3 = [3.6, 8.7, 0];
  const [botX, botY] = S(bot);

  const confetti: ReactNode[] = [];
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2 + rand(i) * 0.3;
    const d = 70 + rand(i * 3.3) * 60;
    const dx = Math.cos(a) * d;
    const dy = Math.sin(a) * d * 0.8 - 20;
    confetti.push(
      <g key={i} opacity="0">
        <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.7;0.71;0.86;0.95;1" dur={`${LOOP}s`} {...rep} />
        <animateTransform attributeName="transform" type="translate" values={`0 0;0 0;${dx.toFixed(1)} ${dy.toFixed(1)};${(dx * 1.1).toFixed(1)} ${(dy + 40).toFixed(1)};${(dx * 1.1).toFixed(1)} ${(dy + 40).toFixed(1)}`} keyTimes="0;0.7;0.76;0.95;1" dur={`${LOOP}s`} {...rep} />
        {i % 3 === 0 ? (
          <circle r="5" fill={lanes[i % 4]} stroke={p.ink} strokeWidth="1.5" />
        ) : (
          <rect x={-7} y={-3} width={14} height={6} fill={lanes[i % 4]} stroke={p.ink} strokeWidth="1.5" transform={`rotate(${rand(i * 7) * 180})`} />
        )}
      </g>,
    );
  }

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">
      <defs>
        <linearGradient id="ts-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.sky} />
          <stop offset="1" stopColor={p.sky2} />
        </linearGradient>
        <pattern id="ts-dots" width="26" height="26" patternUnits="userSpaceOnUse">
          <circle cx="13" cy="13" r="1.8" fill={p.ink} opacity={dark ? 0.35 : 0.16} />
        </pattern>
        <radialGradient id="ts-ball" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor={shade(p.accent, 0.45)} />
          <stop offset="0.6" stopColor={p.accent} />
          <stop offset="1" stopColor={shade(p.accent, -0.25)} />
        </radialGradient>
        <radialGradient id="ts-glow">
          <stop offset="0" stopColor={p.pop} stopOpacity="0.55" />
          <stop offset="1" stopColor={p.pop} stopOpacity="0" />
        </radialGradient>
        <filter id="ts-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
      </defs>

      {/* ── Wall: gradient, dot grid, Memphis furniture ── */}
      <rect width="1200" height="900" fill="url(#ts-sky)" />
      <rect width="1200" height="900" fill="url(#ts-dots)" />
      <circle cx="1030" cy="150" r="96" fill={p.accent} stroke={p.ink} strokeWidth="5" />
      <circle cx="1030" cy="150" r="96" fill="none" stroke={p.ink} strokeWidth="3" strokeDasharray="4 12" transform="translate(16 14)" opacity="0.6" />
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;0 -10;0 0" dur="3s" {...rep} {...spline} />
        <path d="M80 640 q18 -22 36 0 t36 0 t36 0 t36 0" fill="none" stroke={p.accent2} strokeWidth="9" strokeLinecap="round" />
      </g>
      <g transform="translate(1110 520)">
        <g>
          <animateTransform attributeName="transform" type="rotate" values="0;360" dur={`${LOOP}s`} {...rep} />
          <polygon points="0,-30 26,16 -26,16" fill={p.pop} stroke={p.ink} strokeWidth="4" strokeLinejoin="round" />
        </g>
      </g>
      <g stroke={p.ink} strokeWidth="5" strokeLinecap="round">
        <line x1="900" y1="60" x2="924" y2="78" />
        <line x1="150" y1="780" x2="176" y2="772" />
        <line x1="1120" y1="760" x2="1140" y2="740" />
        <line x1="420" y1="40" x2="446" y2="46" stroke={p.accent2} />
      </g>

      <g transform={`translate(${OX} ${OY}) scale(1.12)`}>
        {/* ── Plinth with terrazzo top ── */}
        <IsoBox x={0} y={0} z={-1.1} w={14} d={10.4} h={1.1} color={p.plinth} u={U} ink={ink} />
        {Array.from({ length: 90 }, (_, i) => {
          const [x, y] = S([0.4 + rand(i * 2.7) * 13.2, 0.4 + rand(i * 5.3) * 9.6, 0]);
          const c = [p.accent, p.accent2, p.pop, p.ink][i % 4];
          return <ellipse key={i} cx={x} cy={y} rx={2.5 + rand(i) * 3} ry={1.6 + rand(i * 9) * 1.8} fill={c} opacity={i % 4 === 3 ? 0.35 : 0.7} transform={`rotate(${rand(i * 4) * 180} ${x} ${y})`} />;
        })}
        {/* zigzag trim along the plinth's front face */}
        <polyline points={poly(Array.from({ length: 29 }, (_, i): P3 => [i * 0.5, 10.4, i % 2 ? -0.35 : -0.75]))} fill="none" stroke={p.pop} strokeWidth="4" strokeLinejoin="round" />
        <polyline points={poly(Array.from({ length: 21 }, (_, i): P3 => [14, i * 0.52, i % 2 ? -0.35 : -0.75]))} fill="none" stroke={p.accent2} strokeWidth="4" strokeLinejoin="round" />

        {/* ── Shadows (light from the upper left) ── */}
        <Shadow ps={[[PX + PW, PY, 0], [PX + PW + 3.4, PY + 0.6, 0], [PX + PW + 3.4, PY + PD + 0.6, 0], [PX + PW, PY + PD, 0]]} />
        {[0, 1, 2, 3].map((i) => (
          <Shadow key={i} ps={[[TRAY_X + TRAY_W, trayY(i), 0], [TRAY_X + TRAY_W + 0.8, trayY(i) + 0.3, 0], [TRAY_X + TRAY_W + 0.8, trayY(i) + TRAY_D + 0.3, 0], [TRAY_X + TRAY_W, trayY(i) + TRAY_D, 0]]} />
        ))}

        {/* ── Props at the back: ball on a cube ── */}
        <IsoBox x={11} y={0.4} w={1.3} d={1.3} h={1.3} color={p.pop} u={U} ink={ink} />
        {(() => {
          const [cx, cy] = S([11.65, 1.05, 1.3]);
          return (
            <g>
              <animateTransform attributeName="transform" type="translate" values="0 0;0 -10;0 0" dur="2s" {...rep} {...spline} />
              <circle cx={cx} cy={cy - 26} r="27" fill="url(#ts-ball)" stroke={p.ink} strokeWidth="3" />
            </g>
          );
        })()}

        {/* ── The phone ── */}
        <IsoBox x={PX} y={PY} w={PW} d={PD} h={PH} color={p.phone} u={U} ink={ink} />
        <IsoWindow face="right" plane={SX} a={PY + 0.28} z={0.35} w={PD - 0.56} h={PH - 0.7} fill={p.screen} u={U} ink={{ stroke: p.ink, strokeWidth: 1.5 }} />
        <IsoWindow face="right" plane={SX + 0.005} a={PY + 0.28} z={PH - 1.2} w={PD - 0.56} h={0.85} fill={p.accent} u={U} ink={{ stroke: p.ink, strokeWidth: 1.5 }} />
        {(() => {
          const [tx, ty] = S([SX, PY + PD - 0.6, PH - 1.0]);
          return (
            <g transform={`translate(${tx} ${ty}) matrix(${C30}, -0.5, 0, 1, 0, 0)`}>
              <text x="0" y="0" fontFamily={FONTS.chakra} fontWeight="700" fontSize="19" fill={p.ink} letterSpacing="0.5">
                {p.brand}
              </text>
            </g>
          );
        })()}
        {/* mail rows on the screen */}
        {[0, 1, 2, 3, 4].map((j) => {
          const z0 = PH - 2.35 - j * 1.18;
          const lane = j % 4;
          return (
            <g key={j}>
              <IsoWindow face="right" plane={SX + 0.01} a={PY + 0.5} z={z0} w={PD - 1.0} h={0.92} fill={j === 0 ? shade(lanes[0], 0.7) : shade(p.screen, -0.03)} u={U} ink={{ stroke: p.ink, strokeWidth: 1.2 }}>
                {j === 0 && <animate attributeName="opacity" values="1;0.35;1" dur="1.5s" {...rep} />}
              </IsoWindow>
              <IsoWindow face="right" plane={SX + 0.02} a={PY + PD - 1.05} z={z0 + 0.24} w={0.42} h={0.42} fill={lanes[lane]} u={U} ink={{ stroke: p.ink, strokeWidth: 1.2 }} />
              <IsoWindow face="right" plane={SX + 0.02} a={PY + 1.2} z={z0 + 0.56} w={2.4} h={0.14} fill={shade(p.ink, 0.25)} u={U} ink={{ strokeWidth: 0 }} />
              <IsoWindow face="right" plane={SX + 0.02} a={PY + 1.8} z={z0 + 0.26} w={1.8} h={0.12} fill={shade(p.ink, 0.6)} u={U} ink={{ strokeWidth: 0 }} />
            </g>
          );
        })}
        {/* scan line sweeping the screen */}
        <g>
          <animateTransform attributeName="transform" type="translate" values={`0 0;0 ${(PH - 2.1) * U}`} dur="3s" {...rep} />
          <polyline points={poly([[SX + 0.03, PY + 0.35, PH - 1.25], [SX + 0.03, PY + PD - 0.35, PH - 1.25]])} stroke={p.accent2} strokeWidth="4" strokeLinecap="round" opacity="0.85" />
        </g>
        {/* camera notch + LED */}
        {(() => {
          const [lx, ly] = S([SX, PY + 0.55, PH - 0.12]);
          return (
            <circle cx={lx} cy={ly} r="3.5" fill={p.pop} stroke={p.ink} strokeWidth="1">
              <animate attributeName="opacity" values="1;0.2;1" dur="1s" {...rep} />
            </circle>
          );
        })()}

        {/* ── Incoming mail tumbling out of the squiggle cloud into the phone ── */}
        <g transform={`translate(${cloud[0]} ${cloud[1]})`}>
          <g>
            <animateTransform attributeName="transform" type="rotate" values="-4;4;-4" dur="3s" {...rep} {...spline} />
            <circle cx="0" cy="0" r="54" fill={shade(p.sky2, -0.04)} stroke={p.ink} strokeWidth="3" strokeDasharray="6 8" />
            <path d="M-40 -6 q10 -16 20 0 t20 0 t20 0 t20 0" fill="none" stroke={p.accent} strokeWidth="6" strokeLinecap="round" />
            <path d="M-30 18 l10 -12 l10 12 l10 -12 l10 12 l10 -12" fill="none" stroke={p.accent2} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="22" cy="-30" r="8" fill={p.pop} stroke={p.ink} strokeWidth="2" />
            <rect x="-34" y="-36" width="16" height="7" fill={p.ink} transform="rotate(-24 -26 -32)" />
          </g>
        </g>
        {[0, 1, 2].map((k) => (
          <g key={k} opacity="0">
            <animateMotion dur="3s" begin={`-${k}s`} {...rep} path={`M${cloud[0] + 30} ${cloud[1] + 20} C${cloud[0] + 120} ${cloud[1] - 60} ${topX - 40} ${topY - 120} ${topX} ${topY - 6}`} keyPoints="0;1;1" keyTimes="0;0.8;1" calcMode="linear" />
            <animate attributeName="opacity" values="0;1;1;0;0" keyTimes="0;0.1;0.72;0.8;1" dur="3s" begin={`-${k}s`} {...rep} />
            <g>
              <animateTransform attributeName="transform" type="rotate" values="-25;20;-25" dur="1s" {...rep} />
              <Env fill={lanes[(k + 1) % 4]} ink={p.ink} />
            </g>
          </g>
        ))}

        {/* ── Sorted trays (back to front) ── */}
        {[0, 1, 2, 3].map((i) => {
          const y = trayY(i);
          const h = TRAY_H[i];
          const [tx, ty] = S([TRAY_X + TRAY_W / 2, y + TRAY_D / 2, h]);
          const [lx, ly] = S([TRAY_X + TRAY_W, y + TRAY_D - 0.14, 0.3]);
          const begin = `-${(i * 1.5).toFixed(1)}s`;
          return (
            <g key={i}>
              <IsoBox x={TRAY_X} y={y} w={TRAY_W} d={TRAY_D} h={h} color={lanes[i]} u={U} ink={ink} />
              {/* inner well with a stack of letters */}
              <polygon points={poly([[TRAY_X + 0.25, y + 0.25, h], [TRAY_X + TRAY_W - 0.25, y + 0.25, h], [TRAY_X + TRAY_W - 0.25, y + TRAY_D - 0.25, h], [TRAY_X + 0.25, y + TRAY_D - 0.25, h]])} fill={shade(lanes[i], -0.3)} stroke={p.ink} strokeWidth="1.5" />
              {[0, 1, 2].map((k) => (
                <polygon key={k} points={poly([[TRAY_X + 0.5 + k * 0.08, y + 0.45, h + 0.02 + k * 0.08], [TRAY_X + TRAY_W - 0.55 + k * 0.08, y + 0.45, h + 0.02 + k * 0.08], [TRAY_X + TRAY_W - 0.55 + k * 0.08, y + TRAY_D - 0.45, h + 0.02 + k * 0.08], [TRAY_X + 0.5 + k * 0.08, y + TRAY_D - 0.45, h + 0.02 + k * 0.08]])} fill={k === 2 ? p.screen : shade(p.screen, -0.08)} stroke={p.ink} strokeWidth="1.2" />
              ))}
              {/* landing flash on the top */}
              <polygon points={poly([[TRAY_X, y, h + 0.3], [TRAY_X + TRAY_W, y, h + 0.3], [TRAY_X + TRAY_W, y + TRAY_D, h + 0.3], [TRAY_X, y + TRAY_D, h + 0.3]])} fill={p.pop} opacity="0">
                <animate attributeName="opacity" values="0;0;0.75;0;0" keyTimes="0;0.34;0.36;0.46;1" dur={`${LOOP}s`} begin={begin} {...rep} />
              </polygon>
              {/* label on the tray's visible right face */}
              <g transform={`translate(${lx} ${ly}) matrix(${C30}, -0.5, 0, 1, 0, 0)`}>
                <text x="0" y="0" fontFamily={FONTS.chakra} fontWeight="700" fontSize="11.5" letterSpacing="0.6" fill={p.ink}>
                  {laneNames[i]}
                </text>
              </g>
              {/* the envelope that flies from the phone into this tray */}
              <g opacity="0">
                <animateMotion dur={`${LOOP}s`} begin={begin} {...rep} path={`M${srcX} ${srcY} Q${(srcX + tx) / 2} ${Math.min(srcY, ty) - 150} ${tx} ${ty - 8}`} keyPoints="0;0;1;1" keyTimes="0;0.1;0.35;1" calcMode="linear" />
                <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.09;0.11;0.33;0.36;1" dur={`${LOOP}s`} begin={begin} {...rep} />
                <Env fill={lanes[i]} ink={p.ink} s={1.15} />
              </g>
            </g>
          );
        })}

        {/* ── Striped cone ── */}
        <IsoCylinder x={12.4} y={8.2} r={0.65} h={0.2} color={p.ink} u={U} ink={ink} cone={{ h: 2.4, color: p.accent2 }} />
        {(() => {
          const [cx, cy] = S([12.4, 8.2, 0.2]);
          return (
            <g stroke={p.screen} strokeWidth="4" strokeLinecap="round" opacity="0.9">
              <line x1={cx - 15} y1={cy - 26} x2={cx + 15} y2={cy - 22} />
              <line x1={cx - 9} y1={cy - 50} x2={cx + 9} y2={cy - 47} />
            </g>
          );
        })()}

        {/* ── Broom bot sweeping the front of the plinth ── */}
        <g>
          <animateTransform attributeName="transform" type="translate" values={`0 0;${(1.8 * C30 * U).toFixed(1)} ${(0.9 * U).toFixed(1)};0 0`} dur={`${LOOP}s`} {...rep} {...spline} />
          <ellipse cx={botX} cy={botY + 2} rx="24" ry="10" fill="#1A1A2E" opacity="0.2" filter="url(#ts-blur)" />
          {/* broom */}
          <g transform={`translate(${botX + 20} ${botY - 30})`}>
            <g>
              <animateTransform attributeName="transform" type="rotate" values="-14;12;-14" dur="0.5s" {...rep} />
              <line x1="0" y1="0" x2="18" y2="34" stroke={shade(p.pop, -0.45)} strokeWidth="4" strokeLinecap="round" />
              <polygon points="10,30 28,30 34,46 4,46" fill={p.pop} stroke={p.ink} strokeWidth="2" strokeLinejoin="round" />
            </g>
          </g>
          <IsoCylinder x={bot[0]} y={bot[1]} r={0.5} h={0.8} color={p.accent2} u={U} ink={ink} />
          {(() => {
            const [hx, hy] = S([bot[0], bot[1], 0.8]);
            return (
              <g>
                <path d={`M${hx - 21} ${hy} A21 21 0 0 1 ${hx + 21} ${hy} A21 10 0 0 1 ${hx - 21} ${hy} Z`} fill={shade(p.accent2, 0.35)} stroke={p.ink} strokeWidth="2" />
                <rect x={hx - 14} y={hy + 4} width="28" height="11" rx="5" fill={p.ink} />
                {[-6, 6].map((dx) => (
                  <circle key={dx} cx={hx + dx} cy={hy + 9.5} r="2.6" fill={p.pop}>
                    <animate attributeName="opacity" values="1;1;0.1;1;1" keyTimes="0;0.6;0.63;0.66;1" dur="3s" {...rep} />
                  </circle>
                ))}
                <line x1={hx} y1={hy - 18} x2={hx} y2={hy - 34} stroke={p.ink} strokeWidth="2.5" />
                <circle cx={hx} cy={hy - 36} r="5" fill={p.accent} stroke={p.ink} strokeWidth="1.5">
                  <animate attributeName="r" values="5;6.5;5" dur="1s" {...rep} />
                </circle>
              </g>
            );
          })()}
          {/* dust puffs kicked up behind */}
          {[0, 1].map((k) => (
            <circle key={k} cx={botX - 30} cy={botY} r="4" fill={shade(p.plinth, -0.2)} opacity="0">
              <animate attributeName="r" values="3;12" dur="1s" begin={`-${k * 0.5}s`} {...rep} />
              <animate attributeName="opacity" values="0.6;0" dur="1s" begin={`-${k * 0.5}s`} {...rep} />
              <animate attributeName="cx" values={`${botX - 26};${botX - 46}`} dur="1s" begin={`-${k * 0.5}s`} {...rep} />
            </circle>
          ))}
        </g>

        {/* ── The moment: inbox-zero badge pops with confetti ── */}
        <g transform={`translate(${bX} ${bY})`}>
          <circle r="80" fill="url(#ts-glow)" opacity="0">
            <animate attributeName="opacity" values="0;0;1;0.5;0.5;0;0" keyTimes="0;0.69;0.72;0.8;0.9;0.95;1" dur={`${LOOP}s`} {...rep} />
          </circle>
          {confetti}
          <g transform="scale(0)">
            <animateTransform attributeName="transform" type="scale" values="0;0;1.18;1;1;0;0" keyTimes="0;0.69;0.73;0.76;0.91;0.95;1" dur={`${LOOP}s`} {...rep} />
            <circle r="40" fill={p.pop} stroke={p.ink} strokeWidth="4" />
            <circle r="40" fill="none" stroke={p.ink} strokeWidth="2" strokeDasharray="3 6" transform="scale(0.8)" />
            <text y="15" textAnchor="middle" fontFamily={FONTS.chakra} fontWeight="700" fontSize="44" fill="#1A1A2E">
              {p.badge}
            </text>
            <rect x="-46" y="34" width="92" height="20" rx="4" fill={p.ink} />
            <text y="48.5" textAnchor="middle" fontFamily={FONTS.chakra} fontWeight="700" fontSize="12.5" letterSpacing="1.4" fill={p.screen}>
              INBOX ZERO
            </text>
          </g>
        </g>
      </g>
    </svg>
  );
}
