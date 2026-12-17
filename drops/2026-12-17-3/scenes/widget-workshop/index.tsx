import type { ReactNode } from 'react';
import { z } from 'zod';
import { color, text } from '@/lib/params';
import type { AssetMeta, SceneConfig } from '@/lib/types';
import { IsoBox, IsoCylinder, IsoGrid, iso, pts, rand, shade, type P3 } from '@/kit';

export const meta: AssetMeta = {
  kind: 'scene',
  name: 'Widget Workshop',
  description:
    'Landing-page hero for Lapel: a giant gilded phone lies screen-up on a desk like a little plaza. Widgets stand on it (a ticking clock, bouncing bars, a filling ring, a live train time) while a prompt bubble types above and a new gold widget drops into the empty slot with a flash. Loops seamlessly.',
  tags: ['hero', 'isometric', 'phone', 'widgets', 'animated svg', 'landing page'],
};

// Every SMIL duration divides this loop (6, 3, 2, 1.5, 1 s).
export const scene: SceneConfig = { width: 1200, height: 900, loop: 6 };

export const schema = z.object({
  prompt: text('Prompt bubble').default('Days until Lisbon, in gold.'),
  widgetValue: text('New widget value').default('23 DAYS'),
  trainValue: text('Train widget').default('4 MIN'),
  skyTop: color('Backdrop top').default('#0D0D0F'),
  skyBottom: color('Backdrop bottom').default('#1C1C20'),
  floor: color('Desk').default('#26252B'),
  body: color('Phone body').default('#2E2E35'),
  gold: color('Gold').default('#C9A45C'),
  screen: color('Screen').default('#0B0B0D'),
  tile: color('Widgets').default('#F3EDE2'),
  ink: color('Widget ink').default('#1C1C20'),
  glow: color('Light').default('#E8D9B5'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  daylight: { skyTop: '#EFE9DD', skyBottom: '#F8F4EC', floor: '#D9CFBE', body: '#F3EDE2', screen: '#1C1C20', glow: '#FFF6DE' },
  dusk: { skyTop: '#2B1B2E', skyBottom: '#45293F', floor: '#3A2433', gold: '#FF8E5E', tile: '#FFE9D6', glow: '#FFD27F', body: '#45293F' },
  swiss: { skyTop: '#E6E6E1', skyBottom: '#F5F5F0', floor: '#CFCFC9', body: '#F5F5F0', gold: '#E3000F', tile: '#FFFFFF', ink: '#0A0A0A', screen: '#0A0A0A', glow: '#FFFFFF' },
  blueprint: { skyTop: '#0A2A66', skyBottom: '#0F3B8C', floor: '#134AA8', body: '#0F3B8C', gold: '#FFDD00', tile: '#EAF2FF', ink: '#0F3B8C', screen: '#071E47', glow: '#7FB2FF' },
};

type P = z.infer<typeof schema>;

const U = 48;
const K = U / 40; // top-face content is authored at U = 40
const LOOP = scene.loop;
const OX = 700;
const OY = 250;
const C30 = Math.cos(Math.PI / 6);
const INK = 'rgba(8,8,12,0.55)';
const S = (p: P3) => iso(p, U);
const poly = (ps: P3[]) => pts(ps, U);
const spline = { calcMode: 'spline', keySplines: '0.45 0 0.55 1;0.45 0 0.55 1', keyTimes: '0;0.5;1' } as const;

/** Content drawn flat on a top face: local px, x runs along world x, y along world y (1 world unit = U px). */
function OnTop({ at, children }: { at: P3; children: ReactNode }) {
  const [x, y] = S(at);
  return <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) matrix(${C30} 0.5 ${-C30} 0.5 0 0) scale(${K})`}>{children}</g>;
}

/** A widget block standing on the screen. */
function Widget({ x, y, w, d, h = 0.45, c }: { x: number; y: number; w: number; d: number; h?: number; c: string }) {
  return <IsoBox x={x} y={y} z={0.6} w={w} d={d} h={h} color={c} u={U} ink={{ stroke: INK }} />;
}

function Motes({ p }: { p: P }) {
  const out: ReactNode[] = [];
  for (let i = 0; i < 46; i++) {
    const dur = [2, 3, 6][i % 3];
    out.push(
      <circle key={i} cx={rand(i * 3.1) * 1200} cy={rand(i * 7.7) * 700} r={0.6 + rand(i * 1.3) * 1.8} fill={p.glow}>
        <animate attributeName="opacity" values="0.1;0.8;0.1" dur={`${dur}s`} begin={`-${(rand(i * 5.9) * dur).toFixed(2)}s`} repeatCount="indefinite" />
      </circle>,
    );
  }
  return <g>{out}</g>;
}

export default function WidgetWorkshop(p: P) {
  const lightBg = /^#[c-fC-F]/.test(p.skyTop);
  // Drop timeline: the gold widget is in place at t = 0 (poster), fades at 0.30-0.36,
  // drops back in from above at 0.45 and lands at 0.55 (the moment).
  const LAND = 0.55;
  const slotC = S([3.5, 5.5, 0.62]);
  const [bx, by] = [70, 56]; // prompt bubble (screen space)
  const steam = S([9.6, 3.2, 1.6]);

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">
      <defs>
        <linearGradient id="ww-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.skyTop} />
          <stop offset="1" stopColor={p.skyBottom} />
        </linearGradient>
        <radialGradient id="ww-spot" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor={p.gold} stopOpacity={lightBg ? 0.25 : 0.35} />
          <stop offset="0.6" stopColor={p.gold} stopOpacity="0.06" />
          <stop offset="1" stopColor={p.gold} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="ww-flash">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.9" />
          <stop offset="0.35" stopColor={p.gold} stopOpacity="0.5" />
          <stop offset="1" stopColor={p.gold} stopOpacity="0" />
        </radialGradient>
        <linearGradient id="ww-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={shade(p.gold, 0.35)} />
          <stop offset="0.5" stopColor={p.gold} />
          <stop offset="1" stopColor={shade(p.gold, -0.25)} />
        </linearGradient>
        <filter id="ww-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="10" />
        </filter>
        <filter id="ww-glow" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="4" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* ── Backdrop: dark studio wall, gold spotlight, drifting motes ── */}
      <rect width="1200" height="900" fill="url(#ww-sky)" />
      <ellipse cx="640" cy="470" rx="620" ry="440" fill="url(#ww-spot)">
        <animate attributeName="rx" values="620;660;620" dur={`${LOOP}s`} repeatCount="indefinite" {...spline} />
      </ellipse>
      <Motes p={p} />

      <g transform={`translate(${OX} ${OY})`}>
        {/* ── Desk ── */}
        <polygon points={poly([[-5, -4, 0], [14, -4, 0], [14, 17, 0], [-5, 17, 0]])} fill={p.floor} opacity="0.9" />
        <IsoGrid x={-5} y={-4} w={19} d={21} u={U} color={p.glow} opacity={0.08} />
        {/* soft cast shadow of the phone (light from the back-left) */}
        <polygon points={poly([[0.8, 0.6, 0], [8.4, 0.6, 0], [8.4, 13, 0], [0.8, 13, 0]])} fill="#000" opacity="0.45" filter="url(#ww-blur)" />

        {/* ── Phone: gilded body, dark glass ── */}
        <IsoBox x={0} y={0} w={7} d={12} h={0.6} color={p.gold} u={U} ink={{ stroke: INK }} />
        <polygon points={poly([[0.18, 0.18, 0.6], [6.82, 0.18, 0.6], [6.82, 11.82, 0.6], [0.18, 11.82, 0.6]])} fill={p.body} />
        <polygon points={poly([[0.3, 0.3, 0.61], [6.7, 0.3, 0.61], [6.7, 11.7, 0.61], [0.3, 11.7, 0.61]])} fill={p.screen} stroke={shade(p.gold, -0.2)} strokeWidth="1" />
        {/* glass sheen sweeping across */}
        <polygon points={poly([[0.3, 0.3, 0.62], [2.2, 0.3, 0.62], [0.3, 3.6, 0.62]])} fill="#ffffff" opacity="0.06" />
        {/* island + status */}
        <polygon points={poly([[2.6, 0.5, 0.62], [4.4, 0.5, 0.62], [4.4, 0.75, 0.62], [2.6, 0.75, 0.62]])} fill="#000" />
        {/* side buttons on the right face */}
        <polygon points={poly([[7, 2.5, 0.18], [7, 3.6, 0.18], [7, 3.6, 0.42], [7, 2.5, 0.42]])} fill={shade(p.gold, 0.25)} stroke={INK} strokeWidth="1" />

        {/* ── Clock widget (back left) ── */}
        <Widget x={0.6} y={0.9} w={2.7} d={2.7} c={p.tile} />
        <OnTop at={[1.95, 2.25, 1.05]}>
          <circle r="44" fill="none" stroke={p.ink} strokeWidth="3" opacity="0.6" />
          {Array.from({ length: 12 }, (_, i) => {
            const a = (i / 12) * Math.PI * 2;
            return <line key={i} x1={Math.sin(a) * 36} y1={-Math.cos(a) * 36} x2={Math.sin(a) * (i % 3 ? 40 : 32)} y2={-Math.cos(a) * (i % 3 ? 40 : 32)} stroke={p.ink} strokeWidth="2.5" opacity="0.6" />;
          })}
          <line x1="0" y1="0" x2="12" y2="-20" stroke={p.ink} strokeWidth="5" strokeLinecap="round" />
          <g>
            <animateTransform attributeName="transform" type="rotate" values="0;360" dur="3s" repeatCount="indefinite" />
            <line x1="0" y1="6" x2="0" y2="-34" stroke={p.gold} strokeWidth="3.5" strokeLinecap="round" />
          </g>
          <circle r="5" fill={p.gold} />
        </OnTop>

        {/* ── Bar-chart widget (back right) ── */}
        <Widget x={3.7} y={0.9} w={2.7} d={2.7} c={p.tile} />
        {[
          [4.15, 0.9, 0],
          [4.85, 1.5, 0.33],
          [5.55, 1.1, 0.66],
        ].map(([x, h, ph], i) => {
          const [ax, ay] = S([x + 0.25, 2.55, 1.05]);
          return (
            <g key={i} transform={`translate(${ax} ${ay})`}>
              <g>
                <animateTransform attributeName="transform" type="scale" values="1 1;1 0.55;1 1" dur="1.5s" begin={`-${(ph * 1.5).toFixed(2)}s`} repeatCount="indefinite" {...spline} />
                <g transform={`translate(${-ax} ${-ay})`}>
                  <IsoBox x={x} y={2.3} z={1.05} w={0.5} d={0.5} h={h} color={i === 1 ? p.gold : shade(p.ink, 0.25)} u={U} ink={{ stroke: INK }} />
                </g>
              </g>
            </g>
          );
        })}

        {/* ── The empty slot (dashed) under the dropping widget ── */}
        <polygon points={poly([[0.6, 4, 0.62], [6.4, 4, 0.62], [6.4, 7, 0.62], [0.6, 7, 0.62]])} fill={p.gold} fillOpacity="0.06" stroke={p.gold} strokeWidth="2" strokeDasharray="8 7">
          <animate attributeName="stroke-dashoffset" values="0;-30" dur="1s" repeatCount="indefinite" />
        </polygon>
        {/* landing ripple on the glass */}
        <OnTop at={[3.5, 5.5, 0.62]}>
          <rect x="-116" y="-60" width="232" height="120" rx="20" fill="none" stroke={p.glow} strokeWidth="3" opacity="0">
            <animate attributeName="opacity" values="0;0;0.9;0;0" keyTimes={`0;${LAND - 0.001};${LAND};${LAND + 0.15};1`} dur={`${LOOP}s`} repeatCount="indefinite" />
            <animateTransform attributeName="transform" type="scale" values="1;1;1;1.35;1.35" keyTimes={`0;${LAND - 0.001};${LAND};${LAND + 0.15};1`} dur={`${LOOP}s`} repeatCount="indefinite" />
          </rect>
        </OnTop>

        {/* ── The new gold widget: drops in on the moment ── */}
        <g>
          <animate attributeName="opacity" values="1;1;0;0;1;1" keyTimes="0;0.3;0.36;0.44;0.45;1" dur={`${LOOP}s`} repeatCount="indefinite" />
          <animateTransform
            attributeName="transform"
            type="translate"
            values="0 0;0 0;0 -340;0 0;0 -12;0 0;0 0"
            keyTimes="0;0.44;0.45;0.55;0.58;0.61;1"
            dur={`${LOOP}s`}
            repeatCount="indefinite"
            calcMode="spline"
            keySplines="0 0 1 1;0 0 1 1;0.55 0 0.9 0.55;0.2 0.8 0.4 1;0.5 0 0.5 1;0 0 1 1"
          />
          <IsoBox x={0.6} y={4} z={0.6} w={5.8} d={3} h={0.55} color={p.gold} u={U} ink={{ stroke: INK }} />
          <polygon points={poly([[0.6, 4, 1.15], [6.4, 4, 1.15], [6.4, 7, 1.15], [0.6, 7, 1.15]])} fill="url(#ww-gold)" stroke={INK} strokeWidth="1.2" />
          <OnTop at={[0.95, 4.35, 1.15]}>
            <circle cx="8" cy="12" r="5" fill={p.ink}>
              <animate attributeName="opacity" values="1;0.25;1" dur="1s" repeatCount="indefinite" />
            </circle>
            <text x="20" y="17" fontFamily="'JetBrains Mono',ui-monospace,monospace" fontSize="13" letterSpacing="2.5" fill={p.ink} opacity="0.75">
              LISBON TRIP
            </text>
            <text x="2" y="78" fontFamily="'Big Shoulders Display','Oswald',sans-serif" fontWeight="900" fontSize="62" fill={p.ink}>
              {p.widgetValue}
            </text>
            <text x="4" y="102" fontFamily="'Outfit',system-ui,sans-serif" fontWeight="500" fontSize="13" fill={p.ink} opacity="0.7">
              TAP 1352 · Fri 9 Jan
            </text>
          </OnTop>
        </g>
        {/* flash on landing */}
        <ellipse cx={slotC[0]} cy={slotC[1]} rx="260" ry="150" fill="url(#ww-flash)" opacity="0" style={{ mixBlendMode: 'screen' }}>
          <animate attributeName="opacity" values="0;0;1;0;0" keyTimes={`0;${LAND - 0.005};${LAND + 0.005};${LAND + 0.1};1`} dur={`${LOOP}s`} repeatCount="indefinite" />
        </ellipse>

        {/* ── Ring-gauge widget (front left) ── */}
        <Widget x={0.6} y={7.5} w={2.7} d={2.7} c={p.tile} />
        <OnTop at={[1.95, 8.85, 1.05]}>
          <circle r="36" fill="none" stroke={p.ink} strokeOpacity="0.15" strokeWidth="10" />
          <circle r="36" fill="none" stroke={p.gold} strokeWidth="10" strokeLinecap="round" strokeDasharray="226" transform="rotate(-90)">
            <animate attributeName="stroke-dashoffset" values="170;58;170" dur={`${LOOP}s`} repeatCount="indefinite" {...spline} />
          </circle>
          <text x="0" y="6" textAnchor="middle" fontFamily="'Big Shoulders Display','Oswald',sans-serif" fontWeight="900" fontSize="20" fill={p.ink}>
            7,412
          </text>
        </OnTop>

        {/* ── Train widget (front right) with a live dot ── */}
        <Widget x={3.7} y={7.5} w={2.7} d={2.7} c={shade(p.ink, 0.12)} />
        <OnTop at={[3.95, 7.75, 1.05]}>
          <circle cx="12" cy="14" r="6" fill={p.gold} filter="url(#ww-glow)">
            <animate attributeName="opacity" values="1;1;0.2;1" keyTimes="0;0.5;0.75;1" dur="1.5s" repeatCount="indefinite" />
          </circle>
          <text x="26" y="19" fontFamily="'JetBrains Mono',ui-monospace,monospace" fontSize="12" letterSpacing="2" fill={p.tile} opacity="0.7">
            RED LINE
          </text>
          <text x="6" y="70" fontFamily="'Big Shoulders Display','Oswald',sans-serif" fontWeight="900" fontSize="44" fill={p.gold}>
            {p.trainValue}
          </text>
          <text x="8" y="90" fontFamily="'Outfit',system-ui,sans-serif" fontSize="11" fill={p.tile} opacity="0.65">
            to Union Stn
          </text>
        </OnTop>

        {/* ── App row ── */}
        {[0, 1, 2, 3].map((i) => (
          <IsoBox key={i} x={0.7 + i * 1.5} y={10.6} z={0.6} w={1.05} d={0.85} h={0.2} color={i === 3 ? p.gold : shade(p.body, 0.25)} u={U} ink={{ stroke: INK }} />
        ))}

        {/* notification ping on the phone's back-right corner */}
        {(() => {
          const [nx, ny] = S([6.7, 0.3, 0.9]);
          return (
            <g>
              <circle cx={nx} cy={ny} r="9" fill={p.gold} filter="url(#ww-glow)" />
              <circle cx={nx} cy={ny} r="9" fill="none" stroke={p.gold} strokeWidth="2">
                <animate attributeName="r" values="9;30" dur="2s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="0.9;0" dur="2s" repeatCount="indefinite" />
              </circle>
            </g>
          );
        })()}

        {/* ── Desk still life: coffee cup (right) with steam, a plant (front left) ── */}
        <ellipse cx={S([9.6, 3.2, 0])[0] - 30} cy={S([9.6, 3.2, 0])[1] + 6} rx="46" ry="18" fill="#000" opacity="0.35" filter="url(#ww-blur)" />
        <IsoCylinder x={9.6} y={3.2} r={0.75} h={1.5} color={p.tile} u={U} ink={{ stroke: INK }} />
        <ellipse cx={steam[0]} cy={steam[1] + 1.5} rx={0.6 * U * 1.22} ry={0.6 * U * 0.7} fill={shade(p.gold, -0.55)} />
        <path d={`M${S([10.35, 3.2, 1.2])[0]},${S([10.35, 3.2, 1.2])[1]} c22,-4 24,24 2,30`} fill="none" stroke={p.tile} strokeWidth="6" strokeLinecap="round" />
        {[0, 1, 2].map((k) => (
          <path key={k} d={`M${steam[0] - 10 + k * 10},${steam[1] - 6} c-8,-14 8,-22 0,-36 c-8,-14 8,-22 0,-36`} fill="none" stroke={p.glow} strokeWidth="3" strokeLinecap="round" opacity="0">
            <animate attributeName="opacity" values="0;0.5;0" dur="3s" begin={`-${k}s`} repeatCount="indefinite" />
            <animateTransform attributeName="transform" type="translate" values="0 10;0 -24" dur="3s" begin={`-${k}s`} repeatCount="indefinite" />
          </path>
        ))}
        {(() => {
          const [px, py] = S([1.2, 14.6, 1.1]);
          return (
            <g>
              <ellipse cx={px - 24} cy={py + 48} rx="40" ry="16" fill="#000" opacity="0.35" filter="url(#ww-blur)" />
              <IsoCylinder x={1.2} y={14.6} r={0.6} h={1.1} color={shade(p.gold, -0.1)} u={U} ink={{ stroke: INK }} />
              <g stroke={INK} strokeWidth="1.1">
                <animateTransform attributeName="transform" type="rotate" values={`-3 ${px} ${py};3 ${px} ${py};-3 ${px} ${py}`} dur="3s" repeatCount="indefinite" {...spline} />
                <ellipse cx={px - 16} cy={py - 30} rx="12" ry="30" transform={`rotate(-28 ${px - 16} ${py - 30})`} fill="#4F7A5A" />
                <ellipse cx={px + 14} cy={py - 34} rx="12" ry="32" transform={`rotate(24 ${px + 14} ${py - 34})`} fill="#5F8F69" />
                <ellipse cx={px} cy={py - 44} rx="11" ry="34" fill="#6FA078" />
              </g>
            </g>
          );
        })()}
      </g>

      {/* ── Prompt bubble floating above, with typing dots and a stream of motes into the slot ── */}
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;0 -8;0 0" dur="3s" repeatCount="indefinite" {...spline} />
        {[0, 1, 2].map((k) => (
          <circle key={k} r="4" fill={p.gold} filter="url(#ww-glow)" opacity="0">
            <animateMotion dur="2s" begin={`-${(k * 0.66).toFixed(2)}s`} repeatCount="indefinite" path={`M${bx + 350},${by + 150} C${bx + 460},${by + 220} ${OX + slotC[0] - 120},${OY + slotC[1] - 220} ${OX + slotC[0]},${OY + slotC[1] - 40}`} />
            <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.15;0.8;1" dur="2s" begin={`-${(k * 0.66).toFixed(2)}s`} repeatCount="indefinite" />
          </circle>
        ))}
        <rect x={bx} y={by} width="420" height="128" rx="34" fill={lightBg ? '#FFFFFF' : '#1C1C20'} stroke={p.gold} strokeWidth="2" />
        <path d={`M${bx + 320},${by + 126} l44,36 l-6,-36 Z`} fill={lightBg ? '#FFFFFF' : '#1C1C20'} stroke={p.gold} strokeWidth="2" strokeLinejoin="round" />
        <rect x={bx + 312} y={by + 117} width="56" height="9" fill={lightBg ? '#FFFFFF' : '#1C1C20'} />
        <text x={bx + 30} y={by + 38} fontFamily="'JetBrains Mono',ui-monospace,monospace" fontSize="14" letterSpacing="3" fill={p.gold}>
          ✦ ASK LAPEL
        </text>
        <text x={bx + 30} y={by + 76} fontFamily="'Outfit',system-ui,sans-serif" fontWeight="500" fontSize="25" fill={lightBg ? '#1C1C20' : '#F3EDE2'}>
          {p.prompt}
        </text>
        {[0, 1, 2].map((k) => (
          <circle key={k} cx={bx + 34 + k * 18} cy={by + 102} r="5" fill={p.gold}>
            <animate attributeName="opacity" values="0.25;1;0.25" dur="1s" begin={`-${(1 - k * 0.2).toFixed(2)}s`} repeatCount="indefinite" />
          </circle>
        ))}
      </g>
    </svg>
  );
}
