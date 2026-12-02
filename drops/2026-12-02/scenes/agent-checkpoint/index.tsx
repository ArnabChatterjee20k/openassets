import type { ReactNode } from 'react';
import { z } from 'zod';
import { color, text } from '@/lib/params';
import type { AssetMeta, SceneConfig } from '@/lib/types';
import { Face, Flicker, IsoBox, IsoCylinder, IsoGrid, iso, pts, shade, type P3 } from '@/kit';

export const meta: AssetMeta = {
  kind: 'scene',
  name: 'Agent Checkpoint',
  description:
    'Landing-page hero for Doorlist: little agent crates ride a conveyor through an ultraviolet scanner arch into your API vault. Verified agents light up their wristband; an unknown one trips a pink flash, gets DENIED and is kicked down the reject chute. Door log scrolls on the wall, a printer feeds the audit trail. Loops seamlessly.',
  tags: ['hero', 'isometric', 'landing page', 'security', 'ai agents', 'animated svg'],
};

// Every SMIL duration divides this loop (6, 3, 2, 1.5, 1 s).
export const scene: SceneConfig = { width: 1200, height: 900, loop: 6 };

export const schema = z.object({
  sign: text('Neon sign').default('VERIFIED AGENTS ONLY'),
  vaultLabel: text('Vault label').default('YOUR API'),
  skyTop: color('Room top').default('#0B0014'),
  skyBottom: color('Room bottom').default('#24003D'),
  wall: color('Walls').default('#2A0B47'),
  floor: color('Floor').default('#1C0630'),
  machine: color('Machines').default('#D9CCE8'),
  crate: color('Agents').default('#EDE4F7'),
  accent: color('Verified light').default('#B026FF'),
  accent2: color('Denied / neon').default('#FF2E88'),
  pop: color('Lamps').default('#FFD600'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  velvet: { skyTop: '#1A0010', skyBottom: '#4A0A2E', wall: '#4A0E35', floor: '#2A0620', accent: '#FF5FB8', accent2: '#FFD600', pop: '#FF8A3D' },
  daylight: { skyTop: '#F4EFE6', skyBottom: '#EAE2D3', wall: '#E9DDF6', floor: '#D8C9EA', machine: '#FFFFFF', crate: '#FFFFFF', accent: '#8A2BE2', accent2: '#FF2E88', pop: '#FFB000' },
  acid: { skyTop: '#050505', skyBottom: '#141414', wall: '#1A1A1A', floor: '#0F0F0F', machine: '#C9CCC2', crate: '#F0FFE0', accent: '#C6FF00', accent2: '#FF00E5', pop: '#00F0FF', sign: 'NO PASS NO ENTRY' },
  gold: { skyTop: '#0D0D0F', skyBottom: '#1C1C20', wall: '#26231F', floor: '#161513', machine: '#E8D9B5', crate: '#F3EDE2', accent: '#C9A45C', accent2: '#E5487A', pop: '#FFE8A8' },
};

type P = z.infer<typeof schema>;

const U = 40;
const LOOP = scene.loop;
const OX = 540;
const OY = 268;
const C30 = Math.cos(Math.PI / 6);
const INK = 'rgba(8,0,18,0.6)';
const ink = { stroke: INK, strokeWidth: 1.2 };
const S = (p: P3) => iso(p, U);
const poly = (ps: P3[]) => pts(ps, U);
const dur = (s: number) => `${s}s`;

// Conveyor: belt runs along x at y 5.3..6.7, top at z 0.7. Crates travel from x 0.8 into the vault.
const BELT_Y0 = 5.3;
const BELT_Y1 = 6.7;
const BELT_Z = 0.7;
const X_START = 0.8;
const X_END = 12.6;
const SPEED = (X_END - X_START) / LOOP; // world units per second
const CRATE = 0.9;
const CY = 5.55; // crate's y origin on the belt
/** Screen offset for a world displacement. */
const d = (dx: number, dy: number, dz: number) => [(dx - dy) * C30 * U, ((dx + dy) / 2 - dz) * U];
const tr = (dx: number, dy: number, dz: number) => d(dx, dy, dz).map((v) => v.toFixed(2)).join(' ');

// Moment: the unknown agent passes the arch at this fraction of the loop.
const ARCH_X = 6.5;
const T_ARCH = (ARCH_X - CRATE / 2 - X_START) / SPEED / LOOP; // ≈ 0.445
const KICK_X = 7.15;
const T_KICK = (KICK_X - X_START) / SPEED / LOOP; // ≈ 0.54

/** A crate-bot at the world origin of the belt (x 0..0.9), drawn in its own group so it can be moved. */
function Bot({ p, band, unknown, children }: { p: P; band: ReactNode; unknown?: boolean; children?: ReactNode }) {
  const body = unknown ? shade(p.crate, -0.35) : p.crate;
  const x0 = 0;
  const y0 = CY;
  const z0 = BELT_Z;
  const at = (x: number, y: number, z: number) => S([x0 + x, y0 + y, z0 + z]);
  const [eyeL, eyeR] = [at(0.28, CRATE, 0.55), at(0.62, CRATE, 0.55)];
  const [antX, antY] = at(0.45, 0.45, CRATE);
  return (
    <g>
      <ellipse cx={at(0.45, 0.45, 0)[0]} cy={at(0.45, 0.45, 0)[1] + 4} rx={22} ry={9} fill="#000" opacity="0.35" />
      <IsoBox x={x0} y={y0} z={z0} w={CRATE} d={CRATE} h={CRATE} color={body} u={U} ink={ink} />
      {band}
      {/* face on the left (front) face */}
      <ellipse cx={eyeL[0]} cy={eyeL[1]} rx="2.6" ry="3.6" fill="#140022" />
      <ellipse cx={eyeR[0]} cy={eyeR[1]} rx="2.6" ry="3.6" fill="#140022" />
      {unknown && (
        <text x={at(0.95, 0.45, 0.6)[0] - 2} y={at(0.95, 0.45, 0.6)[1] + 4} fontFamily="'Space Mono',monospace" fontWeight={700} fontSize="15" fill="#140022">
          ?
        </text>
      )}
      <line x1={antX} y1={antY} x2={antX} y2={antY - 12} stroke={INK} strokeWidth="1.6" />
      <circle cx={antX} cy={antY - 14} r="3" fill={unknown ? p.accent2 : p.pop} stroke={INK} strokeWidth="1" />
      {children}
    </g>
  );
}

/** The wristband: a stripe around the crate's middle (left and right faces). */
function Band({ fill, base }: { fill: ReactNode; base: string }) {
  const z0 = BELT_Z + 0.2;
  const z1 = BELT_Z + 0.34;
  return (
    <g>
      <polygon points={poly([[0, CY + CRATE, z0], [CRATE, CY + CRATE, z0], [CRATE, CY + CRATE, z1], [0, CY + CRATE, z1]])} fill={base} stroke={INK} strokeWidth="0.8">
        {fill}
      </polygon>
      <polygon points={poly([[CRATE, CY, z0], [CRATE, CY + CRATE, z0], [CRATE, CY + CRATE, z1], [CRATE, CY, z1]])} fill={base} stroke={INK} strokeWidth="0.8" opacity="0.85">
        {fill}
      </polygon>
    </g>
  );
}

function Stanchion({ x, y, p }: { x: number; y: number; p: P }) {
  const [tx, ty] = S([x, y, 1.15]);
  return (
    <g>
      <IsoCylinder x={x} y={y} r={0.22} h={0.08} color={shade(p.pop, -0.35)} u={U} ink={ink} />
      <IsoCylinder x={x} y={y} r={0.05} h={1.1} color={shade(p.pop, -0.15)} u={U} ink={ink} />
      <circle cx={tx} cy={ty} r="5" fill={p.pop} stroke={INK} strokeWidth="1" />
    </g>
  );
}

function Rope({ a, b, p }: { a: [number, number]; b: [number, number]; p: P }) {
  const [x1, y1] = S([a[0], a[1], 1.1]);
  const [x2, y2] = S([b[0], b[1], 1.1]);
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2 + 22;
  return (
    <g>
      <path d={`M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}`} fill="none" stroke={INK} strokeWidth="7" strokeLinecap="round" />
      <path d={`M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}`} fill="none" stroke={shade(p.accent2, -0.25)} strokeWidth="5" strokeLinecap="round" />
      <path d={`M${x1} ${y1 - 1.5} Q${mx} ${my - 1.5} ${x2} ${y2 - 1.5}`} fill="none" stroke={shade(p.accent2, 0.35)} strokeWidth="1.4" opacity="0.7" />
    </g>
  );
}

export default function AgentCheckpoint(p: P) {
  const dark = /^#[0-6]/.test(p.skyTop);
  const lt = (k: number) => k.toFixed(3);

  // Regular crates: same path, offset by 2 s and 4 s. The unknown agent runs at offset 0.
  const pathStart = tr(X_START, 0, 0);
  const pathEnd = tr(X_END, 0, 0);
  const passAt = T_ARCH; // when a crate's band changes (fraction of its own trip)
  const T0 = 0.098; // the unknown agent waits in the intake, so its denial peaks around 0.555 of the loop
  const moment = T0 + T_ARCH;

  const LOG = ['procure-bot  payments:write  ALLOW', 'unknown-7c   users:read *   DENY', 'travel-agent bookings $1,860 ASK', 'support-bot  tickets:reply  ALLOW', 'ledger-sync  invoices:read  ALLOW', 'scraper-x91  export:all     DENY'];

  // Wall screen frame on the x = 0 wall (text reads along -y).
  const scr = S([0, 8.6, 4.9]);
  const neon = S([2.6, 0, 4.25]);
  const vaultDoor = S([13, 8.4, 2.0]);
  const vaultSign = S([11.5, 8.4, 3.55]);
  const deny = S([6.5, 6, 4.5]);
  const printerTop = S([8.7, 2.6, 1.15]);
  const scanTop = S([6.5, 6, 3.15]);

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">
      <defs>
        <linearGradient id="ac-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.skyTop} />
          <stop offset="1" stopColor={p.skyBottom} />
        </linearGradient>
        <linearGradient id="ac-scan" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.accent} stopOpacity="0.85" />
          <stop offset="1" stopColor={p.accent} stopOpacity="0.1" />
        </linearGradient>
        <linearGradient id="ac-deny" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.accent2} stopOpacity="0.95" />
          <stop offset="1" stopColor={p.accent2} stopOpacity="0.2" />
        </linearGradient>
        <linearGradient id="ac-cone" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.accent} stopOpacity={dark ? 0.4 : 0.18} />
          <stop offset="1" stopColor={p.accent} stopOpacity="0" />
        </linearGradient>
        <linearGradient id="ac-cone2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.accent2} stopOpacity={dark ? 0.35 : 0.15} />
          <stop offset="1" stopColor={p.accent2} stopOpacity="0" />
        </linearGradient>
        <radialGradient id="ac-pool">
          <stop offset="0" stopColor={p.accent} stopOpacity="0.55" />
          <stop offset="1" stopColor={p.accent} stopOpacity="0" />
        </radialGradient>
        <filter id="ac-glow" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="4" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="ac-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="8" />
        </filter>
        <clipPath id="ac-screen" clipPathUnits="userSpaceOnUse">
          <rect x="6" y="6" width={5.6 * U - 12} height={2.2 * U - 12} />
        </clipPath>
      </defs>

      {/* ── Room ── */}
      <rect width="1200" height="900" fill="url(#ac-sky)" />
      <ellipse cx="600" cy="560" rx="560" ry="260" fill="url(#ac-pool)" opacity={dark ? 0.6 : 0.25} />

      <g transform={`translate(${OX} ${OY})`}>
        {/* floor slab + carpet + grid */}
        <IsoBox x={0} y={0} z={-0.6} w={16} d={12} h={0.6} color={p.floor} u={U} ink={ink} />
        <IsoGrid x={0} y={0} w={16} d={12} u={U} color={dark ? '#ffffff' : '#3A0066'} opacity={dark ? 0.06 : 0.12} />
        <polygon points={poly([[0.5, 8.9, 0.01], [16, 8.9, 0.01], [16, 11.6, 0.01], [0.5, 11.6, 0.01]])} fill={shade(p.accent2, dark ? -0.55 : 0.55)} opacity="0.75" />
        <polygon points={poly([[0.5, 9.05, 0.015], [16, 9.05, 0.015]])} stroke={shade(p.pop, -0.1)} strokeWidth="1.5" fill="none" opacity="0.6" />

        {/* walls (room corner) */}
        <Face u={U} ink={ink} fill={shade(p.wall, -0.1)} p={[[0, 0, 0], [0, 12, 0], [0, 12, 6], [0, 0, 6]]} />
        <Face u={U} ink={ink} fill={p.wall} p={[[0, 0, 0], [16, 0, 0], [16, 0, 6], [0, 0, 6]]} />
        {/* skirting */}
        <Face u={U} ink={ink} fill={shade(p.wall, -0.35)} p={[[0, 0, 0], [16, 0, 0], [16, 0, 0.35], [0, 0, 0.35]]} />
        <Face u={U} ink={ink} fill={shade(p.wall, -0.4)} p={[[0, 0, 0], [0, 12, 0], [0, 12, 0.35], [0, 0, 0.35]]} />
        {/* acoustic panels on the back wall */}
        {[0, 1, 2, 3].map((i) => (
          <Face key={i} u={U} ink={{ stroke: shade(p.wall, -0.3), strokeWidth: 1 }} fill={shade(p.wall, dark ? 0.06 : -0.04)} p={[[9.4 + i * 1.6, 0, 1.4], [10.8 + i * 1.6, 0, 1.4], [10.8 + i * 1.6, 0, 3.4], [9.4 + i * 1.6, 0, 3.4]]} />
        ))}

        {/* neon sign on the back wall */}
        <g transform={`translate(${neon[0]} ${neon[1]}) matrix(${C30} 0.5 0 1 0 0)`}>
          <rect x="-10" y="-30" width={p.sign.length * 17.4 + 20} height="42" rx="6" fill={shade(p.wall, -0.45)} opacity="0.9" />
          <text x="0" y="0" fontFamily="'Gloock',serif" fontSize="27" letterSpacing="1.5" fill={p.accent2} filter="url(#ac-glow)">
            {p.sign}
            <animate attributeName="opacity" values="1;1;0.3;1;0.45;1;1" keyTimes="0;0.8;0.81;0.83;0.84;0.86;1" dur={dur(LOOP)} repeatCount="indefinite" />
          </text>
        </g>

        {/* door-log screen on the side wall, lines scrolling */}
        <g transform={`translate(${scr[0]} ${scr[1]}) matrix(${C30} -0.5 0 1 0 0)`}>
          <rect x="0" y="0" width={5.6 * U} height={2.2 * U} rx="6" fill="#0A0012" stroke={INK} strokeWidth="1.5" />
          <g clipPath="url(#ac-screen)">
            <g>
              <animateTransform attributeName="transform" type="translate" values="0 0;0 -78" dur={dur(LOOP)} repeatCount="indefinite" />
              {[...LOG, ...LOG].map((l, i) => (
                <text key={i} x="12" y={22 + i * 13} fontFamily="'Space Mono',monospace" fontSize="9.5" fill={l.endsWith('DENY') ? p.accent2 : l.endsWith('ASK') ? p.pop : shade(p.accent, 0.45)}>
                  {l}
                </text>
              ))}
            </g>
          </g>
          <rect x="0" y="0" width={5.6 * U} height={2.2 * U} rx="6" fill="none" stroke={shade(p.accent, 0.2)} strokeWidth="1.2" opacity="0.6" />
        </g>

        {/* ── Audit printer (behind the conveyor) ── */}
        <IsoBox x={8.2} y={2} w={1.4} d={1.2} h={1.1} color={p.machine} u={U} ink={ink} />
        <Face u={U} ink={ink} fill="#1A0A26" p={[[8.4, 3.2, 0.55], [9.4, 3.2, 0.55], [9.4, 3.2, 0.8], [8.4, 3.2, 0.8]]} />
        <circle cx={S([9.45, 3.2, 0.95])[0]} cy={S([9.45, 3.2, 0.95])[1]} r="2.6" fill={p.accent}>
          <animate attributeName="opacity" values="1;0.2;1" dur="1s" repeatCount="indefinite" />
        </circle>
        <g transform={`translate(${printerTop[0]} ${printerTop[1]}) matrix(${C30} 0.5 0 1 0 0)`}>
          <rect x="-14" y="-40" width="28" height="40" fill="#FBF7FF" stroke={INK} strokeWidth="1">
            <animate attributeName="y" values="-14;-46;-14" keyTimes="0;0.95;1" dur="3s" repeatCount="indefinite" />
            <animate attributeName="height" values="14;46;14" keyTimes="0;0.95;1" dur="3s" repeatCount="indefinite" />
          </rect>
          {[0, 1, 2].map((k) => (
            <line key={k} x1="-9" x2={k === 1 ? 4 : 8} y1={-8 - k * 8} y2={-8 - k * 8} stroke="#9A8FB0" strokeWidth="1.6">
              <animateTransform attributeName="transform" type="translate" values="0 0;0 -32;0 0" keyTimes="0;0.95;1" dur="3s" repeatCount="indefinite" />
            </line>
          ))}
        </g>

        {/* ── Intake hopper (agents arrive from here) ── */}
        <IsoBox x={0} y={4.6} w={1.7} d={2.8} h={2.6} color={shade(p.machine, -0.12)} u={U} ink={ink} />
        <Face u={U} ink={ink} fill="#14001F" p={[[1.7, 5.2, 0.7], [1.7, 6.8, 0.7], [1.7, 6.8, 1.9], [1.7, 5.2, 1.9]]} />
        {[0, 1, 2].map((k) => (
          <polyline key={k} points={poly([[1.71, 5.2 + k * 0.55, 1.9], [1.71, 5.45 + k * 0.55, 0.7]])} stroke={shade(p.machine, -0.4)} strokeWidth="1" fill="none" opacity="0.6" />
        ))}
        <IsoBox x={-0.1} y={4.5} z={2.6} w={1.9} d={3} h={0.2} color={shade(p.machine, -0.3)} u={U} ink={ink} />
        <circle cx={S([1.72, 7, 2.3])[0]} cy={S([1.72, 7, 2.3])[1]} r="4" fill={p.pop} filter="url(#ac-glow)">
          <Flicker dur={2} seed={3} low={0.35} />
        </circle>

        {/* ── Conveyor ── */}
        <IsoBox x={1.6} y={BELT_Y0 - 0.15} w={9.6} d={BELT_Y1 - BELT_Y0 + 0.3} h={BELT_Z - 0.08} color={shade(p.machine, -0.25)} u={U} ink={ink} />
        <Face u={U} ink={ink} fill="#1B1024" p={[[1.6, BELT_Y0, BELT_Z], [11.2, BELT_Y0, BELT_Z], [11.2, BELT_Y1, BELT_Z], [1.6, BELT_Y1, BELT_Z]]} />
        {/* belt slats moving at crate speed */}
        <g stroke="#3B2A4A" strokeWidth="1.6">
          <animateTransform attributeName="transform" type="translate" values={`0 0;${tr(SPEED, 0, 0)}`} dur="1s" repeatCount="indefinite" />
          {Array.from({ length: 18 }, (_, i) => 1.6 + i * SPEED)
            .filter((x) => x < 11.2 - SPEED)
            .map((x, i) => (
              <polyline key={i} points={poly([[x, BELT_Y0 + 0.05, BELT_Z + 0.005], [x, BELT_Y1 - 0.05, BELT_Z + 0.005]])} fill="none" />
            ))}
        </g>
        {/* rollers on the front side */}
        {Array.from({ length: 9 }, (_, i) => {
          const [rx, ry] = S([2.1 + i * 1.1, BELT_Y1 + 0.15, 0.35]);
          return (
            <g key={i} transform={`translate(${rx} ${ry})`}>
              <ellipse rx="6" ry="9" fill={shade(p.machine, -0.45)} stroke={INK} strokeWidth="1" transform="matrix(0.87 0.5 0 1 0 0)" />
              <line x1="0" y1="-6" x2="0" y2="6" stroke={shade(p.machine, 0.1)} strokeWidth="1.4">
                <animateTransform attributeName="transform" type="rotate" values="0;360" dur="1s" repeatCount="indefinite" />
              </line>
            </g>
          );
        })}

        {/* ── Scanner arch: back pillar ── */}
        <IsoBox x={6} y={4.4} w={1} d={0.75} h={3.2} color={p.machine} u={U} ink={ink} />

        {/* reject chute + bin interior (drawn before the crates that fall into it) */}
        <Face u={U} ink={ink} fill={shade(p.machine, -0.2)} p={[[6.9, BELT_Y1 + 0.15, BELT_Z - 0.05], [8.3, BELT_Y1 + 0.15, BELT_Z - 0.05], [8.3, 9.7, 0.95], [6.9, 9.7, 0.95]]} />
        <Face u={U} ink={ink} fill={shade(p.accent2, -0.2)} p={[[6.9, BELT_Y1 + 0.15, BELT_Z + 0.08], [6.9, 9.7, 1.03], [6.9, 9.7, 0.95], [6.9, BELT_Y1 + 0.15, BELT_Z - 0.05]]} />
        <Face u={U} ink={ink} fill="#12000E" p={[[6.6, 9.6, 1.0], [8.6, 9.6, 1.0], [8.6, 11.4, 1.0], [6.6, 11.4, 1.0]]} />

        {/* ── Regular crates (verified) ── */}
        {[0.2, 0.7].map((phi) => {
          // Phase is baked into the keyframes (no negative begin), so the t = 0 poster shows the crates in place.
          const wrap = 1 - phi;
          const at = tr(X_START + (X_END - X_START) * phi, 0, 0);
          const grey = shade(p.crate, -0.45);
          const cross = (passAt - phi + 1) % 1; // when this crate passes the arch
          const bandVals = phi < passAt ? [grey, p.accent, grey, grey] : [p.accent, grey, p.accent, p.accent];
          const bandKeys = phi < passAt ? [0, cross, wrap, 1] : [0, wrap, cross, 1];
          return (
            <g key={phi} transform={`translate(${at})`}>
              <animateTransform attributeName="transform" type="translate" values={`${at};${pathEnd};${pathStart};${at}`} keyTimes={`0;${lt(wrap)};${lt(wrap)};1`} dur={dur(LOOP)} repeatCount="indefinite" />
              <animate attributeName="opacity" values="1;1;0;1;1" keyTimes={`0;${lt(wrap)};${lt(wrap)};${lt(wrap + 0.05)};1`} dur={dur(LOOP)} repeatCount="indefinite" />
              <Bot
                p={p}
                band={<Band base={bandVals[0]} fill={<animate attributeName="fill" values={bandVals.join(';')} keyTimes={bandKeys.map(lt).join(';')} dur={dur(LOOP)} repeatCount="indefinite" calcMode="discrete" />} />}
              />
            </g>
          );
        })}

        {/* ── The unknown agent (offset 0): scanned, flashed, kicked down the chute ── */}
        <g>
          <animateTransform
            attributeName="transform"
            type="translate"
            values={`${pathStart};${pathStart};${tr(KICK_X, 0, 0)};${tr(KICK_X, 0, 0)};${tr(KICK_X, 3.3, -0.15)};${tr(KICK_X, 4.4, -0.75)};${tr(KICK_X, 4.4, -0.75)}`}
            keyTimes={`0;${lt(T0)};${lt(T0 + T_KICK)};${lt(T0 + T_KICK + 0.03)};${lt(T0 + T_KICK + 0.12)};${lt(T0 + T_KICK + 0.17)};1`}
            dur={dur(LOOP)}
            repeatCount="indefinite"
          />
          <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes={`0;${lt(T0)};${lt(T0 + 0.05)};${lt(T0 + T_KICK + 0.16)};${lt(T0 + T_KICK + 0.2)};1`} dur={dur(LOOP)} repeatCount="indefinite" />
          <Bot
            p={p}
            unknown
            band={
              <Band
                base={shade(p.crate, -0.6)}
                fill={
                  <animate attributeName="fill" values={`${shade(p.crate, -0.6)};${shade(p.crate, -0.6)};${p.accent2};${p.accent2}`} keyTimes={`0;${lt(moment)};${lt(moment + 0.01)};1`} dur={dur(LOOP)} repeatCount="indefinite" calcMode="discrete" />
                }
              />
            }
          />
        </g>

        {/* bin front walls overlap the falling crate */}
        <IsoBox x={6.6} y={9.6} w={2} d={1.8} h={1} color={shade(p.accent2, dark ? -0.35 : 0.1)} u={U} ink={ink} top={false} />
        <g transform={`translate(${S([7.1, 11.4, 0.62])[0]} ${S([7.1, 11.4, 0.62])[1]}) matrix(${C30} 0.5 0 1 0 0)`}>
          <text x="0" y="0" fontFamily="'Space Mono',monospace" fontWeight={700} fontSize="11" letterSpacing="2" fill="#FFFFFF" opacity="0.9">
            REJECT
          </text>
        </g>

        {/* ── Scanner arch: light plane, front pillar, beam ── */}
        <Face u={U} ink={{ strokeWidth: 0 }} fill="url(#ac-scan)" p={[[ARCH_X, 5.15, BELT_Z], [ARCH_X, 7.0, BELT_Z], [ARCH_X, 7.0, 3.2], [ARCH_X, 5.15, 3.2]]} opacity="0.45">
          <animate attributeName="opacity" values="0.35;0.55;0.35" dur="1s" repeatCount="indefinite" />
        </Face>
        <Face u={U} ink={{ strokeWidth: 0 }} fill="url(#ac-deny)" p={[[ARCH_X, 5.15, BELT_Z], [ARCH_X, 7.0, BELT_Z], [ARCH_X, 7.0, 3.2], [ARCH_X, 5.15, 3.2]]} opacity="0">
          <animate attributeName="opacity" values="0;0;0.95;0.2;0.85;0;0" keyTimes={`0;${lt(moment - 0.005)};${lt(moment + 0.01)};${lt(moment + 0.03)};${lt(moment + 0.05)};${lt(moment + 0.09)};1`} dur={dur(LOOP)} repeatCount="indefinite" />
        </Face>
        {/* scan line sweeping down the plane */}
        <polyline points={poly([[ARCH_X, 5.15, 3.1], [ARCH_X, 7.0, 3.1]])} stroke={shade(p.accent, 0.5)} strokeWidth="2.5" filter="url(#ac-glow)" fill="none">
          <animateTransform attributeName="transform" type="translate" values={`0 0;0 ${(2.3 * U).toFixed(1)};0 0`} dur="1s" repeatCount="indefinite" />
        </polyline>
        <IsoBox x={6} y={7.0} w={1} d={0.75} h={3.2} color={p.machine} u={U} ink={ink} />
        <IsoBox x={5.85} y={4.3} z={3.2} w={1.3} d={3.6} h={0.75} color={p.machine} u={U} ink={ink} />
        {/* beam front: three status LEDs */}
        {[0, 1, 2].map((k) => {
          const [lx, ly] = S([6.2 + k * 0.32, 7.9, 3.6]);
          return (
            <circle key={k} cx={lx} cy={ly} r="3.2" fill={k === 1 ? p.pop : p.accent} filter="url(#ac-glow)">
              <animate attributeName="opacity" values="1;0.25;1" dur={k === 1 ? '2s' : '1s'} begin={`-${k * 0.3}s`} repeatCount="indefinite" />
            </circle>
          );
        })}
        <circle cx={scanTop[0]} cy={scanTop[1]} r="18" fill={p.accent} opacity="0.35" filter="url(#ac-blur)">
          <animate attributeName="opacity" values="0.25;0.5;0.25" dur="1s" repeatCount="indefinite" />
        </circle>

        {/* DENIED pop above the arch */}
        <g transform={`translate(${deny[0]} ${deny[1]})`}>
          <g opacity="0">
            <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes={`0;${lt(moment)};${lt(moment + 0.02)};${lt(moment + 0.14)};${lt(moment + 0.18)};1`} dur={dur(LOOP)} repeatCount="indefinite" />
            <animateTransform attributeName="transform" type="scale" values="0.4;0.4;1.15;1;1;1" keyTimes={`0;${lt(moment)};${lt(moment + 0.02)};${lt(moment + 0.04)};${lt(moment + 0.18)};1`} dur={dur(LOOP)} repeatCount="indefinite" />
            <rect x="-44" y="-17" width="88" height="30" rx="8" fill={p.accent2} stroke={INK} strokeWidth="1.4" />
            <text x="0" y="4" textAnchor="middle" fontFamily="'Space Mono',monospace" fontWeight={700} fontSize="14" letterSpacing="2" fill="#FFFFFF">
              DENIED
            </text>
          </g>
        </g>

        {/* ── API vault (crates disappear into it) ── */}
        <IsoBox x={11} y={3.6} w={4.2} d={4.8} h={4.2} color={shade(p.machine, -0.05)} u={U} ink={ink} />
        <IsoBox x={10.9} y={3.5} z={4.2} w={4.4} d={5} h={0.25} color={shade(p.machine, -0.3)} u={U} ink={ink} />
        {/* rivet rows */}
        {Array.from({ length: 6 }, (_, i) => {
          const [rx, ry] = S([11.4 + i * 0.66, 8.4, 3.95]);
          const [qx, qy] = S([15.2, 4.1 + i * 0.72, 3.95]);
          return (
            <g key={i} fill={shade(p.machine, -0.4)}>
              <circle cx={rx} cy={ry} r="1.8" />
              <circle cx={qx} cy={qy} r="1.8" />
            </g>
          );
        })}
        {/* vault door in the left face plane, wheel spinning */}
        <g transform={`translate(${vaultDoor[0]} ${vaultDoor[1]}) matrix(${C30} 0.5 0 1 0 0)`}>
          <circle r="56" fill={shade(p.machine, -0.25)} stroke={INK} strokeWidth="1.5" />
          <circle r="46" fill={shade(p.machine, -0.08)} stroke={INK} strokeWidth="1.2" />
          <circle r="46" fill="none" stroke={p.accent} strokeWidth="3" strokeDasharray="8 10" opacity="0.9" filter="url(#ac-glow)">
            <animateTransform attributeName="transform" type="rotate" values="0;-360" dur={dur(LOOP)} repeatCount="indefinite" />
          </circle>
          <g>
            <animateTransform attributeName="transform" type="rotate" values="0;360" dur="3s" repeatCount="indefinite" />
            {[0, 60, 120].map((a) => (
              <rect key={a} x="-30" y="-3" width="60" height="6" rx="3" fill={shade(p.machine, -0.45)} transform={`rotate(${a})`} />
            ))}
          </g>
          <circle r="10" fill={p.accent} stroke={INK} strokeWidth="1.2" />
        </g>
        {/* label plate */}
        <g transform={`translate(${vaultSign[0]} ${vaultSign[1]}) matrix(${C30} 0.5 0 1 0 0)`}>
          <rect x="0" y="-18" width={p.vaultLabel.length * 11 + 22} height="24" rx="4" fill="#14001F" />
          <text x="11" y="-1" fontFamily="'Space Mono',monospace" fontWeight={700} fontSize="13" letterSpacing="2.4" fill={shade(p.accent, 0.5)}>
            {p.vaultLabel}
          </text>
        </g>
        {/* beacon on the vault roof */}
        <IsoCylinder x={14.2} y={4.4} z={4.45} r={0.22} h={0.35} color={p.accent} u={U} ink={ink} />
        <circle cx={S([14.2, 4.4, 4.9])[0]} cy={S([14.2, 4.4, 4.9])[1]} r="12" fill={p.accent} opacity="0.5" filter="url(#ac-blur)">
          <animate attributeName="opacity" values="0.2;0.7;0.2" dur="2s" repeatCount="indefinite" />
        </circle>

        {/* ── Velvet ropes along the front ── */}
        {[[2.2, 8.4], [4.6, 8.4]].map(([x, y], i, arr) => (i < arr.length - 1 ? <Rope key={i} a={[x, y]} b={[arr[i + 1][0], arr[i + 1][1]]} p={p} /> : null))}
        {[[9.4, 8.9], [11.8, 8.9], [14.2, 8.9]].map(([x, y], i, arr) => (i < arr.length - 1 ? <Rope key={`r${i}`} a={[x, y]} b={[arr[i + 1][0], arr[i + 1][1]]} p={p} /> : null))}
        <Stanchion x={2.2} y={8.4} p={p} />
        <Stanchion x={4.6} y={8.4} p={p} />
        <Stanchion x={9.4} y={8.9} p={p} />
        <Stanchion x={11.8} y={8.9} p={p} />
        <Stanchion x={14.2} y={8.9} p={p} />
      </g>

      {/* ── Club light cones from the ceiling, swaying ── */}
      {[
        { x: 360, c: 'url(#ac-cone)', a: 14 },
        { x: 720, c: 'url(#ac-cone2)', a: -10 },
        { x: 960, c: 'url(#ac-cone)', a: -18 },
      ].map((l, i) => (
        <g key={i} transform={`translate(${l.x} -20)`} style={{ mixBlendMode: 'screen' }}>
          <g>
            <animateTransform attributeName="transform" type="rotate" values={`${l.a};${l.a + (i % 2 ? 8 : -8)};${l.a}`} dur={dur(LOOP)} repeatCount="indefinite" />
            <polygon points="-14,0 14,0 150,760 -150,760" fill={l.c} filter="url(#ac-blur)" />
          </g>
        </g>
      ))}

      {/* whole-room pink flash on the denial */}
      <rect width="1200" height="900" fill={p.accent2} opacity="0">
        <animate attributeName="opacity" values="0;0;0.14;0.03;0.1;0;0" keyTimes={`0;${lt(moment - 0.005)};${lt(moment + 0.01)};${lt(moment + 0.03)};${lt(moment + 0.05)};${lt(moment + 0.09)};1`} dur={dur(LOOP)} repeatCount="indefinite" />
      </rect>
    </svg>
  );
}
