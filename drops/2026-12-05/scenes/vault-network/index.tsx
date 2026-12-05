import type { ReactNode } from 'react';
import { z } from 'zod';
import { color, text, toggle } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, SceneConfig } from '@/lib/types';
import { Flicker, IsoBox, IsoGrid, iso, rand, shade, type P3 } from '@/kit';

export const meta: AssetMeta = {
  kind: 'scene',
  name: 'Vault Network',
  description:
    'Deadbolt landing-page hero: one vault file on a central plinth hands out keys over light bridges to a laptop, a phone, a server rack and an AI agent. Key packets travel the links, lasers sweep, and once per loop the agent\'s grant runs out and is revoked in a magenta flash.',
  tags: ['hero', 'isometric', 'network', 'security', 'agents', 'animated svg'],
};

// Every SMIL duration divides this loop (6, 3, 2, 1.5, 1 s).
export const scene: SceneConfig = { width: 1200, height: 900, loop: 6 };

export const schema = z.object({
  label: text('File label').default('vault.bolt'),
  skyTop: color('Backdrop top').default('#0B0B0B'),
  skyBottom: color('Backdrop bottom').default('#1C0A24'),
  platform: color('Platforms').default('#2A2A2A'),
  monolith: color('Vault file').default('#E8F0DC'),
  accent: color('Key light').default('#C6FF00'),
  agent: color('Agent / revoke').default('#FF00E5'),
  pop: color('LEDs').default('#00F0FF'),
  lasers: toggle('Lasers').default(true),
  revoke: toggle('Revoke moment').default(true),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  ultraviolet: { skyTop: '#12001F', skyBottom: '#3A0060', platform: '#3D1466', monolith: '#FBEFFF', accent: '#B026FF', agent: '#FF2E88', pop: '#FFD600' },
  blueprint: { skyTop: '#0A2A66', skyBottom: '#1A5BC4', platform: '#134AA8', monolith: '#EAF2FF', accent: '#FFFFFF', agent: '#FFDD00', pop: '#7FB2FF', lasers: false },
  paper: { skyTop: '#F5F5F0', skyBottom: '#E3E6DA', platform: '#C9CDC0', monolith: '#FFFFFF', accent: '#5E8F00', agent: '#E3000F', pop: '#0078BF', lasers: false },
  calm: { revoke: false, lasers: false },
};

type P = z.infer<typeof schema>;

const U = 44;
const OX = 600;
const OY = 205;
const LOOP = scene.loop;
const INK = 'rgba(0,0,0,0.6)';

// World → screen, relative to the world group (which is translated by OX, OY once,
// so the kit's Iso* helpers and our own points share one origin).
const S = (p: P3): [number, number] => iso(p, U);

/** Group that bobs gently in place (SMIL, seamless). */
function Bob({ children, amp = 4, dur = 3, begin = 0 }: { children: ReactNode; amp?: number; dur?: number; begin?: number }) {
  return (
    <g>
      <animateTransform attributeName="transform" type="translate" values={`0 0;0 ${-amp};0 0`} dur={`${dur}s`} begin={`-${begin}s`} repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.45 0 0.55 1;0.45 0 0.55 1" />
      {children}
    </g>
  );
}

/** Local 2D frame on a left-facing wall (plane y = const): u runs along +x, v runs down. */
const leftFace = (p: P3) => {
  const [x, y] = S(p);
  return `matrix(0.866 0.5 0 1 ${x} ${y})`;
};
/** Local 2D frame on a right-facing wall (plane x = const): u runs along +y, v runs down. */
const rightFace = (p: P3) => {
  const [x, y] = S(p);
  return `matrix(-0.866 0.5 0 1 ${x} ${y})`;
};

/** A floating platform slab with glowing trim and a soft shadow far below. */
function Platform({ cx, cy, z, size, p }: { cx: number; cy: number; z: number; size: number; p: P }) {
  const h = size / 2;
  const [sx, sy] = S([cx, cy, -1.2]);
  return (
    <g>
      <ellipse cx={sx} cy={sy + 30} rx={size * U * 0.8} ry={size * U * 0.32} fill="#000" opacity="0.35" filter="url(#vn-blur)" />
      <IsoBox x={cx - h} y={cy - h} z={z - 0.5} w={size} d={size} h={0.5} color={p.platform} u={U} ink={{ stroke: INK }} />
      {/* glowing trim on the two visible top edges */}
      <polyline points={[S([cx + h, cy - h, z]), S([cx + h, cy + h, z]), S([cx - h, cy + h, z])].map((q) => q.join(',')).join(' ')} fill="none" stroke={p.accent} strokeWidth="1.6" opacity="0.7" />
      {/* underside spike, so the slab reads as floating */}
      <polygon points={[S([cx - h, cy + h, z - 0.5]), S([cx + h, cy + h, z - 0.5]), S([cx, cy, z - 1.6])].map((q) => q.join(',')).join(' ')} fill={shade(p.platform, -0.45)} stroke={INK} strokeWidth="1" />
      <polygon points={[S([cx + h, cy - h, z - 0.5]), S([cx + h, cy + h, z - 0.5]), S([cx, cy, z - 1.6])].map((q) => q.join(',')).join(' ')} fill={shade(p.platform, -0.3)} stroke={INK} strokeWidth="1" />
    </g>
  );
}

/** A light bridge with dashes flowing toward the satellite and key packets riding it. */
function Link({ a, b, p, seed, revocable }: { a: P3; b: P3; p: P; seed: number; revocable?: boolean }) {
  const [ax, ay] = S(a);
  const [bx, by] = S(b);
  const path = `M${ax.toFixed(1)},${ay.toFixed(1)} L${bx.toFixed(1)},${by.toFixed(1)}`;
  const cut = revocable && p.revoke;
  // keyTimes for the revoke: link alive until 0.6, magenta flash, gone, restored at 0.92.
  const alive = cut ? { values: '1;1;0;0;1;1', keyTimes: '0;0.6;0.66;0.9;0.94;1' } : null;
  return (
    <g>
      <path d={path} stroke={p.accent} strokeWidth="8" opacity="0.12" strokeLinecap="round" filter="url(#vn-blur)">
        {alive && <animate attributeName="opacity" values="0.12;0.12;0;0;0.12;0.12" keyTimes={alive.keyTimes} dur={`${LOOP}s`} repeatCount="indefinite" />}
      </path>
      <path d={path} stroke={p.accent} strokeWidth="2.2" strokeDasharray="10 8" strokeLinecap="round" fill="none">
        <animate attributeName="stroke-dashoffset" values="36;0" dur="1s" repeatCount="indefinite" />
        {alive && <animate attributeName="opacity" values={alive.values} keyTimes={alive.keyTimes} dur={`${LOOP}s`} repeatCount="indefinite" />}
      </path>
      {cut && (
        <path d={path} stroke={p.agent} strokeWidth="5" strokeLinecap="round" fill="none" opacity="0" filter="url(#vn-glow)">
          <animate attributeName="opacity" values="0;0;1;0.2;0.9;0;0" keyTimes="0;0.6;0.61;0.63;0.645;0.7;1" dur={`${LOOP}s`} repeatCount="indefinite" />
        </path>
      )}
      {/* key packets: little glowing diamonds riding the link */}
      {[0, 1].map((j) => (
        <g key={j} opacity={cut ? undefined : 1}>
          <animateMotion dur="2s" begin={`-${((seed * 0.37 + j) % 2).toFixed(2)}s`} repeatCount="indefinite" path={path} />
          {cut && <animate attributeName="opacity" values="1;1;0;0;1" keyTimes="0;0.58;0.6;0.94;1" dur={`${LOOP}s`} repeatCount="indefinite" />}
          <rect x="-5" y="-5" width="10" height="10" transform="rotate(45)" fill={j ? p.pop : p.accent} filter="url(#vn-glow)" />
        </g>
      ))}
    </g>
  );
}

function Lasers({ p }: { p: P }) {
  const beams = [
    { x: 120, c: p.accent, from: -18, to: 14, dur: 6 },
    { x: 1080, c: p.agent, from: 16, to: -14, dur: 6 },
    { x: 360, c: p.pop, from: -6, to: 22, dur: 3 },
    { x: 840, c: p.accent, from: 8, to: -20, dur: 3 },
  ];
  return (
    <g style={{ mixBlendMode: 'screen' }}>
      {beams.map((b, i) => (
        <g key={i}>
          <animateTransform attributeName="transform" type="rotate" values={`${b.from} ${b.x} -20;${b.to} ${b.x} -20;${b.from} ${b.x} -20`} dur={`${b.dur}s`} repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.45 0 0.55 1;0.45 0 0.55 1" />
          <polygon points={`${b.x - 2},-20 ${b.x + 2},-20 ${b.x + 26},920 ${b.x - 26},920`} fill={b.c} opacity="0.12" />
          <line x1={b.x} y1={-20} x2={b.x} y2={920} stroke={b.c} strokeWidth="1.2" opacity="0.45" />
        </g>
      ))}
    </g>
  );
}

function Specks() {
  const out: ReactNode[] = [];
  for (let i = 0; i < 46; i++) {
    const dur = [2, 3, 6][i % 3];
    out.push(
      <circle key={i} cx={rand(i * 3.1) * 1200} cy={rand(i * 7.7) * 520} r={0.6 + rand(i * 1.3) * 1.6} fill="#ffffff">
        <animate attributeName="opacity" values="0.1;0.8;0.1" dur={`${dur}s`} begin={`-${(rand(i * 5.9) * dur).toFixed(2)}s`} repeatCount="indefinite" />
      </circle>,
    );
  }
  return <g>{out}</g>;
}

export default function VaultNetwork(p: P) {
  const dark = parseInt(p.skyTop.slice(1, 3), 16) < 0x80;
  // Satellite tops (world coordinates).
  const C: P3 = [6.5, 6.5, 0.6];
  const back: P3 = [1, 1, 2.2];
  const right: P3 = [12, 1.5, 1];
  const left: P3 = [1.5, 12, 1];
  const front: P3 = [12, 12, 0];
  const hub: P3 = [6.5, 6.5, 2.4];
  const at = (q: P3, dz = 0.2): P3 => [q[0], q[1], q[2] + dz];

  // Robot head screen anchors for the HUD grant bar.
  const [rbx, rby] = S([12, 12, 2.2]);

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">
      <defs>
        <linearGradient id="vn-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.skyTop} />
          <stop offset="1" stopColor={p.skyBottom} />
        </linearGradient>
        <radialGradient id="vn-pool">
          <stop offset="0" stopColor={p.accent} stopOpacity="0.4" />
          <stop offset="1" stopColor={p.accent} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="vn-haze">
          <stop offset="0" stopColor={p.agent} stopOpacity="0.28" />
          <stop offset="1" stopColor={p.agent} stopOpacity="0" />
        </radialGradient>
        <filter id="vn-glow" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="4" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="vn-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="8" />
        </filter>
      </defs>

      {/* ── Backdrop: warehouse dark, haze, lasers, floor grid ── */}
      <rect width="1200" height="900" fill="url(#vn-sky)" />
      {dark && <Specks />}
      <ellipse cx="600" cy="420" rx="620" ry="380" fill="url(#vn-haze)" />
      {p.lasers && <Lasers p={p} />}
      <g transform={`translate(${OX} ${OY + 110})`} opacity={dark ? 0.5 : 0.7}>
        <IsoGrid x={-2} y={-2} w={18} d={18} u={U} color={dark ? p.accent : shade(p.platform, -0.4)} opacity={0.14} />
      </g>

      <g transform={`translate(${OX} ${OY})`}>
      {/* ── Links first, so platforms sit on top of their ends ── */}
      <Link a={hub} b={at(back, 0.9)} p={p} seed={1} />
      <Link a={hub} b={at(right, 1.4)} p={p} seed={2} />
      <Link a={hub} b={at(left, 0.9)} p={p} seed={3} />
      <Link a={hub} b={at(front, 1.6)} p={p} seed={4} revocable />

      {/* ── Back: phone ── */}
      <Bob amp={5} dur={3} begin={0.4}>
        <Platform cx={back[0]} cy={back[1]} z={back[2]} size={2.4} p={p} />
        <IsoBox x={0.65} y={1} z={back[2]} w={0.8} d={0.14} h={1.4} color={shade(p.platform, -0.3)} u={U} ink={{ stroke: INK }} />
        <g transform={leftFace([0.7, 1.14, back[2] + 1.33])}>
          <rect x="2" y="2" width={0.7 * U - 4} height={1.26 * U} rx="3" fill={shade(p.platform, -0.6)} />
          <rect x="6" y="10" width="14" height="4" rx="2" fill={p.accent}>
            <Flicker dur={LOOP} seed={3} low={0.4} />
          </rect>
          <rect x="6" y="20" width="10" height="3" rx="1.5" fill={p.pop} opacity="0.8" />
          <circle cx={0.35 * U} cy="34" r="6" fill="none" stroke={p.accent} strokeWidth="2" />
        </g>
      </Bob>

      {/* ── Right: server rack with blinking LEDs ── */}
      <Bob amp={4} dur={3} begin={1.3}>
        <Platform cx={right[0]} cy={right[1]} z={right[2]} size={2.8} p={p} />
        <IsoBox x={11.4} y={0.9} z={right[2]} w={1.2} d={1.2} h={2.2} color={shade(p.platform, -0.25)} u={U} ink={{ stroke: INK }} />
        <g transform={leftFace([11.4, 2.1, right[2] + 2.1])}>
          {Array.from({ length: 6 }, (_, r) => (
            <g key={r}>
              <rect x="3" y={4 + r * 12} width={1.2 * U - 6} height="8" rx="1.5" fill={shade(p.platform, -0.6)} />
              {[0, 1, 2].map((k) => (
                <circle key={k} cx={8 + k * 6} cy={8 + r * 12} r="1.8" fill={k === 2 ? p.agent : (r + k) % 2 ? p.pop : p.accent}>
                  <Flicker dur={[1, 2, 3][(r + k) % 3]} seed={r * 3 + k} low={0.15} />
                </circle>
              ))}
            </g>
          ))}
        </g>
      </Bob>

      {/* ── Left: laptop ── */}
      <Bob amp={4} dur={3} begin={2.1}>
        <Platform cx={left[0]} cy={left[1]} z={left[2]} size={2.8} p={p} />
        <IsoBox x={0.6} y={11.2} z={left[2]} w={1.8} d={1.3} h={0.1} color={shade(p.platform, 0.25)} u={U} ink={{ stroke: INK }} />
        <IsoBox x={0.6} y={11.1} z={left[2] + 0.1} w={1.8} d={0.1} h={1.15} color={shade(p.platform, 0.1)} u={U} ink={{ stroke: INK }} />
        <g transform={leftFace([0.68, 11.2, left[2] + 1.18])}>
          <rect x="2" y="2" width={1.64 * U} height={0.98 * U} rx="2" fill={shade(p.platform, -0.65)} />
          {[0, 1, 2, 3].map((r) => (
            <rect key={r} x="8" y={8 + r * 7} width={[34, 22, 40, 18][r]} height="3" rx="1.5" fill={r === 2 ? p.agent : p.accent} opacity={r === 0 ? 1 : 0.7} />
          ))}
          <rect x="8" y="8" width="3" height="3" fill={p.pop}>
            <animate attributeName="opacity" values="1;0;1" dur="1s" repeatCount="indefinite" calcMode="discrete" keyTimes="0;0.5;1" />
          </rect>
        </g>
      </Bob>

      {/* ── Centre: the vault file on its plinth ── */}
      {(() => {
        const [px, py] = S([C[0], C[1], 0.62]);
        return (
          <ellipse cx={px} cy={py} rx={4 * U} ry={2 * U} fill="url(#vn-pool)">
            <animate attributeName="opacity" values="0.6;1;0.6" dur="2s" repeatCount="indefinite" />
          </ellipse>
        );
      })()}
      <Platform cx={C[0]} cy={C[1]} z={C[2]} size={3.6} p={p} />
      <IsoBox x={5.2} y={5.6} z={C[2]} w={2.6} d={1.6} h={0.35} color={shade(p.platform, -0.15)} u={U} ink={{ stroke: INK }} />
      <Bob amp={6} dur={3}>
        <IsoBox x={5.6} y={6.1} z={C[2] + 0.55} w={1.8} d={0.6} h={2.8} color={p.monolith} u={U} ink={{ stroke: INK }} />
        {/* dog-ear fold on the top-left corner of the front face */}
        <polygon points={[S([5.6, 6.7, C[2] + 3.35]), S([6.05, 6.7, C[2] + 3.35]), S([5.6, 6.7, C[2] + 2.9])].map((q) => q.join(',')).join(' ')} fill={p.accent} stroke={INK} strokeWidth="1" />
        {/* the file's face: label, masked entries, scan line and the deadbolt dial */}
        <g transform={leftFace([5.6, 6.7, C[2] + 3.35])}>
          <text x="20" y="28" fontFamily={FONTS.majormono} fontSize="9.5" fill={shade(p.monolith, -0.7)} letterSpacing="0.6">
            {p.label}
          </text>
          {[0, 1, 2].map((r) => (
            <g key={r}>
              <circle cx="10" cy={40 + r * 9} r="2.4" fill={r === 2 ? p.agent : shade(p.monolith, -0.55)} />
              <rect x="16" y={38.5 + r * 9} width={[30, 40, 24][r]} height="3" rx="1.5" fill={r === 2 ? p.agent : shade(p.monolith, -0.4)} />
            </g>
          ))}
          <rect x="3" y="36" width={1.8 * U - 6} height="1.6" fill={p.accent} filter="url(#vn-glow)">
            <animate attributeName="y" values="34;64;34" dur="2s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0;1;0" dur="1s" repeatCount="indefinite" />
          </rect>
          <g transform={`translate(${0.9 * U} 74)`}>
            <circle r="17" fill={shade(p.platform, -0.5)} stroke={shade(p.monolith, -0.3)} strokeWidth="3" />
            <g>
              <animateTransform attributeName="transform" type="rotate" values="0;45;45;90;90;135;135;180;180;225;225;270;270;315;315;360" keyTimes="0;0.06;0.125;0.185;0.25;0.31;0.375;0.435;0.5;0.56;0.625;0.685;0.75;0.81;0.875;1" dur={`${LOOP}s`} repeatCount="indefinite" />
              <rect x="-1.5" y="-15" width="3" height="6" fill={p.accent} />
            </g>
            <circle cy="-2" r="4" fill={p.accent} filter="url(#vn-glow)" />
            <polygon points="-2,0 2,0 3.5,8 -3.5,8" fill={p.accent} />
          </g>
        </g>
        {/* status LED on the right face */}
        <g transform={rightFace([7.4, 6.2, C[2] + 3.1])}>
          <circle cx="-8" cy="4" r="3" fill={p.pop} filter="url(#vn-glow)">
            <animate attributeName="opacity" values="1;0.2;1" dur="1s" repeatCount="indefinite" />
          </circle>
        </g>
      </Bob>

      {/* ── Front: the AI agent and its time-boxed grant ── */}
      <Bob amp={4} dur={3} begin={0.9}>
        <Platform cx={front[0]} cy={front[1]} z={front[2]} size={2.8} p={p} />
        <IsoBox x={11.5} y={11.5} z={0} w={1} d={1} h={0.8} color={shade(p.platform, 0.35)} u={U} ink={{ stroke: INK }} />
        <IsoBox x={11.4} y={11.4} z={0.85} w={1.2} d={1.2} h={0.75} color={p.monolith} u={U} ink={{ stroke: INK }} />
        <g transform={leftFace([11.4, 12.6, 1.5])}>
          <rect x="5" y="6" width={1.2 * U - 10} height="14" rx="5" fill={shade(p.platform, -0.6)} />
          {[12, 30].map((ex) => (
            <rect key={ex} x={ex} y="10" width="6" height="6" rx="1.5" fill={p.pop} filter="url(#vn-glow)">
              <animate attributeName="height" values="6;6;0.8;6;6" keyTimes="0;0.4;0.43;0.46;1" dur="3s" repeatCount="indefinite" />
            </rect>
          ))}
        </g>
        {(() => {
          const [ax, ay] = S([12, 12, 1.6]);
          return (
            <g>
              <line x1={ax} y1={ay} x2={ax} y2={ay - 20} stroke={INK} strokeWidth="2" />
              <circle cx={ax} cy={ay - 22} r="4.5" fill={p.agent} filter="url(#vn-glow)">
                <animate attributeName="r" values="4.5;6;4.5" dur="1s" repeatCount="indefinite" />
              </circle>
            </g>
          );
        })()}
        {/* HUD grant bar: drains, then the revoke */}
        <g transform={`translate(${rbx - 46} ${rby - 64})`}>
          <rect width="92" height="22" rx="3" fill={dark ? 'rgba(0,0,0,0.6)' : 'rgba(255,255,255,0.8)'} stroke={p.agent} strokeWidth="1.2" />
          <text x="6" y="9" fontFamily={FONTS.majormono} fontSize="6.5" fill={dark ? '#F0FFE0' : '#111'} letterSpacing="0.4">
            agent grant
          </text>
          <rect x="6" y="13" width="80" height="4" rx="2" fill={dark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.12)'} />
          <rect x="6" y="13" width="80" height="4" rx="2" fill={p.agent}>
            {p.revoke ? (
              <animate attributeName="width" values="80;4;0;0;80;80" keyTimes="0;0.58;0.6;0.9;0.96;1" dur={`${LOOP}s`} repeatCount="indefinite" />
            ) : (
              <animate attributeName="width" values="80;30;80" dur={`${LOOP}s`} repeatCount="indefinite" />
            )}
          </rect>
        </g>
        {p.revoke && (
          <g transform={`translate(${rbx} ${rby - 30})`} opacity="0">
            <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.6;0.62;0.82;0.86;1" dur={`${LOOP}s`} repeatCount="indefinite" />
            <circle r="10" fill="none" stroke={p.agent} strokeWidth="3">
              <animate attributeName="r" values="10;10;80;80" keyTimes="0;0.6;0.72;1" dur={`${LOOP}s`} repeatCount="indefinite" />
              <animate attributeName="stroke-opacity" values="1;1;0;0" keyTimes="0;0.6;0.72;1" dur={`${LOOP}s`} repeatCount="indefinite" />
            </circle>
            <g transform="translate(40 -58)">
              <rect x="0" y="0" width="86" height="24" rx="3" fill={p.agent} />
              <text x="43" y="16" textAnchor="middle" fontFamily={FONTS.chakra} fontWeight="700" fontSize="12" fill="#0B0B0B" letterSpacing="1.5">
                REVOKED
              </text>
            </g>
          </g>
        )}
      </Bob>
      </g>

      {/* the key line: one acid horizon sweep across the scene */}
      <rect x="0" y="0" width="1200" height="1.5" fill={p.accent} opacity="0.5">
        <animate attributeName="y" values="120;820;120" dur={`${LOOP}s`} repeatCount="indefinite" />
      </rect>
    </svg>
  );
}
