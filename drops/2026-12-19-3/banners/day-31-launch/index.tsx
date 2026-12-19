import { z } from 'zod';
import { color, font, image, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, BannerSize } from '@/lib/types';
import { Backdrop, displayFace, hexA, rand } from '@/kit';

export const meta: AssetMeta = {
  kind: 'banner',
  name: 'Day 31 Launch',
  description:
    'Launch banner for Kiln: a heavy streetwear headline beside a session timeline where the 30-day cleanup line is slashed in pink and every session past it still glows, with stat chips and an install CTA.',
  tags: ['launch', 'hero', 'social', 'timeline', 'kiln'],
};

export const schema = z.object({
  eyebrow: text().default('Launching today · Kiln 1.0'),
  headline: text().default('Day 31. Still here.'),
  body: textarea().default('Claude Code clears local sessions after 30 days. Kiln fires every one into a searchable archive you can resume, forever.'),
  cta: text('Button (empty to hide)').default('brew install kiln'),
  chip1: text('Chip 1').default('1,284 sessions kept'),
  chip2: text('Chip 2').default('Oldest · 412 days'),
  cliffLabel: text('Cleanup line label').default('Day 30 · auto-delete'),
  font: font('Headline font').default('dela'),
  background: color().default('#1A0A06'),
  surface: color().default('#2E120B'),
  accent: color().default('#FF4D00'),
  accent2: color('Kept glow').default('#FFB000'),
  pop: color('Cleanup line').default('#FF2E63'),
  textColor: color('Text').default('#FFEDE0'),
  logo: image('Logo (optional)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  gold: { background: '#0D0D0F', surface: '#1C1C20', accent: '#C9A45C', accent2: '#E8D9B5', pop: '#E3173E', textColor: '#F3EDE2', font: 'bodoni', headline: 'Every session, kept.' },
  acid: { background: '#0B0B0B', surface: '#1A1A1A', accent: '#C6FF00', accent2: '#00F0FF', pop: '#FF00E5', textColor: '#F0FFE0', headline: 'Day 412. Still here.' },
  riso: { background: '#F4EFE6', surface: '#EAE2D3', accent: '#FF48B0', accent2: '#0078BF', pop: '#FF2E63', textColor: '#1F2A6B', eyebrow: 'Now on Product Hunt' },
  minimal: { chip1: '', chip2: '', body: 'Keep every Claude Code session past day 30.', eyebrow: 'Kiln' },
};

type P = z.infer<typeof schema> & BannerSize;

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 140;
};

/** Session timeline: columns are weeks, oldest on the left. The cleanup line sits near the right edge. */
function Timeline({ x, y, w, h, rows, p }: { x: number; y: number; w: number; h: number; rows: number; p: P }) {
  const dark = isDark(p.background);
  const cols = Math.max(8, Math.round((w / h) * rows));
  const cell = Math.min(w / cols, h / rows);
  const gap = cell * 0.2;
  const gw = cell * cols;
  const gh = cell * rows;
  const ox = x + (w - gw) / 2;
  const oy = y + (h - gh) / 2;
  const cliff = cols - Math.max(2, Math.round(cols * 0.22));
  const cliffX = ox + cliff * cell - gap / 2;
  const lab = Math.max(11, cell * 0.36);
  const tiles = [];
  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows; r++) {
      const k = rand(c * 31.7 + r * 7.3);
      const empty = k < 0.16;
      const kept = c < cliff;
      const heat = 0.45 + rand(c * 3.1 + r * 11.9) * 0.55;
      const col = k > 0.78 ? p.accent : p.accent2;
      if (!kept && !empty) {
        // Fresh, unfired sessions: pale raw clay, no glow.
        tiles.push(
          <div
            key={`${c}-${r}`}
            style={{
              position: 'absolute',
              left: ox + c * cell,
              top: oy + r * cell,
              width: cell - gap,
              height: cell - gap,
              borderRadius: cell * 0.22,
              background: hexA(p.textColor, 0.1 + heat * 0.12),
              border: `1px dashed ${hexA(p.textColor, 0.35)}`,
            }}
          />,
        );
        continue;
      }
      tiles.push(
        <div
          key={`${c}-${r}`}
          style={{
            position: 'absolute',
            left: ox + c * cell,
            top: oy + r * cell,
            width: cell - gap,
            height: cell - gap,
            borderRadius: cell * 0.22,
            background: empty
              ? hexA(dark ? '#ffffff' : '#000000', 0.04)
              : `linear-gradient(150deg, ${hexA('#ffffff', kept ? 0.45 : 0.25)} 0%, ${hexA(col, heat)} 38%, ${hexA(col, heat * 0.8)} 100%)`,
            border: empty ? `1px solid ${hexA(p.textColor, 0.08)}` : `1px solid ${hexA(col, 0.6)}`,
            boxShadow: empty ? undefined : `0 0 ${cell * (kept ? 0.5 : 0.3)}px ${hexA(col, kept ? 0.45 * heat : 0.3)}`,
          }}
        />,
      );
    }
  }
  return (
    <>
      {tiles}
      {/* cleanup line */}
      <div
        style={{
          position: 'absolute',
          left: cliffX - cell * 0.06,
          top: oy - cell * 0.7,
          width: cell * 0.12,
          height: gh + cell * 1.2,
          background: p.pop,
          borderRadius: cell,
          rotate: '8deg',
          boxShadow: `0 0 ${cell * 0.6}px ${hexA(p.pop, 0.8)}`,
        }}
      />
      {/* labels: oldest ← … cleanup … today */}
      <div style={{ position: 'absolute', left: ox, top: oy + gh + cell * 0.25, fontFamily: FONTS.chakra, fontWeight: 700, fontSize: lab, letterSpacing: '0.2em', color: p.accent2, whiteSpace: 'nowrap' }}>
        ← KEPT BY KILN
      </div>
      <div style={{ position: 'absolute', right: `calc(100% - ${ox + gw}px)`, top: oy + gh + cell * 0.25, fontFamily: FONTS.chakra, fontWeight: 700, fontSize: lab, letterSpacing: '0.2em', color: hexA(p.textColor, 0.6), whiteSpace: 'nowrap' }}>
        TODAY
      </div>
      <div
        style={{
          position: 'absolute',
          right: `calc(100% - ${cliffX - cell * 0.2}px)`,
          top: oy - cell * 1.05,
          padding: `${lab * 0.3}px ${lab * 0.7}px`,
          borderRadius: lab,
          background: p.pop,
          color: dark ? p.background : '#ffffff',
          fontFamily: FONTS.chakra,
          fontWeight: 700,
          fontSize: lab * 0.95,
          letterSpacing: '0.14em',
          textTransform: 'uppercase',
          whiteSpace: 'nowrap',
          boxShadow: `0 ${lab * 0.3}px ${lab * 1.4}px ${hexA(p.pop, 0.45)}`,
        }}
      >
        {p.cliffLabel}
      </div>
    </>
  );
}

function Chip({ x, right, y, size, label, p, dot }: { x?: number; right?: number; y: number; size: number; label: string; p: P; dot: string }) {
  if (!label) return null;
  const dark = isDark(p.background);
  return (
    <div
      style={{
        position: x === undefined && right === undefined ? 'relative' : 'absolute',
        left: x,
        right,
        top: x === undefined && right === undefined ? undefined : y,
        display: 'flex',
        alignItems: 'center',
        gap: size * 0.6,
        padding: `${size * 0.65}px ${size * 1.05}px`,
        borderRadius: size * 0.5,
        fontFamily: FONTS.chakra,
        fontWeight: 700,
        fontSize: size,
        letterSpacing: '0.06em',
        whiteSpace: 'nowrap',
        color: p.textColor,
        background: dark ? hexA(p.surface, 0.85) : hexA('#ffffff', 0.8),
        border: `1px solid ${hexA(p.textColor, dark ? 0.14 : 0.12)}`,
        boxShadow: `0 ${size}px ${size * 3}px rgba(0,0,0,${dark ? 0.45 : 0.1}), inset 0 1px 0 ${hexA('#ffffff', dark ? 0.1 : 0.7)}`,
      }}
    >
      <span style={{ width: size * 0.55, height: size * 0.55, borderRadius: 2, background: dot, boxShadow: `0 0 ${size * 0.8}px ${dot}`, rotate: '45deg' }} />
      {label}
    </div>
  );
}

export default function Day31Launch(p: P) {
  const { width: W, height: H } = p;
  const stacked = W / H < 1.3;
  const strip = W / H > 3;
  const dark = isDark(p.background);

  const pad = stacked ? W * 0.08 : Math.max(W * 0.05, H * 0.1);
  const colW = stacked ? W - pad * 2 : W * (strip ? 0.42 : 0.44);
  const head = stacked ? Math.min(W * 0.088, H * 0.07) : Math.min(H * (strip ? 0.17 : 0.12), colW * 0.125);
  const small = Math.max(head * (strip ? 0.3 : 0.33), 14);

  // Visual region
  const vx = stacked ? pad : pad + colW + W * 0.05;
  const vw = stacked ? W - pad * 2 : W - vx - pad;
  const vy = stacked ? H * 0.12 : H * (strip ? 0.2 : 0.26);
  const vh = stacked ? H * 0.3 : H * (strip ? 0.56 : 0.46);
  const rows = strip ? 4 : 6;

  const headColor = p.textColor;
  return (
    <div style={{ width: W, height: H, position: 'relative', overflow: 'hidden', color: p.textColor, fontFamily: FONTS.familjen }}>
      <Backdrop
        base={p.background}
        grid={{ opacity: dark ? 0.06 : 0.1, size: Math.round(Math.min(W, H) / 22), color: dark ? '255,255,255' : '11,16,38' }}
        lift={dark ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.6)'}
        glows={[
          { x: vx + vw * 0.4, y: vy + vh * 0.5, size: Math.max(vw, vh) * 1.4, color: hexA(p.accent, dark ? 0.32 : 0.18), opacity: 0.9 },
          { x: vx + vw * 0.85, y: vy + vh * 0.6, size: Math.max(vw, vh) * 0.7, color: hexA(p.pop, dark ? 0.25 : 0.12), opacity: 0.8 },
          { x: stacked ? W * 0.2 : W * 0.1, y: H, size: Math.max(W, H) * 0.8, color: hexA(p.accent2, dark ? 0.12 : 0.12), opacity: 0.8 },
        ]}
        grain={dark ? 0.06 : 0.035}
        vignette={dark ? 0.55 : 0.08}
      />

      <Timeline x={vx} y={vy} w={vw} h={vh} rows={rows} p={p} />
      {!strip && (
        <div style={{ position: 'absolute', left: vx, width: vw, top: vy + vh + small * (stacked ? 2.6 : 3.0), display: 'flex', justifyContent: 'space-between', gap: small * 0.6 }}>
          <Chip y={0} size={small * (stacked ? 0.9 : 0.74)} label={p.chip1} p={p} dot={p.accent2} />
          <Chip y={0} size={small * (stacked ? 0.9 : 0.74)} label={p.chip2} p={p} dot={p.accent} />
        </div>
      )}

      <div
        style={{
          position: 'absolute',
          left: pad,
          width: colW,
          ...(stacked
            ? { top: H * 0.6, textAlign: 'center' as const }
            : { top: 0, bottom: 0, display: 'flex', flexDirection: 'column' as const, justifyContent: 'center' }),
        }}
      >
        {p.logo && <img src={p.logo} alt="" style={{ height: small * 2.2, marginBottom: small, objectFit: 'contain', alignSelf: stacked ? 'center' : 'flex-start' }} />}
        <div
          style={{
            fontFamily: FONTS.chakra,
            fontWeight: 700,
            fontSize: small * 0.9,
            letterSpacing: '0.3em',
            textTransform: 'uppercase',
            color: p.accent,
            display: 'flex',
            alignItems: 'center',
            gap: small * 0.6,
            justifyContent: stacked ? 'center' : 'flex-start',
          }}
        >
          <span style={{ width: small * 1.6, height: small * 0.22, background: p.accent }} />
          {p.eyebrow}
        </div>
        <div
          style={{
            ...displayFace(p.font),
            fontSize: head,
            lineHeight: 0.98,
            letterSpacing: '-0.035em',
            marginTop: small * 0.7,
            color: headColor,
            textShadow: dark ? `0 ${head * 0.05}px 0 ${hexA(p.accent, 0.9)}` : `${head * 0.04}px ${head * 0.04}px 0 ${hexA(p.accent, 0.9)}`,
          }}
        >
          {p.headline}
        </div>
        {!strip && (
          <div style={{ fontSize: small * 1.12, lineHeight: 1.42, opacity: 0.8, marginTop: small * 0.9, maxWidth: colW * 0.95, marginInline: stacked ? 'auto' : undefined }}>{p.body}</div>
        )}
        {p.cta && (
          <div style={{ display: 'flex', justifyContent: stacked ? 'center' : 'flex-start', marginTop: small * (strip ? 0.9 : 1.4) }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: small * 0.6,
                padding: `${small * 0.7}px ${small * 1.2}px`,
                borderRadius: small * 0.35,
                fontFamily: FONTS.chakra,
                fontWeight: 700,
                fontSize: small,
                letterSpacing: '0.04em',
                color: dark ? p.background : '#ffffff',
                background: p.accent,
                boxShadow: `${small * 0.25}px ${small * 0.25}px 0 ${dark ? p.accent2 : p.textColor}, 0 ${small * 0.6}px ${small * 2.4}px ${hexA(p.accent, 0.4)}`,
              }}
            >
              <span style={{ opacity: 0.6 }}>$</span>
              {p.cta}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
