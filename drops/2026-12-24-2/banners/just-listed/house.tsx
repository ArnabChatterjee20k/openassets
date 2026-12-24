// 1420 Juniper Row at dusk, drawn as a flat silkscreen: a Spanish Revival front on a
// 1000 x 760 stage. The ground line sits at y = 610 and carries on past both sides.
import { hexA, rand, shade } from '@/kit';

export interface HouseColors {
  background: string;
  surface: string;
  plaster: string;
  roof: string;
  bloom: string;
  light: string;
}

/** Arched opening standing on `y`, centred on `x`. */
export const arch = (x: number, y: number, w: number, h: number) =>
  `M${x - w / 2} ${y}V${y - h + w / 2}A${w / 2} ${w / 2} 0 0 1 ${x + w / 2} ${y - h + w / 2}V${y}Z`;

/** Row of barrel-tile ends hanging off an eave from x0 to x1. */
const eave = (x0: number, x1: number, y: number, step: number) => {
  const n = Math.round((x1 - x0) / step);
  const w = (x1 - x0) / n;
  return `M${x0} ${y - 2}${Array.from({ length: n }, (_, i) => `A${w / 2} ${w / 2.1} 0 0 0 ${(x0 + (i + 1) * w).toFixed(1)} ${y - 2}`).join('')}Z`;
};

function Cypress({ x, y, h, fill, lit }: { x: number; y: number; h: number; fill: string; lit: string }) {
  const w = h * 0.115;
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M0 ${-h}C${w * 0.55} ${-h * 0.82} ${w} ${-h * 0.5} ${w * 0.92} ${-h * 0.2}C${w * 0.86} ${-h * 0.05} ${w * 0.4} 0 0 0C${-w * 0.4} 0 ${-w * 0.86} ${-h * 0.05} ${-w * 0.92} ${-h * 0.2}C${-w} ${-h * 0.5} ${-w * 0.55} ${-h * 0.82} 0 ${-h}Z`} fill={fill} />
      <path d={`M0 ${-h}C${w * 0.55} ${-h * 0.82} ${w} ${-h * 0.5} ${w * 0.92} ${-h * 0.2}C${w * 0.86} ${-h * 0.05} ${w * 0.4} 0 0 0C${w * 0.3} ${-h * 0.2} ${w * 0.35} ${-h * 0.6} 0 ${-h}Z`} fill={lit} />
    </g>
  );
}

/** Blocks of agave at the foot of the walls. */
function Agave({ x, y, s, fill, tip }: { x: number; y: number; s: number; fill: string; tip: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[-74, -50, -26, 0, 26, 50, 74].map((a, i) => (
        <path key={a} transform={`rotate(${a})`} d="M-7 0C-10 -26 -5 -48 0 -62C5 -48 10 -26 7 0Z" fill={i % 2 ? fill : tip} />
      ))}
    </g>
  );
}

export function DuskHouse({ c, id }: { c: HouseColors; id: string }) {
  const wall = c.plaster;
  const wallShade = shade(c.surface, 0.22);
  const dark = shade(c.background, -0.35);
  const roofLit = c.roof;
  const roofDark = shade(c.roof, -0.38);
  const frame = shade(c.surface, -0.35);
  const leaf = shade(c.background, -0.15);
  const leafLit = shade(c.surface, 0.12);
  const glass = `url(#${id}-glass)`;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-glass`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c.light} />
          <stop offset="1" stopColor={shade(c.light, 0.45)} />
        </linearGradient>
        <linearGradient id={`${id}-path`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c.light} stopOpacity="0.95" />
          <stop offset="0.45" stopColor={c.roof} stopOpacity="0.55" />
          <stop offset="1" stopColor={c.roof} stopOpacity="0" />
        </linearGradient>
        <radialGradient id={`${id}-lamp`}>
          <stop offset="0" stopColor={c.light} stopOpacity="0.85" />
          <stop offset="0.35" stopColor={c.light} stopOpacity="0.3" />
          <stop offset="1" stopColor={c.light} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Ground, and the light the doorway throws down the path */}
      <rect x="-3000" y="610" width="6000" height="900" fill={dark} />
      <path d="M-3000 610H3000V622C1400 640 900 626 520 628S-600 648 -3000 626Z" fill={shade(c.surface, -0.2)} />
      <path d="M470 612L300 900H780L570 612Z" fill={`url(#${id}-path)`} />
      <path d="M150 612L70 690H270L250 612ZM700 612L760 690H960L870 612Z" fill={c.light} opacity="0.16" />

      <Cypress x={36} y={616} h={400} fill={leaf} lit={leafLit} />
      <Cypress x={104} y={618} h={290} fill={leaf} lit={leafLit} />
      <Cypress x={972} y={616} h={340} fill={leaf} lit={leafLit} />

      {/* Left wing, a step back and half in shadow */}
      <rect x="124" y="392" width="196" height="220" fill={wallShade} />
      <path d="M104 392L142 330H330V392Z" fill={roofDark} />
      <path d={eave(104, 330, 394, 19)} fill={shade(roofDark, -0.2)} />
      {[0, 1].map((i) => (
        <g key={i}>
          <path d={arch(178 + i * 82, 540, 52, 104)} fill={frame} />
          <path d={arch(178 + i * 82, 536, 40, 94)} fill={glass} />
          <path d={`M${178 + i * 82} 442V536M${158 + i * 82} 490H${198 + i * 82}`} stroke={frame} strokeWidth="4" />
        </g>
      ))}

      {/* Main block with its long tiled roof */}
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
      <path d="M366 246H832V260H366Z" fill={shade(c.roof, 0.18)} />
      <path d={eave(286, 914, 358, 24.1)} fill={roofDark} />

      {/* Chimney */}
      <rect x="742" y="182" width="54" height="92" fill={wall} />
      <rect x="742" y="182" width="20" height="92" fill={wallShade} />
      <path d="M732 172H806V186H732Z" fill={roofLit} />
      <path d={arch(769, 172, 26, 24)} fill={roofDark} />

      {/* Stair tower with a pyramid cap */}
      <rect x="352" y="216" width="128" height="396" fill={wall} />
      <rect x="352" y="216" width="42" height="396" fill={wallShade} />
      <path d="M334 216L416 128L498 216Z" fill={roofLit} />
      <path d="M334 216L416 128L402 216Z" fill={roofDark} opacity="0.6" />
      <path d={eave(334, 498, 218, 20.5)} fill={roofDark} />
      <path d="M416 128V104" stroke={roofLit} strokeWidth="5" strokeLinecap="round" />
      <path d={arch(430, 346, 38, 86)} fill={frame} />
      <path d={arch(430, 342, 28, 77)} fill={glass} />
      <path d={arch(430, 546, 34, 74)} fill={frame} />
      <path d={arch(430, 542, 24, 65)} fill={glass} />

      {/* Entrance: surround, light, the door standing open */}
      <path d={arch(560, 612, 124, 196)} fill={c.roof} />
      <path d={arch(560, 612, 100, 180)} fill={glass} />
      <path d="M510 612V482C510 456 526 440 542 434L542 600Z" fill={c.bloom} />
      <path d="M542 434V600L510 612V600L534 590V440Z" fill={shade(c.bloom, -0.3)} />
      <circle cx="534" cy="532" r="4" fill={c.light} />
      <path d="M488 604H634V618H488ZM474 616H650V630H474Z" fill={shade(c.plaster, -0.12)} />

      {/* Living-room window: three arches, a person passing with a lamp behind */}
      <rect x="668" y="428" width="182" height="126" fill={frame} rx="4" />
      {[0, 1, 2].map((i) => (
        <path key={i} d={arch(700 + i * 59, 546, 48, 108)} fill={glass} />
      ))}
      <path d="M690 546V520H706V500C706 490 722 490 722 500V546Z" fill={c.roof} opacity="0.55" />
      <g fill={frame}>
        <path d="M744 546C744 512 750 500 760 498C770 500 776 512 776 546Z" />
        <circle cx="760" cy="486" r="11" />
        <path d="M808 546V486H812V546ZM798 488L804 466H816L822 488Z" />
      </g>
      <path d="M656 552H862V566H656Z" fill={shade(c.plaster, -0.12)} />

      {/* Wall lanterns with a small glow each */}
      {[486, 634].map((x) => (
        <g key={x} transform={`translate(${x} 470)`}>
          <circle r="62" fill={`url(#${id}-lamp)`} />
          <path d="M-7 -12H7L10 12H-10Z" fill={c.light} />
          <path d="M-9 -12L0 -22L9 -12ZM-10 12H10V16H-10Z" fill={frame} />
        </g>
      ))}

      {/* Bougainvillea spilling off the right eave */}
      {Array.from({ length: 64 }, (_, i) => {
        const t = rand(i * 3.7 + 2);
        const y = 356 + t * 200;
        const x = 902 - Math.sin(t * 2.4) * 22 + (rand(i * 5.3) - 0.5) * (76 - t * 34);
        return <circle key={i} cx={x.toFixed(1)} cy={y.toFixed(1)} r={(7 + rand(i * 1.9) * 9).toFixed(1)} fill={i % 3 === 0 ? shade(c.bloom, -0.35) : i % 3 === 1 ? c.bloom : shade(c.bloom, 0.2)} />;
      })}

      <Agave x={296} y={616} s={0.95} fill={leaf} tip={leafLit} />
      <Agave x={672} y={618} s={0.6} fill={leaf} tip={leafLit} />
      <Agave x={914} y={622} s={1.1} fill={leaf} tip={leafLit} />
      <rect x="-3000" y="609" width="6000" height="3" fill={hexA(c.light, 0.12)} />
    </g>
  );
}
