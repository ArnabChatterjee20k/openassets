// 1420 Juniper Row on a 1000 x 760 stage, ground at y = 610, with every lamp on its
// own dimmer so the film can light the house one window per beat.
import { clamp, hexA, rand, shade } from '@/kit';

export interface HouseColors {
  background: string;
  surface: string;
  plaster: string;
  roof: string;
  bloom: string;
  light: string;
}
/** 0..1 for each lamp. */
export interface Lamps {
  tower: number;
  wing: number;
  living: number;
  porch: number;
  door: number;
}

/** Arched opening standing on `y`, centred on `x`. */
export const arch = (x: number, y: number, w: number, h: number) =>
  `M${x - w / 2} ${y}V${y - h + w / 2}A${w / 2} ${w / 2} 0 0 1 ${x + w / 2} ${y - h + w / 2}V${y}Z`;

const blend = (a: string, b: string, t: number) => {
  const [x, y] = [parseInt(a.slice(1), 16), parseInt(b.slice(1), 16)];
  const ch = (s: number) => Math.round(((x >> s) & 255) + (((y >> s) & 255) - ((x >> s) & 255)) * clamp(t)).toString(16).padStart(2, '0');
  return `#${ch(16)}${ch(8)}${ch(0)}`;
};

const eave = (x0: number, x1: number, y: number, step: number) => {
  const n = Math.round((x1 - x0) / step);
  const w = (x1 - x0) / n;
  return `M${x0} ${y - 2}${Array.from({ length: n }, (_, i) => `A${w / 2} ${w / 2.1} 0 0 0 ${(x0 + (i + 1) * w).toFixed(1)} ${y - 2}`).join('')}Z`;
};

function Cypress({ x, y, h, sway, fill, lit }: { x: number; y: number; h: number; sway: number; fill: string; lit: string }) {
  const w = h * 0.115;
  return (
    <g transform={`translate(${x} ${y}) rotate(${sway.toFixed(3)})`}>
      <path d={`M0 ${-h}C${w * 0.55} ${-h * 0.82} ${w} ${-h * 0.5} ${w * 0.92} ${-h * 0.2}C${w * 0.86} ${-h * 0.05} ${w * 0.4} 0 0 0C${-w * 0.4} 0 ${-w * 0.86} ${-h * 0.05} ${-w * 0.92} ${-h * 0.2}C${-w} ${-h * 0.5} ${-w * 0.55} ${-h * 0.82} 0 ${-h}Z`} fill={fill} />
      <path d={`M0 ${-h}C${w * 0.55} ${-h * 0.82} ${w} ${-h * 0.5} ${w * 0.92} ${-h * 0.2}C${w * 0.86} ${-h * 0.05} ${w * 0.4} 0 0 0C${w * 0.3} ${-h * 0.2} ${w * 0.35} ${-h * 0.6} 0 ${-h}Z`} fill={lit} />
    </g>
  );
}

export function LitHouse({ c, lamps, open, frame }: { c: HouseColors; lamps: Lamps; open: number; frame: number }) {
  // Walls pick up light as the lamps come on.
  const ambient = clamp(0.16 + lamps.tower * 0.14 + lamps.wing * 0.14 + lamps.living * 0.16 + lamps.porch * 0.4);
  const night = shade(c.background, -0.12);
  const wall = blend(shade(c.surface, 0.1), c.plaster, ambient);
  const wallShade = blend(shade(c.surface, -0.25), shade(c.surface, 0.22), ambient);
  const roofLit = blend(blend(night, c.roof, 0.35), c.roof, ambient);
  const roofDark = shade(roofLit, -0.38);
  const dark = shade(c.background, -0.35);
  const trim = shade(c.surface, -0.4);
  const off = blend(night, c.surface, 0.35);
  const leaf = shade(c.background, -0.15);
  const leafLit = blend(shade(c.surface, -0.35), shade(c.surface, 0.12), ambient);
  const bloom = blend(shade(c.bloom, -0.55), c.bloom, ambient);
  const Pane = ({ d, on }: { d: string; on: number }) => (
    <>
      <path d={d} fill={off} />
      {on > 0 && <path d={d} fill="url(#jf-glass)" opacity={on} />}
    </>
  );
  // Someone crossing the living room, there and back.
  const walk = Math.sin(frame / 70) * 46;
  return (
    <g>
      <defs>
        <linearGradient id="jf-glass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c.light} />
          <stop offset="1" stopColor={shade(c.light, 0.45)} />
        </linearGradient>
        <linearGradient id="jf-path" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c.light} stopOpacity="0.95" />
          <stop offset="0.45" stopColor={c.roof} stopOpacity="0.55" />
          <stop offset="1" stopColor={c.roof} stopOpacity="0" />
        </linearGradient>
        <radialGradient id="jf-lamp">
          <stop offset="0" stopColor={c.light} stopOpacity="0.85" />
          <stop offset="0.35" stopColor={c.light} stopOpacity="0.3" />
          <stop offset="1" stopColor={c.light} stopOpacity="0" />
        </radialGradient>
        <clipPath id="jf-living">
          {[0, 1, 2].map((i) => <path key={i} d={arch(700 + i * 59, 546, 48, 108)} />)}
        </clipPath>
      </defs>

      <rect x="-3000" y="610" width="6000" height="900" fill={dark} />
      <path d="M-3000 610H3000V622C1400 640 900 626 520 628S-600 648 -3000 626Z" fill={shade(c.surface, -0.35 + ambient * 0.15)} />
      <path d="M470 612L270 960H810L570 612Z" fill="url(#jf-path)" opacity={lamps.door} />
      <path d="M150 612L70 690H270L250 612Z" fill={c.light} opacity={0.16 * lamps.wing} />
      <path d="M700 612L760 690H960L870 612Z" fill={c.light} opacity={0.16 * lamps.living} />

      <Cypress x={36} y={616} h={400} sway={Math.sin(frame / 48) * 0.7} fill={leaf} lit={leafLit} />
      <Cypress x={104} y={618} h={290} sway={Math.sin(frame / 41 + 1) * 0.8} fill={leaf} lit={leafLit} />
      <Cypress x={972} y={616} h={340} sway={Math.sin(frame / 45 + 2) * 0.8} fill={leaf} lit={leafLit} />

      {/* Left wing */}
      <rect x="124" y="392" width="196" height="220" fill={wallShade} />
      <path d="M104 392L142 330H330V392Z" fill={roofDark} />
      <path d={eave(104, 330, 394, 19)} fill={shade(roofDark, -0.2)} />
      {[0, 1].map((i) => (
        <g key={i}>
          <path d={arch(178 + i * 82, 540, 52, 104)} fill={trim} />
          <Pane d={arch(178 + i * 82, 536, 40, 94)} on={lamps.wing} />
          <path d={`M${178 + i * 82} 442V536M${158 + i * 82} 490H${198 + i * 82}`} stroke={trim} strokeWidth="4" />
        </g>
      ))}

      {/* Smoke from the chimney */}
      {Array.from({ length: 7 }, (_, i) => {
        const u = (frame / 190 + i / 7) % 1;
        return <circle key={i} cx={769 + Math.sin(u * 5 + i) * 10 + u * 54} cy={160 - u * 150} r={7 + u * 24} fill={c.plaster} opacity={Math.sin(Math.PI * u) * 0.13} />;
      })}

      {/* Main block */}
      <rect x="320" y="356" width="560" height="256" fill={wall} />
      <path d="M320 356H880V384H320Z" fill={wallShade} />
      <path d="M286 356L372 254H826L914 356Z" fill={roofLit} />
      <path d="M286 356L372 254H470L420 356Z" fill={roofDark} opacity="0.55" />
      <g stroke={roofDark} strokeWidth="4" opacity="0.7">
        {Array.from({ length: 25 }, (_, i) => {
          const t = (i + 1) / 26;
          return <path key={i} d={`M${(372 + t * 454).toFixed(1)} 258L${(286 + t * 628).toFixed(1)} 354`} />;
        })}
      </g>
      <path d="M366 246H832V260H366Z" fill={shade(roofLit, 0.18)} />
      <path d={eave(286, 914, 358, 24.1)} fill={roofDark} />
      <rect x="742" y="182" width="54" height="92" fill={wall} />
      <rect x="742" y="182" width="20" height="92" fill={wallShade} />
      <path d="M732 172H806V186H732Z" fill={roofLit} />
      <path d={arch(769, 172, 26, 24)} fill={roofDark} />

      {/* Stair tower */}
      <rect x="352" y="216" width="128" height="396" fill={wall} />
      <rect x="352" y="216" width="42" height="396" fill={wallShade} />
      <path d="M334 216L416 128L498 216Z" fill={roofLit} />
      <path d="M334 216L416 128L402 216Z" fill={roofDark} opacity="0.6" />
      <path d={eave(334, 498, 218, 20.5)} fill={roofDark} />
      <path d="M416 128V104" stroke={roofLit} strokeWidth="5" strokeLinecap="round" />
      <path d={arch(430, 346, 38, 86)} fill={trim} />
      <Pane d={arch(430, 342, 28, 77)} on={lamps.tower} />
      <path d={arch(430, 546, 34, 74)} fill={trim} />
      <Pane d={arch(430, 542, 24, 65)} on={lamps.tower} />

      {/* Entrance: the door swings in on its left edge */}
      <path d={arch(560, 612, 124, 196)} fill={roofLit} />
      <Pane d={arch(560, 612, 100, 180)} on={lamps.door} />
      <g transform={`translate(510 0) scale(${(1 - open * 0.72).toFixed(3)} 1) translate(-510 0)`}>
        <path d={arch(560, 612, 100, 180)} fill={bloom} />
        <path d="M543 446V612M577 446V612" stroke={shade(bloom, -0.3)} strokeWidth="4" />
        <circle cx="597" cy="532" r="5" fill={c.light} />
      </g>
      <path d="M488 604H634V618H488ZM474 616H650V630H474Z" fill={shade(wall, -0.14)} />

      {/* Living room */}
      <rect x="668" y="428" width="182" height="126" fill={trim} rx="4" />
      {[0, 1, 2].map((i) => <Pane key={i} d={arch(700 + i * 59, 546, 48, 108)} on={lamps.living} />)}
      <g clipPath="url(#jf-living)" opacity={lamps.living} fill={trim}>
        <path d="M684 546V518H702V498C702 488 722 488 722 498V546Z" opacity="0.55" />
        <path d="M812 546V486H816V546ZM802 488L808 466H820L826 488Z" />
        <g transform={`translate(${walk.toFixed(1)} ${(Math.abs(Math.sin(frame / 9)) * -2).toFixed(1)})`}>
          <path d="M744 548C744 512 750 500 760 498C770 500 776 512 776 548Z" />
          <circle cx="760" cy="486" r="11" />
        </g>
      </g>
      <path d="M656 552H862V566H656Z" fill={shade(wall, -0.14)} />

      {[486, 634].map((x) => (
        <g key={x} transform={`translate(${x} 470)`}>
          <circle r={70} fill="url(#jf-lamp)" opacity={lamps.porch} />
          <path d="M-7 -12H7L10 12H-10Z" fill={blend(off, c.light, lamps.porch)} />
          <path d="M-9 -12L0 -22L9 -12ZM-10 12H10V16H-10Z" fill={trim} />
        </g>
      ))}

      {Array.from({ length: 64 }, (_, i) => {
        const t = rand(i * 3.7 + 2);
        const y = 356 + t * 200;
        const x = 902 - Math.sin(t * 2.4) * 22 + (rand(i * 5.3) - 0.5) * (76 - t * 34) + Math.sin(frame / 34 + i) * 1.4;
        return <circle key={i} cx={x.toFixed(1)} cy={y.toFixed(1)} r={(7 + rand(i * 1.9) * 9).toFixed(1)} fill={i % 3 === 0 ? shade(bloom, -0.35) : i % 3 === 1 ? bloom : shade(bloom, 0.2 * ambient)} />;
      })}
      {([[296, 616, 0.95], [672, 618, 0.6], [914, 622, 1.1]] as const).map(([x, y, s]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
          {[-74, -50, -26, 0, 26, 50, 74].map((a, i) => <path key={a} transform={`rotate(${a})`} d="M-7 0C-10 -26 -5 -48 0 -62C5 -48 10 -26 7 0Z" fill={i % 2 ? leaf : leafLit} />)}
        </g>
      ))}
      <rect x="-3000" y="609" width="6000" height="3" fill={hexA(c.light, 0.12)} />
    </g>
  );
}
