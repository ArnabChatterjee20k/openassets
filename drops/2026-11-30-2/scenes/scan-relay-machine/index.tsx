import { z } from 'zod';
import { color, text } from '@/lib/params';
import type { AssetMeta, SceneConfig } from '@/lib/types';
import { Face, Flicker, IsoBox, IsoCylinder, iso, pts, rand, shade, type P3 } from '@/kit';

export const meta: AssetMeta = {
  kind: 'scene',
  name: 'Scan Relay Machine',
  description:
    'Landing-page hero for Tonerpost: on a desert-dusk plinth a copier scans pages onto a conveyor, they pass under a glowing OAuth arch where a key turns, fold into envelopes and disappear into a Microsoft 365-style inbox tower that flashes gold on delivery. Loops seamlessly.',
  tags: ['hero', 'isometric', 'process', 'email', 'copier', 'animated svg'],
};

// Every SMIL duration divides this loop (6, 3, 2, 1.5, 1 s).
export const scene: SceneConfig = { width: 1200, height: 900, loop: 6 };

export const schema = z.object({
  sign: text('Plinth sign').default('TONERPOST RELAY'),
  gate: text('Arch label').default('OAUTH 2.0'),
  skyTop: color('Sky top').default('#1E1222'),
  skyBottom: color('Sky bottom').default('#8A3B4E'),
  sun: color('Sun').default('#FF8E5E'),
  sand: color('Plinth').default('#D9A27E'),
  machine: color('Machines').default('#FFE9D6'),
  trim: color('Trim').default('#45293F'),
  light: color('Scan light').default('#FF8E5E'),
  seal: color('Envelope seal').default('#E5487A'),
  glow: color('Delivered glow').default('#FFD27F'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  night: { skyTop: '#0B0710', skyBottom: '#2B1B2E', sun: '#E5487A', sand: '#8C6A64', glow: '#FFD27F' },
  day: { skyTop: '#F4C7A1', skyBottom: '#FFE9D6', sun: '#FFD27F', sand: '#E6C29A', trim: '#5B2B45', machine: '#FFFFFF' },
  cherry: { skyTop: '#2A0A10', skyBottom: '#7A1A2C', sun: '#F7B32B', sand: '#C98B74', trim: '#3F1019', light: '#F7B32B', seal: '#E3173E', glow: '#F7B32B' },
  frost: { skyTop: '#9FB8C8', skyBottom: '#E9EEF1', sun: '#F2B134', sand: '#C9D6DE', machine: '#FFFFFF', trim: '#17242E', light: '#E4572E', seal: '#2F6F8F', glow: '#E4572E' },
};

type P = z.infer<typeof schema>;

const U = 50;
const OX = 484;
const OY = 262;
const LOOP = scene.loop;
const C30 = Math.cos(Math.PI / 6);
const INK = 'rgba(30,14,28,0.65)';
const ink = { stroke: INK, strokeWidth: 1.3 };

const S = (p: P3) => iso(p, U);
const poly = (ps: P3[]) => pts(ps, U);

/** Belt geometry. Items ride along +x on the belt top. */
const BELT = { x0: 4.2, x1: 11.6, y0: 3.3, y1: 4.7, z: 1.1 };
const TRAVEL = 7; // world units an item travels in one ride
const RIDE = 3; // seconds per ride (divides LOOP)
const [DX, DY] = S([TRAVEL, 0, 0]);
const SUN = { x: 950, y: 200, r: 140 };

function Shadow({ x, y, w, d, h, z = 0.01 }: { x: number; y: number; w: number; d: number; h: number; z?: number }) {
  const l = h * 0.5;
  return <polygon points={poly([[x, y + d, z], [x + w, y + d, z], [x + w - l * 0.2, y + d + l, z], [x - l * 0.2, y + d + l, z]])} fill="#1a0c17" opacity="0.28" filter="url(#sr-blur)" />;
}

/** A page lying on the belt (flat quad + text lines). */
function Page({ x, p }: { x: number; p: P }) {
  const z = BELT.z + 0.02;
  const y0 = BELT.y0 + 0.25;
  return (
    <g>
      <polygon points={poly([[x, y0, z], [x + 0.75, y0, z], [x + 0.75, y0 + 0.95, z], [x, y0 + 0.95, z]])} fill="#FFFDF8" stroke={INK} strokeWidth="1" />
      {[0.2, 0.4, 0.6].map((t) => (
        <polyline key={t} points={poly([[x + 0.15, y0 + 0.15 + t * 0.9, z], [x + 0.6, y0 + 0.15 + t * 0.9, z]])} stroke={shade(p.trim, 0.3)} strokeWidth="1.4" opacity="0.6" fill="none" />
      ))}
    </g>
  );
}

/** A sealed envelope standing slightly up on the belt (thin box with flap lines). */
function Envelope({ x, p }: { x: number; p: P }) {
  const z = BELT.z + 0.02;
  const y0 = BELT.y0 + 0.2;
  const w = 0.7;
  const d = 1;
  return (
    <g>
      <IsoBox x={x} y={y0} z={z} w={w} d={d} h={0.12} color={p.machine} u={U} ink={ink} />
      <polyline points={poly([[x, y0, z + 0.12], [x + w * 0.55, y0 + d / 2, z + 0.12], [x, y0 + d, z + 0.12]])} stroke={INK} strokeWidth="1.1" fill="none" />
      {(() => {
        const [cx, cy] = S([x + w * 0.55, y0 + d / 2, z + 0.12]);
        return <ellipse cx={cx} cy={cy} rx="5" ry="3.2" fill={p.seal} />;
      })()}
    </g>
  );
}

/** One item: a page that becomes an envelope as it passes the arch. */
function Rider({ begin, p }: { begin: number; p: P }) {
  const x = BELT.x0 + 0.1;
  const swap = 0.455; // fraction of the ride where the arch is
  return (
    <g>
      <animateTransform attributeName="transform" type="translate" values={`0,0;${DX},${DY}`} dur={`${RIDE}s`} begin={`${begin}s`} repeatCount="indefinite" />
      <g>
        <animate attributeName="opacity" values="0;1;1;0;0" keyTimes={`0;0.04;${swap - 0.01};${swap};1`} dur={`${RIDE}s`} begin={`${begin}s`} repeatCount="indefinite" />
        <Page x={x} p={p} />
      </g>
      <g>
        <animate attributeName="opacity" values="0;0;1;1;0" keyTimes={`0;${swap - 0.01};${swap};0.93;1`} dur={`${RIDE}s`} begin={`${begin}s`} repeatCount="indefinite" />
        <Envelope x={x} p={p} />
      </g>
    </g>
  );
}

function Cactus({ x, y, s, p }: { x: number; y: number; s: number; p: P }) {
  const green = '#5E8C61';
  const [bx, by] = S([x, y, 0.5 * s]);
  return (
    <g>
      <ellipse cx={S([x, y, 0])[0] - 10 * s} cy={S([x, y, 0])[1] + 6 * s} rx={22 * s} ry={8 * s} fill="#1a0c17" opacity="0.25" filter="url(#sr-blur)" />
      <IsoCylinder x={x} y={y} r={0.32 * s} h={0.5 * s} color={shade(p.light, -0.2)} u={U} ink={ink} />
      <path
        d={`M${bx - 7 * s},${by} L${bx - 7 * s},${by - 46 * s} A${7 * s},${7 * s} 0 0 1 ${bx + 7 * s},${by - 46 * s} L${bx + 7 * s},${by} Z`}
        fill={green}
        stroke={INK}
        strokeWidth="1.2"
      />
      <path d={`M${bx - 7 * s},${by - 22 * s} L${bx - 16 * s},${by - 22 * s} L${bx - 16 * s},${by - 34 * s}`} fill="none" stroke={green} strokeWidth={8 * s} strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M${bx + 7 * s},${by - 28 * s} L${bx + 15 * s},${by - 28 * s} L${bx + 15 * s},${by - 40 * s}`} fill="none" stroke={green} strokeWidth={8 * s} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={bx} cy={by - 52 * s} r={3.5 * s} fill={p.seal} />
    </g>
  );
}

export default function ScanRelayMachine(p: P) {
  const dayish = parseInt(p.skyTop.slice(1, 3), 16) > 120;

  // Copier on the left, back.
  const cop = { x: 0.9, y: 2.3, w: 3.1, d: 3.1, h: 2.2 };
  const copTop = cop.h;
  // Arch over the belt.
  const arch = { x: 7.3, w: 0.6 };
  // Inbox tower on the right.
  const tow = { x: 11.6, y: 2.2, w: 2.3, d: 2.9, h: 4.6 };
  const [keyX, keyY] = S([arch.x + arch.w / 2, (BELT.y0 + BELT.y1) / 2, 3.35]);
  const [ringX, ringY] = S([tow.x + tow.w / 2, tow.y + tow.d / 2, tow.h + 1.2]);
  const signAt = S([1.2, 9, -0.38]);
  const gateAt = S([arch.x - 0.05, BELT.y1 + 0.6, 2.95]);

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 ${scene.width} ${scene.height}`}>
      <defs>
        <linearGradient id="sr-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.skyTop} />
          <stop offset="0.75" stopColor={p.skyBottom} />
          <stop offset="1" stopColor={shade(p.skyBottom, 0.15)} />
        </linearGradient>
        <linearGradient id="sr-sun" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.glow} />
          <stop offset="1" stopColor={p.sun} />
        </linearGradient>
        <radialGradient id="sr-halo">
          <stop offset="0" stopColor={p.sun} stopOpacity="0.5" />
          <stop offset="1" stopColor={p.sun} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="sr-pool">
          <stop offset="0" stopColor={p.light} stopOpacity="0.55" />
          <stop offset="1" stopColor={p.light} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="sr-gold">
          <stop offset="0" stopColor={p.glow} stopOpacity="0.9" />
          <stop offset="1" stopColor={p.glow} stopOpacity="0" />
        </radialGradient>
        <linearGradient id="sr-curtain" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.light} stopOpacity="0.75" />
          <stop offset="1" stopColor={p.light} stopOpacity="0.1" />
        </linearGradient>
        <filter id="sr-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
        <filter id="sr-glow" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="4" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* ── Sky ── */}
      <rect width={scene.width} height={scene.height} fill="url(#sr-sky)" />
      {Array.from({ length: 40 }, (_, i) => {
        const x = rand(i * 3.3) * scene.width;
        const y = rand(i * 7.1) * 420;
        const r = 0.8 + rand(i * 1.7) * 1.6;
        const dur = [1.5, 2, 3][i % 3];
        return (
          <circle key={i} cx={x} cy={y} r={r} fill="#FFF4E6" opacity={dayish ? 0 : 0.8}>
            <animate attributeName="opacity" values={dayish ? '0;0;0' : '0.9;0.25;0.9'} dur={`${dur}s`} begin={`-${rand(i * 9.9) * dur}s`} repeatCount="indefinite" />
          </circle>
        );
      })}
      <circle cx={SUN.x} cy={SUN.y} r={SUN.r * 2.2} fill="url(#sr-halo)">
        <animate attributeName="r" values={`${SUN.r * 2.1};${SUN.r * 2.35};${SUN.r * 2.1}`} dur="6s" repeatCount="indefinite" />
      </circle>
      <circle cx={SUN.x} cy={SUN.y} r={SUN.r} fill="url(#sr-sun)" />
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={SUN.x - SUN.r - 4} y={SUN.y + 30 + i * 28} width={SUN.r * 2 + 8} height={3 + i * 3} fill={p.skyBottom} opacity="0.95" />
      ))}
      {/* Drifting cloud bands */}
      {[
        { x: 120, y: 170, w: 220, k: 0 },
        { x: 760, y: 330, w: 300, k: 1 },
        { x: 380, y: 90, w: 160, k: 2 },
      ].map((c) => (
        <g key={c.k} opacity={dayish ? 0.7 : 0.35}>
          <animateTransform attributeName="transform" type="translate" values={`0,0;${c.k % 2 ? -36 : 36},0;0,0`} dur="6s" repeatCount="indefinite" />
          <rect x={c.x} y={c.y} width={c.w} height={10} rx={5} fill={dayish ? '#FFFFFF' : shade(p.skyBottom, 0.25)} />
          <rect x={c.x + c.w * 0.2} y={c.y + 16} width={c.w * 0.6} height={8} rx={4} fill={dayish ? '#FFFFFF' : shade(p.skyBottom, 0.25)} />
        </g>
      ))}
      {/* A paper plane crossing the sun */}
      <g>
        <animateMotion path={`M-60,300 C 300,180 700,${SUN.y - 40} 1300,140`} dur="6s" repeatCount="indefinite" rotate="auto" />
        <path d="M-14,-6 L16,0 L-14,7 L-8,0 Z" fill={dayish ? p.trim : '#FFF4E6'} stroke={INK} strokeWidth="1" />
      </g>

      <g transform={`translate(${OX} ${OY})`}>
        {/* ── Plinth ── */}
        <ellipse cx={S([7, 4.5, -2])[0]} cy={S([7, 4.5, -2])[1] + 40} rx={430} ry={70} fill="#120810" opacity="0.35" filter="url(#sr-blur)" />
        <IsoBox x={0} y={0} z={-1.2} w={14.4} d={9} h={1.2} color={shade(p.sand, -0.15)} u={U} ink={ink} />
        <polygon points={poly([[0.3, 0.3, 0.01], [14.1, 0.3, 0.01], [14.1, 8.7, 0.01], [0.3, 8.7, 0.01]])} fill={shade(p.sand, 0.1)} stroke={shade(p.sand, -0.3)} strokeWidth="1" />
        {/* Dune ripples on the plinth top */}
        {[1.4, 2.4, 7.4, 8.1].map((yy, i) => (
          <path key={yy} d={`M${S([0.8 + i, yy, 0.02]).join(',')} Q ${S([3 + i, yy - 0.4, 0.02]).join(',')} ${S([5 + i, yy, 0.02]).join(',')}`} stroke={shade(p.sand, -0.12)} strokeWidth="2" fill="none" opacity="0.7" />
        ))}
        {/* Sign on the plinth's front-left face */}
        <g transform={`translate(${signAt[0]} ${signAt[1]}) matrix(${C30}, 0.5, 0, 1, 0, 0)`}>
          <text x="0" y="0" fontFamily="'Space Mono', ui-monospace, monospace" fontWeight="700" fontSize="24" letterSpacing="6" fill={p.trim}>
            {p.sign}
          </text>
        </g>

        {/* Paper reams behind the copier */}
        <IsoBox x={0.6} y={0.6} w={1.2} d={1.2} h={0.5} color="#FFFDF8" u={U} ink={ink} />
        <IsoBox x={0.6} y={0.6} z={0.5} w={1.2} d={1.2} h={0.12} color={p.seal} u={U} ink={ink} />
        <IsoBox x={0.65} y={0.65} z={0.62} w={1.1} d={1.1} h={0.45} color="#FFFDF8" u={U} ink={ink} />

        <Shadow x={cop.x} y={cop.y} w={cop.w} d={cop.d} h={cop.h} />
        <Shadow x={tow.x} y={tow.y} w={tow.w} d={tow.d} h={tow.h} />

        {/* ── Copier ── */}
        <IsoBox x={cop.x} y={cop.y} w={cop.w} d={cop.d} h={0.35} color={p.trim} u={U} ink={ink} />
        <IsoBox x={cop.x + 0.05} y={cop.y + 0.05} z={0.35} w={cop.w - 0.1} d={cop.d - 0.1} h={copTop - 0.35} color={p.machine} u={U} ink={ink} />
        {/* paper drawer lines on the left face */}
        {[0.75, 1.25].map((zz) => (
          <polyline key={zz} points={poly([[cop.x + 0.3, cop.y + cop.d - 0.05, zz], [cop.x + cop.w - 0.3, cop.y + cop.d - 0.05, zz]])} stroke={shade(p.machine, -0.35)} strokeWidth="1.4" fill="none" />
        ))}
        {/* output slot on the right face, facing the belt */}
        <polygon points={poly([[cop.x + cop.w - 0.05, BELT.y0 + 0.15, 1.05], [cop.x + cop.w - 0.05, BELT.y1 - 0.15, 1.05], [cop.x + cop.w - 0.05, BELT.y1 - 0.15, 1.3], [cop.x + cop.w - 0.05, BELT.y0 + 0.15, 1.3]])} fill="#1a0c17" />
        {/* glowing platen */}
        <polygon points={poly([[cop.x + 0.3, cop.y + 0.3, copTop + 0.01], [cop.x + cop.w - 0.9, cop.y + 0.3, copTop + 0.01], [cop.x + cop.w - 0.9, cop.y + cop.d - 0.3, copTop + 0.01], [cop.x + 0.3, cop.y + cop.d - 0.3, copTop + 0.01]])} fill={p.light} filter="url(#sr-glow)">
          <animate attributeName="opacity" values="0.75;1;0.75" dur="1.5s" repeatCount="indefinite" />
        </polygon>
        {/* scan bar sweeping along the platen */}
        <g>
          <animateTransform attributeName="transform" type="translate" values={`0,0;${S([cop.w - 1.4, 0, 0]).join(',')};0,0`} dur="1.5s" repeatCount="indefinite" calcMode="spline" keySplines="0.45 0 0.55 1;0.45 0 0.55 1" keyTimes="0;0.5;1" />
          <polyline points={poly([[cop.x + 0.4, cop.y + 0.3, copTop + 0.02], [cop.x + 0.4, cop.y + cop.d - 0.3, copTop + 0.02]])} stroke="#FFF8EC" strokeWidth="5" strokeLinecap="round" filter="url(#sr-glow)" />
        </g>
        {/* control panel + LED */}
        <IsoBox x={cop.x + cop.w - 0.75} y={cop.y + 0.3} z={copTop} w={0.55} d={cop.d - 0.6} h={0.18} color={p.trim} u={U} ink={ink} />
        {(() => {
          const [lx, ly] = S([cop.x + cop.w - 0.45, cop.y + cop.d - 0.6, copTop + 0.2]);
          return (
            <circle cx={lx} cy={ly} r="4" fill={p.glow} filter="url(#sr-glow)">
              <animate attributeName="opacity" values="1;0.2;1" dur="1s" repeatCount="indefinite" />
            </circle>
          );
        })()}
        {/* lid propped open, hinged at the back edge */}
        <polygon
          points={poly([[cop.x + 0.1, cop.y + 0.1, copTop + 0.05], [cop.x + 0.1, cop.y + cop.d - 0.1, copTop + 0.05], [cop.x - 0.55, cop.y + cop.d - 0.1, copTop + 1.45], [cop.x - 0.55, cop.y + 0.1, copTop + 1.45]])}
          fill={shade(p.trim, 0.12)}
          stroke={INK}
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
        <polygon
          points={poly([[cop.x - 0.55, cop.y + 0.1, copTop + 1.45], [cop.x - 0.55, cop.y + cop.d - 0.1, copTop + 1.45], [cop.x - 0.6, cop.y + cop.d - 0.1, copTop + 1.3], [cop.x - 0.6, cop.y + 0.1, copTop + 1.3]])}
          fill={shade(p.trim, -0.3)}
          stroke={INK}
          strokeWidth="1"
        />

        {/* ── Conveyor ── */}
        {[BELT.x0 + 0.4, 7.8, BELT.x1 - 0.6].map((lx) => (
          <g key={lx}>
            <IsoBox x={lx} y={BELT.y0 + 0.1} w={0.18} d={0.18} h={BELT.z - 0.15} color={p.trim} u={U} ink={ink} />
            <IsoBox x={lx} y={BELT.y1 - 0.28} w={0.18} d={0.18} h={BELT.z - 0.15} color={p.trim} u={U} ink={ink} />
          </g>
        ))}
        <IsoBox x={BELT.x0} y={BELT.y0} z={BELT.z - 0.15} w={BELT.x1 - BELT.x0} d={BELT.y1 - BELT.y0} h={0.15} color={shade(p.trim, 0.1)} u={U} ink={ink} />
        {/* belt tread moving along x */}
        <g stroke={shade(p.trim, 0.35)} strokeWidth="2">
          <polyline points={poly([[BELT.x0, BELT.y0 + 0.2, BELT.z + 0.005], [BELT.x1, BELT.y0 + 0.2, BELT.z + 0.005]])} fill="none" strokeDasharray="6 10">
            <animate attributeName="stroke-dashoffset" values="0;-16" dur="1s" repeatCount="indefinite" />
          </polyline>
          <polyline points={poly([[BELT.x0, BELT.y1 - 0.2, BELT.z + 0.005], [BELT.x1, BELT.y1 - 0.2, BELT.z + 0.005]])} fill="none" strokeDasharray="6 10">
            <animate attributeName="stroke-dashoffset" values="0;-16" dur="1s" repeatCount="indefinite" />
          </polyline>
        </g>

        {/* Arch back pillar (behind the belt items) */}
        <IsoBox x={arch.x} y={BELT.y0 - 0.55} w={arch.w} d={0.5} h={3} color={p.machine} u={U} ink={ink} />

        {/* Items riding the belt: three, a beat apart */}
        <Rider begin={0} p={p} />
        <Rider begin={-1} p={p} />
        <Rider begin={-2} p={p} />

        {/* Light curtain inside the arch */}
        <polygon points={poly([[arch.x + 0.3, BELT.y0 - 0.05, BELT.z], [arch.x + 0.3, BELT.y1 + 0.05, BELT.z], [arch.x + 0.3, BELT.y1 + 0.05, 2.9], [arch.x + 0.3, BELT.y0 - 0.05, 2.9]])} fill="url(#sr-curtain)" style={{ mixBlendMode: 'screen' }}>
          <animate attributeName="opacity" values="0.55;0.9;0.55" dur="1s" repeatCount="indefinite" />
        </polygon>
        {/* Arch front pillar + lintel */}
        <IsoBox x={arch.x} y={BELT.y1 + 0.05} w={arch.w} d={0.5} h={3} color={p.machine} u={U} ink={ink} />
        <IsoBox x={arch.x - 0.1} y={BELT.y0 - 0.65} z={3} w={arch.w + 0.2} d={BELT.y1 - BELT.y0 + 1.3} h={0.7} color={p.trim} u={U} ink={ink} />
        {/* label on the lintel's left face */}
        <g transform={`translate(${gateAt[0]} ${gateAt[1]}) matrix(${C30}, 0.5, 0, 1, 0, 0)`}>
          <text x="0" y="0" fontFamily="'Space Mono', ui-monospace, monospace" fontWeight="700" fontSize="12" letterSpacing="1" fill={p.glow}>
            {p.gate}
          </text>
        </g>
        {/* turning key above the arch */}
        <circle cx={keyX} cy={keyY - 26} r="22" fill={p.light} opacity="0.35" filter="url(#sr-blur)" />
        <g transform={`translate(${keyX} ${keyY - 26})`}>
          <g>
            <animateTransform attributeName="transform" type="rotate" values="0;0;90;90;0" keyTimes="0;0.3;0.45;0.8;1" dur="1s" repeatCount="indefinite" />
            <circle cx="-8" cy="0" r="8" fill="none" stroke={p.glow} strokeWidth="4" />
            <path d="M0,0 L16,0 M11,0 L11,6 M15,0 L15,5" stroke={p.glow} strokeWidth="4" strokeLinecap="round" />
          </g>
        </g>

        {/* Site connector box in front of the belt, cabled to the arch */}
        <path d={`M${S([9.2, 6.2, 0.4]).join(',')} C ${S([8.8, 5.6, 0.1]).join(',')} ${S([8.2, 5.4, 0.05]).join(',')} ${S([arch.x + 0.3, BELT.y1 + 0.55, 0.3]).join(',')}`} stroke={p.trim} strokeWidth="3.5" fill="none" />
        <Shadow x={8.9} y={6} w={1.3} d={1} h={0.8} />
        <IsoBox x={8.9} y={6} w={1.3} d={1} h={0.7} color={p.machine} u={U} ink={ink} />
        {[0, 1, 2].map((i) => {
          const [lx, ly] = S([9.15 + i * 0.35, 7.01, 0.35]);
          return (
            <rect key={i} x={lx - 4} y={ly - 2} width="8" height="4" rx="1" fill={p.light}>
              <animate attributeName="opacity" values="1;0.2;0.2;1" keyTimes="0;0.33;0.9;1" dur="1.5s" begin={`-${i * 0.5}s`} repeatCount="indefinite" />
            </rect>
          );
        })}
        {[9.2, 9.9].map((ax, i) => {
          const [a1, b1] = S([ax, 6.2, 0.7]);
          return (
            <g key={ax}>
              <line x1={a1} y1={b1} x2={a1 + (i ? 8 : -8)} y2={b1 - 34} stroke={p.trim} strokeWidth="3" strokeLinecap="round" />
              <circle cx={a1 + (i ? 8 : -8)} cy={b1 - 36} r="3" fill={p.glow}>
                <animate attributeName="opacity" values="1;0.3;1" dur="2s" begin={`-${i}s`} repeatCount="indefinite" />
              </circle>
            </g>
          );
        })}

        {/* ── Inbox tower ── */}
        <IsoBox x={tow.x} y={tow.y} w={tow.w} d={tow.d} h={tow.h} color={p.trim} u={U} ink={ink} />
        {/* mail slots on both faces, lighting up as mail lands */}
        {Array.from({ length: 5 }, (_, row) =>
          Array.from({ length: 3 }, (_, col) => {
            const zz = 0.6 + row * 0.8;
            const a = tow.x + 0.3 + col * 0.65;
            const b = tow.y + 0.35 + col * 0.85;
            const seed = row * 3 + col;
            return (
              <g key={seed}>
                <polygon points={poly([[a, tow.y + tow.d + 0.01, zz], [a + 0.45, tow.y + tow.d + 0.01, zz], [a + 0.45, tow.y + tow.d + 0.01, zz + 0.4], [a, tow.y + tow.d + 0.01, zz + 0.4]])} fill={p.glow} stroke={INK} strokeWidth="1">
                  <Flicker dur={LOOP} seed={seed} low={0.25} />
                </polygon>
                <polygon points={poly([[tow.x + tow.w + 0.01, b, zz], [tow.x + tow.w + 0.01, b + 0.55, zz], [tow.x + tow.w + 0.01, b + 0.55, zz + 0.4], [tow.x + tow.w + 0.01, b, zz + 0.4]])} fill={shade(p.glow, -0.15)} stroke={INK} strokeWidth="1">
                  <Flicker dur={LOOP} seed={seed + 40} low={0.25} />
                </polygon>
              </g>
            );
          }),
        )}
        {/* roof cap + big envelope crest */}
        <IsoBox x={tow.x - 0.15} y={tow.y - 0.15} z={tow.h} w={tow.w + 0.3} d={tow.d + 0.3} h={0.3} color={shade(p.trim, -0.2)} u={U} ink={ink} />
        {(() => {
          const z0 = tow.h + 0.3;
          const ya = tow.y + 0.5;
          const yb = tow.y + tow.d - 0.5;
          const xx = tow.x + tow.w / 2;
          return (
            <g>
              <polygon points={poly([[xx, ya, z0], [xx, yb, z0], [xx, yb, z0 + 1.3], [xx, ya, z0 + 1.3]])} fill={p.machine} stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />
              <polyline points={poly([[xx, ya, z0 + 1.3], [xx, (ya + yb) / 2, z0 + 0.55], [xx, yb, z0 + 1.3]])} stroke={INK} strokeWidth="1.4" fill="none" />
              {(() => {
                const [sx, sy] = S([xx, (ya + yb) / 2, z0 + 0.55]);
                return <circle cx={sx} cy={sy} r="7" fill={p.seal} stroke={INK} strokeWidth="1" />;
              })()}
            </g>
          );
        })()}

        {/* The moment: a gold delivered burst on the crest at t ≈ 4.2 s */}
        <circle cx={ringX} cy={ringY} r="10" fill="url(#sr-gold)" opacity="0">
          <animate attributeName="r" values="10;10;140;140" keyTimes="0;0.7;0.86;1" dur={`${LOOP}s`} repeatCount="indefinite" />
          <animate attributeName="opacity" values="0;0;1;0;0" keyTimes="0;0.7;0.72;0.88;1" dur={`${LOOP}s`} repeatCount="indefinite" />
        </circle>
        <circle cx={ringX} cy={ringY} r="30" fill="none" stroke={p.glow} strokeWidth="3" opacity="0">
          <animate attributeName="r" values="30;30;170;170" keyTimes="0;0.7;0.9;1" dur={`${LOOP}s`} repeatCount="indefinite" />
          <animate attributeName="opacity" values="0;0;0.9;0;0" keyTimes="0;0.7;0.71;0.9;1" dur={`${LOOP}s`} repeatCount="indefinite" />
        </circle>
        <g opacity="0">
          <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.7;0.73;0.92;0.97;1" dur={`${LOOP}s`} repeatCount="indefinite" />
          <animateTransform attributeName="transform" type="translate" values="0,10;0,10;0,0;0,-8;0,-8" keyTimes="0;0.7;0.74;0.97;1" dur={`${LOOP}s`} repeatCount="indefinite" />
          <rect x={ringX + 34} y={ringY - 58} width="132" height="30" rx="6" fill={p.glow} stroke={INK} strokeWidth="1.2" />
          <text x={ringX + 100} y={ringY - 38} textAnchor="middle" fontFamily="'Space Mono', ui-monospace, monospace" fontWeight="700" fontSize="13" letterSpacing="1.5" fill={p.trim}>
            DELIVERED ✓
          </text>
        </g>
        {/* antenna light */}
        {(() => {
          const [ax, ay] = S([tow.x + 0.3, tow.y + 0.3, tow.h + 0.3]);
          return (
            <g>
              <line x1={ax} y1={ay} x2={ax} y2={ay - 46} stroke={INK} strokeWidth="2.5" />
              <circle cx={ax} cy={ay - 48} r="4" fill={p.seal} filter="url(#sr-glow)">
                <animate attributeName="opacity" values="1;1;0.15;0.15;1" keyTimes="0;0.4;0.5;0.9;1" dur="1.5s" repeatCount="indefinite" />
              </circle>
            </g>
          );
        })()}

        {/* Foreground: cacti and a light pool under the arch */}
        <ellipse cx={S([arch.x + 0.3, 4, 0])[0]} cy={S([arch.x + 0.3, 4, 0])[1]} rx="90" ry="40" fill="url(#sr-pool)" style={{ mixBlendMode: 'screen' }}>
          <animate attributeName="opacity" values="0.7;1;0.7" dur="1s" repeatCount="indefinite" />
        </ellipse>
        <Cactus x={2.2} y={7.4} s={1.1} p={p} />
        <Cactus x={12.6} y={7.2} s={0.85} p={p} />
        <Cactus x={5.6} y={7.9} s={0.7} p={p} />
      </g>
    </svg>
  );
}
