// The groomer seen from above, facing right. Drawn in a 300 x 240 box centred
// on (0, 0): blade at the front, tiller at the back.
import { shade } from '@/kit';

export function GroomerTop({ body, frame, glow = 0.8 }: { body: string; frame: number; glow?: number }) {
  const dark = '#1B2831';
  const steel = '#C9DAE3';
  const crawl = (frame * 2.4) % 17;
  const turn = frame * 7;
  return (
    <g>
      <defs>
        <linearGradient id="gt-beam" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#FFE7B5" stopOpacity={0.75 * glow} />
          <stop offset="1" stopColor="#FFE7B5" stopOpacity="0" />
        </linearGradient>
        <clipPath id="gt-track">
          <rect x={-92} y={-96} width={184} height={52} rx={16} />
          <rect x={-92} y={44} width={184} height={52} rx={16} />
        </clipPath>
      </defs>
      <path d="M150,-60 L430,-140 L430,20 L150,-30 Z M150,30 L430,-20 L430,140 L150,60 Z" fill="url(#gt-beam)" />
      {/* Shadow: the machine's own outline, pushed down the slope */}
      <g transform="translate(-6 13)" fill="#17364A" opacity={0.22}>
        <rect x={-92} y={-96} width={184} height={52} rx={16} />
        <rect x={-92} y={44} width={184} height={52} rx={16} />
        <rect x={-112} y={-54} width={236} height={108} rx={18} />
        <rect x={-144} y={-116} width={36} height={232} rx={11} />
        <path d="M124,-118 Q150,-116 150,-90 L150,90 Q150,116 124,118 L120,104 Q132,60 132,0 Q132,-60 120,-104 Z" />
      </g>
      {/* Tracks */}
      <g clipPath="url(#gt-track)">
        <rect x={-92} y={-96} width={184} height={192} fill={dark} />
        {Array.from({ length: 13 }, (_, i) => (
          <rect key={i} x={-110 + i * 17 - crawl + 17} y={-96} width={6} height={192} fill={shade(dark, 0.3)} />
        ))}
      </g>
      {/* Blade and arms */}
      <rect x={84} y={-40} width={52} height={12} rx={5} fill={dark} />
      <rect x={84} y={28} width={52} height={12} rx={5} fill={dark} />
      <path d="M124,-118 Q150,-116 150,-90 L150,90 Q150,116 124,118 L120,104 Q132,60 132,0 Q132,-60 120,-104 Z" fill={steel} />
      <path d="M124,-118 Q150,-116 150,-90 L150,90 Q150,116 124,118 Q142,60 142,0 Q142,-60 124,-118 Z" fill="#F4F8FA" />
      {/* Body */}
      <rect x={-86} y={-54} width={176} height={108} rx={18} fill={body} />
      <rect x={-86} y={-54} width={62} height={108} rx={18} fill={shade(body, -0.16)} />
      {[0, 1, 2, 3].map((i) => <rect key={i} x={-74 + i * 11} y={-28} width={5} height={56} rx={2.5} fill={shade(body, -0.45)} />)}
      {/* Cab: windscreen, roof, side glass */}
      <path d="M20,-46 L64,-40 Q74,-38 74,-28 L74,28 Q74,38 64,40 L20,46 Z" fill="#D5E9F2" />
      <path d="M44,-43 L58,-41 L46,41 L32,44 Z" fill="#ffffff" opacity={0.7} />
      <rect x={-26} y={-46} width={62} height={92} rx={13} fill={shade(body, 0.12)} />
      <rect x={-18} y={-38} width={46} height={76} rx={9} fill="none" stroke={shade(body, -0.22)} strokeWidth={3} />
      {/* Headlamps */}
      <rect x={82} y={-50} width={13} height={22} rx={5} fill="#FFE7B5" />
      <rect x={82} y={28} width={13} height={22} rx={5} fill="#FFE7B5" />
      {/* Beacon, turning */}
      <circle cx={4} cy={0} r={24} fill="#FFC24A" opacity={0.28 + 0.18 * Math.sin(frame / 5)} />
      <circle cx={4} cy={0} r={12} fill="#FFC24A" />
      <g transform={`rotate(${turn} 4 0)`}>
        <path d="M4,0 L15,-6 L15,6 Z" fill="#FFF8E8" />
      </g>
      {/* Tiller and comb */}
      <rect x={-112} y={-14} width={34} height={28} rx={5} fill={dark} />
      <rect x={-134} y={-116} width={26} height={232} rx={11} fill={steel} />
      <rect x={-146} y={-114} width={16} height={228} rx={5} fill={dark} />
    </g>
  );
}
