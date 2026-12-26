// Stub, the candle from Tallow. Origin at the middle of the saucer; about 300 wide
// and 400 tall including the flame.
import { mix } from '@/kit';

/** Blend two hex colours. */
export function blend(a: string, b: string, t: number) {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(mix((pa >> s) & 255, (pb >> s) & 255, Math.min(1, Math.max(0, t)))).toString(16).padStart(2, '0');
  return `#${ch(16)}${ch(8)}${ch(0)}`;
}

export interface Tones {
  background: string;
  stone: string;
  accent: string;
  wax: string;
  flame: string;
}

/** A flame standing on (0, 0), about 170 tall. */
export function Flame({ c, frame, seed = 0 }: { c: Tones; frame: number; seed?: number }) {
  const sway = Math.sin(frame / 5.3 + seed * 2.1) * 9 + Math.sin(frame / 3.1 + seed) * 4;
  const tall = 1 + Math.sin(frame / 4.2 + seed * 3) * 0.05;
  return (
    <g transform={`scale(${2 - tall} ${tall})`}>
      <path d={`M${2 + sway},-168 C22,-128 52,-96 48,-50 C46,-14 26,4 0,4 C-28,4 -48,-14 -48,-48 C-48,-84 -10,-104 ${2 + sway},-168 Z`} fill={c.flame} />
      <path d={`M${2 + sway * 0.7},-118 C16,-90 34,-70 32,-40 C30,-14 16,0 0,0 C-18,0 -32,-14 -32,-38 C-32,-64 -6,-78 ${2 + sway * 0.7},-118 Z`} fill={blend(c.flame, c.wax, 0.55)} />
      <path d={`M${1 + sway * 0.4},-70 C10,-54 18,-44 17,-26 C16,-10 9,-3 0,-3 C-10,-3 -17,-12 -17,-26 C-17,-42 -4,-48 ${1 + sway * 0.4},-70 Z`} fill={blend(c.wax, '#FFFFFF', 0.5)} />
    </g>
  );
}

export function Stub({ c, frame, lit = 1, blink = false, cheer = 0 }: { c: Tones; frame: number; lit?: number; blink?: boolean; cheer?: number }) {
  const H = 214;
  const wax = blend(blend(c.background, c.wax, 0.35), c.wax, lit);
  const shadow = blend(wax, c.stone, 0.62);
  const hand = -146 - cheer * 34;
  return (
    <g>
      <defs>
        <linearGradient id="st-wax" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={blend(wax, c.flame, 0.5 * lit)} />
          <stop offset="0.36" stopColor={wax} />
          <stop offset="1" stopColor={blend(wax, c.stone, 0.5)} />
        </linearGradient>
      </defs>
      <circle cx={148} cy={-10} r={24} fill="none" stroke={blend(c.accent, c.background, 0.25)} strokeWidth={13} />
      <ellipse cy={10} rx={150} ry={34} fill={blend(c.accent, c.background, 0.5)} />
      <ellipse rx={150} ry={32} fill={c.accent} />
      <ellipse cy={3} rx={112} ry={21} fill={blend(c.accent, c.background, 0.42)} />
      <path d={`M-88,${-H + 16} C-90,-140 -90,-70 -90,-14 C-60,14 60,14 90,-14 C90,-70 90,-140 88,${-H + 22} C60,${-H - 6} -60,${-H - 10} -88,${-H + 16} Z`} fill="url(#st-wax)" />
      <path d="M44,8 C66,4 82,-4 90,-14 C90,-70 90,-140 88,-192 C76,-198 66,-202 56,-204 C64,-140 62,-60 44,8 Z" fill={shadow} opacity={0.5} />
      <path
        d={`M-92,${-H + 20} C-98,${-H - 8} -60,${-H - 22} 0,${-H - 20} C64,${-H - 20} 98,${-H - 6} 92,${-H + 24} C92,${-H + 60} 90,${-H + 72} 82,${-H + 72} C72,${-H + 72} 74,${-H + 44} 62,${-H + 40} C48,${-H + 36} 52,${-H + 58} 40,${-H + 58} C28,${-H + 58} 32,${-H + 34} 16,${-H + 32} C0,${-H + 30} 2,${-H + 48} -12,${-H + 48} C-26,${-H + 48} -22,${-H + 34} -36,${-H + 36} C-52,${-H + 38} -46,${-H + 118} -62,${-H + 118} C-78,${-H + 118} -72,${-H + 56} -82,${-H + 52} C-90,${-H + 48} -92,${-H + 34} -92,${-H + 20} Z`}
        fill={blend(wax, c.flame, 0.16 * lit)}
      />
      <ellipse cy={-H - 4} rx={62} ry={11} fill={blend(c.flame, wax, 0.45)} />
      <path d={`M-84,-112 C-112,-108 -128,-122 -138,${hand}`} fill="none" stroke={wax} strokeWidth={21} strokeLinecap="round" />
      <path d={`M86,-104 C116,-100 132,-118 142,${hand}`} fill="none" stroke={blend(wax, shadow, 0.3)} strokeWidth={21} strokeLinecap="round" />
      {[-28, 36].map((x) =>
        blink ? (
          <path key={x} d={`M${x - 11},-103 Q${x},-96 ${x + 11},-103`} fill="none" stroke={c.background} strokeWidth={7} strokeLinecap="round" />
        ) : (
          <g key={x}>
            <ellipse cx={x} cy={-104} rx={10} ry={15} fill={c.background} />
            <circle cx={x + 3} cy={-110} r={4} fill={c.wax} />
          </g>
        ),
      )}
      <path d="M-10,-78 C-4,-68 12,-68 18,-78" fill="none" stroke={c.background} strokeWidth={7} strokeLinecap="round" />
      <ellipse cx={-50} cy={-82} rx={13} ry={8} fill={c.flame} opacity={0.5} />
      <ellipse cx={58} cy={-82} rx={13} ry={8} fill={c.flame} opacity={0.5} />
      <path d={`M0,${-H - 4} C2,${-H - 18} -2,${-H - 26} 2,${-H - 36}`} stroke={c.background} strokeWidth={8} strokeLinecap="round" fill="none" />
      <g transform={`translate(0 ${-H - 18}) scale(${lit})`}>
        <Flame c={c} frame={frame} seed={7} />
      </g>
    </g>
  );
}
