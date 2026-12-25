// The release artwork: the cover (a pot made of level bars) and the clay record.
import { useId } from 'react';
import { Img } from 'remotion';
import { FONTS, type FontKey } from '@/lib/fonts';
import { displayFace, hexA, shade } from '@/kit';

/** Half-widths of the pot, lip to foot, 0..1. The song's waveform stood on its end. */
export const POT = [0.52, 0.33, 0.27, 0.33, 0.5, 0.7, 0.85, 0.95, 1, 0.97, 0.88, 0.76, 0.62, 0.5, 0.42];

const lumOf = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return (((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114) / 255;
};
export const isDark = (hex: string) => lumOf(hex) < 0.5;

export function Cover({ size, sleeve, bars, spot, title, artist, font, image }: { size: number; sleeve: string; bars: string; spot: string; title: string; artist: string; font: FontKey; image?: string }) {
  const pitch = 4.35;
  const top = 50 - ((POT.length - 1) * pitch) / 2;
  return (
    <div style={{ position: 'relative', width: size, height: size, background: sleeve, borderRadius: size * 0.008, overflow: 'hidden' }}>
      {image ? (
        <Img src={image} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
      ) : (
        <svg viewBox="0 0 100 100" width="100%" height="100%" style={{ display: 'block' }}>
          <circle cx={50} cy={57} r={36.5} fill={shade(sleeve, isDark(sleeve) ? 0.13 : -0.09)} />
          {POT.map((w, i) => (
            <rect key={i} x={50 - w * 25} y={top + i * pitch - 1.5} width={w * 50} height={3} rx={1.5} fill={i === 9 ? spot : bars} />
          ))}
          <text x={6} y={11.5} fill={bars} style={{ ...displayFace(font), fontSize: title.length > 10 ? 5 : 7.4, letterSpacing: '-0.02em' }}>{title}</text>
          <text x={94} y={11} textAnchor="end" fill={bars} style={{ fontFamily: FONTS.outfit, fontWeight: 500, fontSize: 3.6 }}>{artist}</text>
        </svg>
      )}
      {/* Card fold at the spine and light falling across the board. */}
      <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(90deg, rgba(0,0,0,0.22) 0%, rgba(255,255,255,0.16) 1.4%, transparent 3.4%), linear-gradient(125deg, rgba(255,255,255,0.16) 0%, transparent 42%, rgba(0,0,0,0.12) 100%)` }} />
    </div>
  );
}

export function Disc({ size, clay, label, mark, angle = 0 }: { size: number; clay: string; label: string; mark: string; angle?: number }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const rings = Array.from({ length: 26 }, (_, i) => 19 + i * 1.15);
  const lit = isDark(clay) ? 0.34 : 0.3;
  return (
    <div style={{ position: 'relative', width: size, height: size, borderRadius: '50%', background: clay, overflow: 'hidden' }}>
      <svg viewBox="0 0 100 100" width="100%" height="100%" style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <radialGradient id={`${id}r`}>
            <stop offset="0.82" stopColor="#000" stopOpacity="0" />
            <stop offset="1" stopColor="#000" stopOpacity="0.2" />
          </radialGradient>
        </defs>
        {rings.map((r, i) => (
          <circle key={i} cx={50} cy={50} r={r} fill="none" stroke={shade(clay, i % 9 === 8 ? -0.42 : -0.24)} strokeWidth={i % 9 === 8 ? 0.9 : 0.42} />
        ))}
        <circle cx={50} cy={50} r={50} fill={`url(#${id}r)`} />
      </svg>
      {/* Two soft glints that stay put while the record turns under them. */}
      <div style={{ position: 'absolute', inset: 0, background: `conic-gradient(from 18deg, transparent 0deg, ${hexA('#FFF3E0', lit)} 26deg, transparent 58deg, transparent 180deg, ${hexA('#FFF3E0', lit * 0.75)} 208deg, transparent 240deg)` }} />
      <svg viewBox="0 0 100 100" width="100%" height="100%" style={{ position: 'absolute', inset: 0, rotate: `${angle}deg` }}>
        <circle cx={50} cy={50} r={17} fill={label} />
        <circle cx={50} cy={50} r={15.6} fill="none" stroke={mark} strokeOpacity={0.35} strokeWidth={0.35} />
        {[4, 7.5, 5.2, 2.6].map((w, i) => (
          <rect key={i} x={50 - w} y={37.6 + i * 2.1} width={w * 2} height={1.1} rx={0.55} fill={mark} />
        ))}
        <circle cx={50} cy={50} r={2.4} fill={mark} />
        <rect x={44} y={58} width={12} height={0.9} rx={0.45} fill={mark} opacity={0.6} />
      </svg>
    </div>
  );
}
