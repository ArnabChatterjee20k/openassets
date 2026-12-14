import { z } from 'zod';
import { color, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, SceneConfig } from '@/lib/types';
import { Face, IsoBox, IsoCylinder, IsoGrid, IsoWindow, iso, rand, shade, type P3 } from '@/kit';

export const meta: AssetMeta = {
  kind: 'scene',
  name: 'Money Moves',
  description:
    'Landing-page hero for a banking app: a Memphis vault at the centre of a tiny money network, wired by squiggly pneumatic tubes to a phone, a café card terminal and a savings jar. Coins zip through the tubes, the dial spins, the terminal blinks, and a "Sent" bubble pops over the phone. Loops seamlessly.',
  tags: ['hero', 'isometric', 'fintech', 'payments', 'network', 'animated svg'],
};

// Every SMIL dur divides 6 s (6, 3, 2, 1.5, 1).
export const scene: SceneConfig = { width: 1200, height: 900, loop: 6 };

export const schema = z.object({
  bubble: text('Sent bubble').default('Sent $48 ✓'),
  sign: text('Vault sign').default('PINCH'),
  skyTop: color('Sky top').default('#FFF6E9'),
  skyBottom: color('Sky bottom').default('#FFE3D3'),
  floor: color('Floor').default('#FFD9C4'),
  plinth: color('Plinths').default('#FFF6E9'),
  vault: color('Vault').default('#00B3A4'),
  accent: color('Coral').default('#FF6F91'),
  coin: color('Coins').default('#FFC93C'),
  tube: color('Tubes').default('#BDEFEA'),
  ink: color('Ink').default('#1A1A2E'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  dusk: { skyTop: '#2B1B2E', skyBottom: '#8C3F5A', floor: '#45293F', plinth: '#FFE9D6', vault: '#FF8E5E', accent: '#E5487A', coin: '#FFD27F', tube: '#FFD9C4', ink: '#1A0F1C' },
  night: { skyTop: '#12001F', skyBottom: '#3A0A5C', floor: '#24003D', plinth: '#E9D8F5', vault: '#B026FF', accent: '#FF2E88', coin: '#FFD600', tube: '#D9B8FF', ink: '#0A0012' },
  swiss: { skyTop: '#F5F5F0', skyBottom: '#E6E6E1', floor: '#DCDCD6', plinth: '#FFFFFF', vault: '#E3000F', accent: '#0A0A0A', coin: '#E3000F', tube: '#E6E6E1', ink: '#0A0A0A' },
  candy: { skyTop: '#FDF3F8', skyBottom: '#F7DDEB', floor: '#F2CFE2', plinth: '#FFFFFF', vault: '#8A7BFF', accent: '#FF7EB6', coin: '#4FD1C5', tube: '#E3DDFF', ink: '#3A1F4A' },
};

type P = z.infer<typeof schema>;

const U = 30;
const OX = 600;
const OY = 420;
const C30 = Math.cos(Math.PI / 6);
const LOOP = scene.loop;

const S = (p: P3): [number, number] => {
  const [x, y] = iso(p, U);
  return [OX + x, OY + y];
};

/** A wavy Memphis tube between two world points, as an SVG path (screen space). */
function tubePath(a: P3, b: P3, waves = 2, amp = 12) {
  const [ax, ay] = S(a);
  const [bx, by] = S(b);
  const len = Math.hypot(bx - ax, by - ay);
  const [nx, ny] = [-(by - ay) / len, (bx - ax) / len];
  const n = 40;
  const pts = Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const lift = -Math.sin(Math.PI * t) * len * 0.18; // arc upward
    const w = Math.sin(t * waves * Math.PI * 2) * amp * Math.sin(Math.PI * t);
    return `${(ax + (bx - ax) * t + nx * w).toFixed(1)},${(ay + (by - ay) * t + ny * w + lift).toFixed(1)}`;
  });
  return `M${pts.join(' L')}`;
}

function Shadow({ x, y, w, d }: { x: number; y: number; w: number; d: number }) {
  const ps: P3[] = [[x + 0.4, y + 0.4, 0], [x + w + 0.6, y + 0.4, 0], [x + w + 0.6, y + d + 0.9, 0], [x + 0.4, y + d + 0.9, 0]];
  // Drawn inside the scene's translated group, so local iso coordinates.
  return <polygon points={ps.map((p) => iso(p, U).join(',')).join(' ')} fill="#1A1A2E" opacity={0.16} filter="url(#mm-blur)" />;
}

/** A plinth: chunky box with an ink outline, a coloured top band and a zigzag on its front face. */
function Plinth({ x, y, w, d, h, p, band }: { x: number; y: number; w: number; d: number; h: number; p: P; band: string }) {
  const ink = { stroke: p.ink, strokeWidth: 2 };
  const zig = Array.from({ length: 9 }, (_, i) => iso([x + 0.3 + (i * (w - 0.6)) / 8, y + d + 0.01, h * (i % 2 ? 0.62 : 0.32)], U).join(',')).join(' ');
  return (
    <g>
      <Shadow x={x} y={y} w={w} d={d} />
      <IsoBox x={x} y={y} w={w} d={d} h={h} color={p.plinth} u={U} ink={ink} />
      <Face u={U} ink={ink} fill={band} p={[[x, y, h], [x + w, y, h], [x + w, y + d, h], [x, y + d, h]].map(([a, b, c]) => [a, b, c] as P3)} />
      <polyline points={zig} fill="none" stroke={p.ink} strokeWidth={2.4} strokeLinejoin="miter" />
    </g>
  );
}

export default function MoneyMoves(p: P) {
  const ink = { stroke: p.ink, strokeWidth: 2 };
  const PH = 0.8; // plinth height

  // Tube anchors (world points)
  const vaultL: P3 = [-1.3, -0.4, 2.6];
  const vaultR: P3 = [-0.4, -1.3, 2.6];
  const vaultF: P3 = [1.3, 0.6, 1.8];
  const phone: P3 = [-8.1, -0.2, 0.85];
  const term: P3 = [-1.0, -8.6, 1.8];
  const jar: P3 = [6.6, 2.6, 3.4];
  const tubes = [
    { d: tubePath(phone, vaultL, 2, 12), dur: 3, n: 3 }, // money in
    { d: tubePath(vaultR, term, 2, 12), dur: 3, n: 3 }, // paying the café
    { d: tubePath(vaultF, jar, 1.5, 10), dur: 2, n: 2 }, // round-ups to Pots
  ];

  const [doorX, doorY] = S([1.3, 0, PH + 1.35]);
  const [signX, signY] = S([-0.95, 1.3, PH + 2.05]);
  const [scrX, scrY] = S([-8.89, -0.3, PH + 3.05]);
  const [bubX, bubY] = S([-9, -1, PH + 4.2]);
  const [cupX, cupY] = S([0.3, -9.6, PH + 0.7]);
  const [sunX, sunY] = [1075, 120];

  const confetti = Array.from({ length: 16 }, (_, i) => ({
    x: 60 + rand(i * 3.3) * 1080,
    y: 40 + rand(i * 5.9) * 360,
    c: [p.accent, p.vault, p.coin, p.ink][i % 4],
    k: i % 3,
    r: rand(i * 7.1) * 180,
    dur: [6, 3, 2][i % 3],
  }));

  return (
    <svg viewBox="0 0 1200 900" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="mm-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.skyTop} />
          <stop offset="1" stopColor={p.skyBottom} />
        </linearGradient>
        <filter id="mm-blur" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
        <pattern id="mm-dots" width="18" height="18" patternUnits="userSpaceOnUse">
          <circle cx="4" cy="4" r="2.6" fill={p.ink} />
        </pattern>
      </defs>

      {/* Sky + Memphis backdrop */}
      <rect width="1200" height="900" fill="url(#mm-sky)" />
      <g transform={`translate(${sunX} ${sunY}) scale(0.8)`}>
        <g>
          <polygon
            points={Array.from({ length: 24 }, (_, i) => {
              const a = (i / 24) * Math.PI * 2;
              const r = i % 2 ? 92 : 112;
              return `${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`;
            }).join(' ')}
            fill={p.coin}
            stroke={p.ink}
            strokeWidth={3}
            strokeLinejoin="round"
          />
          {/* 12-fold burst: a 30° turn per loop is seamless */}
          <animateTransform attributeName="transform" type="rotate" values="0;30" dur={`${LOOP}s`} repeatCount="indefinite" />
        </g>
        <circle r={70} fill={p.accent} stroke={p.ink} strokeWidth={3} />
      </g>
      <rect x={70} y={70} width={160} height={108} fill="url(#mm-dots)" opacity={0.55} />
      <g opacity={0.9}>
        <polyline points={Array.from({ length: 26 }, (_, i) => `${300 + i * 20},${(i % 2 ? 92 : 114)}`).join(' ')} fill="none" stroke={p.ink} strokeWidth={3.5} strokeLinejoin="miter" />
        <animateTransform attributeName="transform" type="translate" values="0 0;-40 0" dur="3s" repeatCount="indefinite" />
      </g>
      <polygon points="150,300 200,250 214,316" fill={p.vault} stroke={p.ink} strokeWidth={3} strokeLinejoin="round" />
      <path d="M1040 360 a36 36 0 0 1 72 0 z" fill={p.vault} stroke={p.ink} strokeWidth={3} />

      {/* The whole iso network, scaled up about its centre to fill the frame */}
      <g transform="translate(600 478) scale(1.4) translate(-600 -372)">
      {/* Floor */}
      <Face u={U} ink={ink} fill={p.floor} p={[[-13, -13, 0], [11, -13, 0], [11, 11, 0], [-13, 11, 0]]} transform={`translate(${OX} ${OY})`} />
      <g transform={`translate(${OX} ${OY})`}>
        <IsoGrid x={-13} y={-13} w={24} d={24} u={U} color={p.ink} opacity={0.12} />
      </g>

      <g transform={`translate(${OX} ${OY})`}>
        {/* --- Phone plinth (back left) --- */}
        <Plinth x={-10.5} y={-2.5} w={3} d={3} h={PH} p={p} band={p.accent} />
        <IsoBox x={-9.25} y={-1.95} z={PH} w={0.35} d={1.9} h={3.5} color={p.ink} u={U} ink={ink} />
        <IsoWindow face="right" plane={-8.895} a={-1.8} z={PH + 0.2} w={1.6} h={3.1} fill={p.plinth} u={U} ink={{ strokeWidth: 0 }} />
      </g>
      {/* phone screen content, drawn in the right-face plane */}
      <g transform={`matrix(${C30} -0.5 0 1 ${scrX} ${scrY})`}>
        <rect x={6} y={8} width={36} height={5} rx={2} fill={p.ink} opacity={0.5} />
        <text x={6} y={34} fontFamily={FONTS.archivo} fontSize={14} fill={p.ink}>$48.00</text>
        <rect x={6} y={42} width={30} height={4} rx={2} fill={p.ink} opacity={0.3} />
        <rect x={6} y={68} width={36} height={14} rx={3} fill={p.accent} stroke={p.ink} strokeWidth={1.5}>
          <animate attributeName="fill" values={`${p.accent};${p.accent};${p.vault};${p.vault};${p.accent}`} keyTimes="0;0.68;0.7;0.92;1" dur={`${LOOP}s`} repeatCount="indefinite" />
        </rect>
      </g>

      <g transform={`translate(${OX} ${OY})`}>
        {/* --- Café terminal plinth (back right) --- */}
        <Plinth x={-2.5} y={-10.5} w={3} d={3} h={PH} p={p} band={p.coin} />
        <IsoBox x={-1.7} y={-9.6} z={PH} w={1.3} d={1.7} h={0.55} color={p.ink} u={U} ink={ink} />
        <Face u={U} ink={ink} fill={p.vault} p={[[-1.55, -9.45, PH + 0.56], [-0.55, -9.45, PH + 0.56], [-0.55, -8.75, PH + 0.56], [-1.55, -8.75, PH + 0.56]]}>
          <animate attributeName="opacity" values="1;0.35;1" dur="1s" repeatCount="indefinite" />
        </Face>
        {/* card standing in the slot */}
        <Face u={U} ink={ink} fill={p.accent} p={[[-1.5, -8.3, PH + 0.55], [-0.6, -8.3, PH + 0.55], [-0.6, -8.3, PH + 1.35], [-1.5, -8.3, PH + 1.35]]} />
        <Face u={U} ink={{ strokeWidth: 0 }} fill={p.coin} p={[[-1.38, -8.29, PH + 0.95], [-1.15, -8.29, PH + 0.95], [-1.15, -8.29, PH + 1.12], [-1.38, -8.29, PH + 1.12]]} />
        <IsoCylinder x={0.3} y={-9.6} z={PH} r={0.32} h={0.6} color={p.plinth} u={U} ink={ink} />
      </g>
      {/* coffee steam */}
      <g stroke={p.ink} strokeWidth={2.2} fill="none" strokeLinecap="round">
        {[0, 1].map((i) => (
          <path key={i} d={`M${cupX - 5 + i * 10} ${cupY - 14} q-6 -9 0 -18 q6 -9 0 -18`}>
            <animate attributeName="opacity" values="0;0.8;0" dur="2s" begin={`-${i}s`} repeatCount="indefinite" />
            <animateTransform attributeName="transform" type="translate" values="0 6;0 -6" dur="2s" begin={`-${i}s`} repeatCount="indefinite" />
          </path>
        ))}
      </g>

      <g transform={`translate(${OX} ${OY})`}>
        {/* --- Central vault --- */}
        <Plinth x={-2.2} y={-2.2} w={4.4} d={4.4} h={PH} p={p} band={p.vault} />
        <IsoBox x={-1.3} y={-1.3} z={PH} w={2.6} d={2.6} h={2.6} color={p.vault} u={U} ink={ink} />
        <IsoBox x={-1.45} y={-1.45} z={PH + 2.6} w={2.9} d={2.9} h={0.3} color={p.coin} u={U} ink={ink} />
      </g>
      {/* sign plate on the left face */}
      <g transform={`matrix(${C30} 0.5 0 1 ${signX} ${signY})`}>
        <rect x={0} y={0} width={60} height={20} fill={p.plinth} stroke={p.ink} strokeWidth={2} />
        <text x={30} y={15} textAnchor="middle" fontFamily={FONTS.archivo} fontSize={13} fill={p.ink} letterSpacing="1">{p.sign}</text>
      </g>
      {/* round vault door on the right face, with a spinning dial */}
      <g transform={`matrix(${C30} -0.5 0 1 ${doorX} ${doorY})`}>
        <circle r={30} fill={shade(p.vault, -0.25)} stroke={p.ink} strokeWidth={2.5} />
        <circle r={22} fill={p.plinth} stroke={p.ink} strokeWidth={2} />
        <g>
          {[0, 60, 120].map((a) => (
            <rect key={a} x={-2} y={-19} width={4} height={38} fill={p.ink} transform={`rotate(${a})`} />
          ))}
          <circle r={6} fill={p.accent} stroke={p.ink} strokeWidth={2} />
          <animateTransform attributeName="transform" type="rotate" values="0;360" dur="3s" repeatCount="indefinite" />
        </g>
      </g>

      {/* --- Tubes and travelling coins --- */}
      {tubes.map((t, i) => (
        <g key={i}>
          <path d={t.d} fill="none" stroke={p.ink} strokeWidth={17} strokeLinecap="round" strokeLinejoin="round" />
          <path d={t.d} fill="none" stroke={p.tube} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
          <path d={t.d} fill="none" stroke="#FFFFFF" strokeOpacity={0.6} strokeWidth={3} strokeLinecap="round" transform="translate(-2 -3)" />
          {Array.from({ length: t.n }, (_, k) => (
            <g key={k}>
              <animateMotion path={t.d} dur={`${t.dur}s`} begin={`-${(k * t.dur) / t.n}s`} repeatCount="indefinite" />
              <ellipse rx={6.5} ry={5} fill={p.coin} stroke={p.ink} strokeWidth={1.8} />
            </g>
          ))}
          {/* tube end caps */}
          {[t.d.slice(1).split(' L')[0], t.d.split(' L').slice(-1)[0]].map((pt, j) => {
            const [x, y] = pt.split(',').map(Number);
            return <circle key={j} cx={x} cy={y} r={10} fill={p.coin} stroke={p.ink} strokeWidth={2.5} />;
          })}
        </g>
      ))}

      <g transform={`translate(${OX} ${OY})`}>
        {/* --- Memphis column (front far left) --- */}
        <Plinth x={-6.2} y={4.2} w={1.6} d={1.6} h={0.5} p={p} band={p.vault} />
        <IsoCylinder x={-5.4} y={5} z={0.5} r={0.42} h={2.2} color={p.accent} u={U} ink={ink} />
        {[0.9, 1.5, 2.1].map((zz) => {
          // Bands wrap the front of the column: half-ellipses at its silhouette width.
          const [cx, cy] = iso([-5.4, 5, 0.5 + zz], U);
          const rx = 0.42 * U * 1.2247;
          const ry = 0.42 * U * 0.7071;
          return <path key={zz} d={`M${cx - rx} ${cy} A${rx} ${ry} 0 0 0 ${cx + rx} ${cy}`} fill="none" stroke={p.ink} strokeWidth={2.2} />;
        })}
        {(() => {
          const [bx, by] = iso([-5.4, 5, 3.15], U);
          return (
            <circle cx={bx} cy={by} r={15} fill={p.coin} stroke={p.ink} strokeWidth={2.2}>
              <animateTransform attributeName="transform" type="translate" values="0 0;0 -6;0 0" dur="1.5s" repeatCount="indefinite" />
            </circle>
          );
        })()}

        {/* --- Coin stack plinth (front left) --- */}
        <Plinth x={1} y={6} w={2.2} d={2.2} h={PH} p={p} band={p.accent} />
        {Array.from({ length: 5 }, (_, i) => (
          <IsoCylinder key={i} x={2.1 + (i % 2) * 0.08} y={7.1} z={PH + i * 0.22} r={0.62} h={0.22} color={p.coin} u={U} ink={ink} />
        ))}

        {/* --- Savings jar plinth (front right) --- */}
        <Plinth x={5.3} y={1.3} w={3} d={3} h={PH} p={p} band={p.coin} />
        <g>
          {Array.from({ length: 4 }, (_, i) => (
            <IsoCylinder key={i} x={6.8 + (i % 2 ? 0.12 : -0.1)} y={2.8} z={PH + 0.08 + i * 0.2} r={0.75 - i * 0.08} h={0.2} color={p.coin} u={U} ink={ink} />
          ))}
          <animateTransform attributeName="transform" type="translate" values="0 0;0 -3;0 0" dur="2s" repeatCount="indefinite" />
        </g>
      </g>
      {(() => {
        const [jx, jyb] = S([6.8, 2.8, PH]);
        const jyt = S([6.8, 2.8, PH + 2.3])[1];
        const rx = 1.05 * U * 1.2247;
        const ry = 1.05 * U * 0.7071;
        return (
          <g>
            <path d={`M${jx - rx},${jyt} L${jx - rx},${jyb} A${rx},${ry} 0 0 0 ${jx + rx},${jyb} L${jx + rx},${jyt}`} fill={p.tube} fillOpacity={0.35} stroke={p.ink} strokeWidth={2.4} />
            <ellipse cx={jx} cy={jyt} rx={rx} ry={ry} fill={p.tube} fillOpacity={0.25} stroke={p.ink} strokeWidth={2.4} />
            <path d={`M${jx - rx * 0.7},${jyt + 12} L${jx - rx * 0.7},${jyb - 4}`} stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" opacity={0.7} />
            <rect x={jx - 26} y={(jyt + jyb) / 2 - 6} width={52} height={20} fill={p.plinth} stroke={p.ink} strokeWidth={2} />
            <text x={jx} y={(jyt + jyb) / 2 + 9} textAnchor="middle" fontFamily={FONTS.archivo} fontSize={12} fill={p.ink}>POTS</text>
          </g>
        );
      })()}

      {/* --- The moment: "Sent" bubble pops over the phone at 4.1 s --- */}
      <g transform={`translate(${bubX} ${bubY})`}>
        <g opacity={0}>
          <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.68;0.7;0.9;0.95;1" dur={`${LOOP}s`} repeatCount="indefinite" />
          <animateTransform attributeName="transform" type="scale" values="0.2;0.2;1.15;1;1;0.9" keyTimes="0;0.68;0.72;0.76;0.92;1" dur={`${LOOP}s`} repeatCount="indefinite" />
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i / 8) * Math.PI * 2;
            return <line key={i} x1={Math.cos(a) * 74} y1={Math.sin(a) * 40 - 8} x2={Math.cos(a) * 92} y2={Math.sin(a) * 52 - 8} stroke={p.ink} strokeWidth={3} strokeLinecap="round" />;
          })}
          <rect x={-62} y={-30} width={124} height={40} rx={6} fill={p.ink} transform="translate(5 5)" />
          <rect x={-62} y={-30} width={124} height={40} rx={6} fill={p.vault} stroke={p.ink} strokeWidth={2.5} />
          <polygon points="-10,10 6,10 -8,24" fill={p.vault} stroke={p.ink} strokeWidth={2.5} strokeLinejoin="round" />
          <rect x={-11} y={6} width={18} height={4} fill={p.vault} />
          <text x={0} y={-4} textAnchor="middle" fontFamily={FONTS.archivo} fontSize={17} fill={p.ink}>{p.bubble}</text>
        </g>
      </g>

      </g>

      {/* Drifting confetti */}
      {confetti.map((c, i) => (
        <g key={i} transform={`translate(${c.x.toFixed(1)} ${c.y.toFixed(1)})`}>
          <g>
            <animateTransform attributeName="transform" type="translate" values="0 -8;0 8;0 -8" dur={`${c.dur}s`} begin={`-${(i * 0.37).toFixed(2)}s`} repeatCount="indefinite" />
            {c.k === 0 ? (
              <circle r={5} fill={c.c} />
            ) : c.k === 1 ? (
              <rect x={-8} y={-2.5} width={16} height={5} fill={c.c} transform={`rotate(${c.r.toFixed(0)})`} />
            ) : (
              <polygon points="0,-7 6,5 -6,5" fill={c.c} transform={`rotate(${c.r.toFixed(0)})`} />
            )}
          </g>
        </g>
      ))}
    </svg>
  );
}
