// Three neighbours' front doors and the one that opens, each on a 1080 x 1920 panel.
// The pavement starts at y = 1640; the lantern hangs at LAMP.
import type { ReactNode } from 'react';
import { clamp, shade } from '@/kit';

export interface DoorColors {
  background: string;
  surface: string;
  horizon: string;
  plaster: string;
  roof: string;
  bloom: string;
  light: string;
}

export const GROUND = 1640;
export const LAMP = { x: 262, y: 1250 };

export const arch = (x: number, y: number, w: number, h: number) =>
  `M${x - w / 2} ${y}V${y - h + w / 2}A${w / 2} ${w / 2} 0 0 1 ${x + w / 2} ${y - h + w / 2}V${y}Z`;

export const blend = (a: string, b: string, t: number) => {
  const [x, y] = [parseInt(a.slice(1), 16), parseInt(b.slice(1), 16)];
  const ch = (s: number) => Math.round(((x >> s) & 255) + (((y >> s) & 255) - ((x >> s) & 255)) * clamp(t)).toString(16).padStart(2, '0');
  return `#${ch(16)}${ch(8)}${ch(0)}`;
};

function Lantern({ c, on, frame }: { c: DoorColors; on: number; frame: number }) {
  const metal = shade(c.background, -0.35);
  // A moth, once there is something to circle.
  const a = frame / 13;
  return (
    <g transform={`translate(${LAMP.x} ${LAMP.y})`}>
      <circle r="330" fill="url(#oc-lamp)" opacity={on} />
      <path d="M-60 -96H-4V-70" stroke={metal} strokeWidth="13" fill="none" strokeLinecap="round" />
      <path d="M-34 -36L0 -72L34 -36ZM-30 44H30V58H-30Z" fill={metal} />
      <path d="M-26 -36H26L34 44H-34Z" fill={blend(shade(c.surface, -0.35), c.light, on)} />
      <path d="M0 -36V44" stroke={metal} strokeWidth="6" />
      <g transform={`translate(${(Math.cos(a) * 74 + Math.sin(a * 2.3) * 14).toFixed(1)} ${(Math.sin(a * 1.4) * 58).toFixed(1)})`} opacity={on}>
        <path d={`M0 0L-13 ${-9 * Math.sin(frame * 1.1)}L-9 9ZM0 0L13 ${-9 * Math.sin(frame * 1.1)}L9 9Z`} fill={c.plaster} />
      </g>
    </g>
  );
}

const Pot = ({ x, s, c, frame, k }: { x: number; s: number; c: DoorColors; frame: number; k: number }) => (
  <g transform={`translate(${x} ${GROUND}) scale(${s})`}>
    <g transform={`translate(0 -84) rotate(${(Math.sin(frame / 40 + k) * 1.6).toFixed(2)})`}>
      {[-68, -46, -24, 0, 24, 46, 68].map((a, i) => <path key={a} transform={`rotate(${a})`} d="M-15 0C-22 -66 -12 -124 0 -158C12 -124 22 -66 15 0Z" fill={shade(c.background, i % 2 ? -0.1 : 0.16)} />)}
    </g>
    <path d="M-58 -92H58L42 0H-42Z" fill={shade(c.roof, -0.28)} />
    <path d="M-66 -104H66V-80H-66Z" fill={shade(c.roof, -0.12)} />
  </g>
);

/** One neighbour. `on` is the lantern, 0..1. */
export function Neighbour({ i, c, on, frame }: { i: number; c: DoorColors; on: number; frame: number }) {
  const lit = 0.34 + on * 0.66;
  const wallLit = [shade(c.surface, 0.02), blend(c.horizon, c.surface, 0.35), blend(c.roof, c.surface, 0.42)][i];
  const wall = blend(shade(c.background, -0.15), wallLit, lit);
  const trim = blend(shade(c.surface, -0.3), c.plaster, lit * 0.92);
  const door = blend(shade(c.background, -0.1), [c.roof, c.plaster, c.bloom][i], 0.25 + lit * 0.7);
  const doorDark = shade(door, -0.24);
  const glass = blend(shade(c.surface, -0.35), c.light, 0.15 + on * 0.75);
  const ink = shade(c.background, -0.35);
  let art: ReactNode;
  if (i === 0)
    // Square door with a fanlight and a bicycle left against the wall
    art = (
      <g>
        <path d={`M352 ${GROUND}V1064H728V${GROUND}Z`} fill={trim} />
        <path d="M384 1096H696V1176H384Z" fill={glass} />
        <path d="M462 1096V1176M540 1096V1176M618 1096V1176" stroke={trim} strokeWidth="10" />
        <path d={`M384 1196H696V${GROUND}H384Z`} fill={door} />
        <path d="M416 1230H524V1400H416ZM556 1230H664V1400H556ZM416 1436H524V1604H416ZM556 1436H664V1604H556Z" fill={doorDark} />
        <circle cx="664" cy="1420" r="13" fill={c.light} />
        <g transform="translate(872 1560)" fill="none" stroke={ink} strokeWidth="11" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="-88" cy="0" r="74" />
          <circle cx="116" cy="0" r="74" />
          <path d="M-88 0L-34 -112H66L6 0H-88M6 0L66 -112L116 0M-34 -112L-46 -146M-74 -148H-20M66 -112L58 -160H96" />
          <path d="M66 -112H128V-60H76Z" fill={shade(c.roof, -0.3)} />
        </g>
      </g>
    );
  else if (i === 1)
    // Arched double doors, and a cat who has the step
    art = (
      <g>
        <path d={arch(540, GROUND, 440, 556)} fill={trim} />
        <path d={arch(540, GROUND, 372, 520)} fill={door} />
        <path d={`M540 1120V${GROUND}`} stroke={doorDark} strokeWidth="10" />
        <path d={`${arch(462, 1420, 92, 240)}${arch(618, 1420, 92, 240)}`} fill={glass} />
        <path d="M416 1460H508V1604H416ZM572 1460H664V1604H572Z" fill={doorDark} />
        <circle cx="518" cy="1446" r="12" fill={c.roof} />
        <circle cx="562" cy="1446" r="12" fill={c.roof} />
        <g transform={`translate(806 ${GROUND})`} fill={ink}>
          <path d={`M44 -14C100 -10 ${116 + Math.sin(frame / 15) * 14} -44 ${98 + Math.sin(frame / 15) * 26} -92`} fill="none" stroke={ink} strokeWidth="18" strokeLinecap="round" />
          <path d="M-48 0C-52 -62 -34 -104 4 -108C46 -104 62 -52 58 0Z" />
          <path d="M-58 -118L-56 -170L-30 -152H8L34 -170L36 -118C34 -90 -54 -90 -58 -118Z" />
          <ellipse cx="-26" cy="-126" rx="6" ry={frame % 150 > 142 ? 1 : 8} fill={c.light} />
          <ellipse cx="8" cy="-126" rx="6" ry={frame % 150 > 142 ? 1 : 8} fill={c.light} />
        </g>
      </g>
    );
  else
    // Plank door under a tiled hood, pots either side
    art = (
      <g>
        <path d={arch(540, GROUND, 408, 560)} fill={trim} />
        <path d={arch(540, GROUND, 340, 524)} fill={door} />
        {[438, 506, 574, 642].map((x) => <path key={x} d={`M${x} 1140V${GROUND}`} stroke={doorDark} strokeWidth="8" />)}
        <path d="M370 1330H560V1354H370ZM370 1560H560V1584H370Z" fill={ink} />
        <path d={arch(540, 1290, 84, 104)} fill={glass} />
        <circle cx="664" cy="1448" r="15" fill={c.light} />
        <Pot x={830} s={1.25} c={c} frame={frame} k={0} />
        <Pot x={960} s={0.8} c={c} frame={frame} k={2} />
      </g>
    );
  return (
    <g>
      <rect width="1081" height={GROUND} fill={wall} />
      {/* Skirting and a course of tile */}
      <rect y="1500" width="1081" height="140" fill={shade(wall, -0.2)} />
      <rect y="1490" width="1081" height="14" fill={shade(wall, 0.12)} />
      {art}
      <path d={`M320 ${GROUND - 12}H760V${GROUND + 22}H320Z`} fill={shade(trim, -0.2)} />
      <Lantern c={c} on={on} frame={frame + i * 37} />
      <Pavement c={c} on={on} />
    </g>
  );
}

function Pavement({ c, on }: { c: DoorColors; on: number }) {
  const stone = shade(c.background, -0.25);
  return (
    <g>
      <rect y={GROUND + 22} width="1081" height="300" fill={stone} />
      <rect y={GROUND + 22} width="1081" height="9" fill={shade(c.surface, -0.1)} />
      <path d={`M0 ${GROUND + 96}H1081M0 ${GROUND + 190}H1081M180 ${GROUND + 31}L130 ${GROUND + 96}M640 ${GROUND + 31}L650 ${GROUND + 96}M400 ${GROUND + 96}L372 ${GROUND + 190}M900 ${GROUND + 96}L948 ${GROUND + 190}`} stroke={shade(c.background, -0.5)} strokeWidth="5" />
      <ellipse cx={LAMP.x + 40} cy={GROUND + 110} rx="430" ry="86" fill={c.light} opacity={0.2 * on} />
    </g>
  );
}

/** Number 1420: plaster wall, tiled surround, bougainvillea. The doorway itself is drawn over it. */
export function HomeFront({ c, on, frame }: { c: DoorColors; on: number; frame: number }) {
  const wall = blend(shade(c.surface, -0.1), c.plaster, 0.25 + on * 0.62);
  const roof = blend(shade(c.roof, -0.5), c.roof, 0.4 + on * 0.6);
  return (
    <g>
      <rect width="1081" height={GROUND} fill={wall} />
      <rect width="1081" height="300" fill={shade(wall, -0.16)} />
      <rect y="1500" width="1081" height="140" fill={shade(wall, -0.16)} />
      {/* Tile surround: alternating voussoirs */}
      <path d={arch(540, GROUND, 610, 920)} fill={roof} />
      {Array.from({ length: 17 }, (_, i) => {
        const a = (Math.PI * i) / 16;
        return <path key={i} d={`M${540 + Math.cos(a) * 236} ${1025 - Math.sin(a) * 236}L${540 + Math.cos(a) * 304} ${1025 - Math.sin(a) * 304}`} stroke={shade(roof, -0.35)} strokeWidth="8" />;
      })}
      {[1100, 1180, 1260, 1340, 1420, 1500, 1580].map((y) => <path key={y} d={`M236 ${y}H304M776 ${y}H844`} stroke={shade(roof, -0.35)} strokeWidth="8" />)}
      {/* Bougainvillea climbing the right side */}
      {Array.from({ length: 90 }, (_, i) => {
        const r = (n: number) => Math.abs(Math.sin(i * 12.9 + n * 78.2) * 43758.5) % 1;
        const t = r(1);
        const x = 1090 - r(2) * (90 + 150 * Math.sin(t * 3)) + Math.sin(frame / 30 + i) * 3;
        return <circle key={i} cx={x.toFixed(1)} cy={(330 + t * 1200).toFixed(1)} r={(18 + r(3) * 22).toFixed(1)} fill={blend(shade(c.bloom, -0.5), [c.bloom, shade(c.bloom, -0.3), shade(c.bloom, 0.22)][i % 3], 0.35 + on * 0.65)} />;
      })}
      <Pavement c={c} on={0} />
    </g>
  );
}

/** A guest seen from behind, feet at (0, 0), about 300 tall. */
export function Guest({ kind, fill }: { kind: number; fill: string }) {
  return kind === 0 ? (
    <g fill={fill}>
      <circle cx="0" cy="-272" r="28" />
      <path d="M-40 -232Q0 -254 40 -232L50 -118H36L30 0H4L0 -104L-4 0H-30L-36 -118H-50Z" />
    </g>
  ) : kind === 1 ? (
    <g fill={fill}>
      <circle cx="0" cy="-252" r="27" />
      <circle cx="8" cy="-284" r="15" />
      <path d="M-32 -214Q0 -234 32 -214L44 -130L62 -40H26L22 0H4L0 -40L-4 0H-22L-26 -40H-62L-44 -130Z" />
    </g>
  ) : (
    <g fill={fill}>
      <circle cx="0" cy="-160" r="24" />
      <path d="M-26 -130Q0 -146 26 -130L34 -66H24L20 0H3L0 -58L-3 0H-20L-24 -66H-34Z" />
    </g>
  );
}
