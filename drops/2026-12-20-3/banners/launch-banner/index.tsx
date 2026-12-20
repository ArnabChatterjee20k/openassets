import type { CSSProperties } from 'react';
import { z } from 'zod';
import { color, font, image, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, BannerSize } from '@/lib/types';
import { Backdrop, displayFace, hexA, rand } from '@/kit';

export const meta: AssetMeta = {
  kind: 'banner',
  name: 'Launch Banner',
  description: 'Torque 1.0 launch banner: a stacked poster headline beside a tilted editor window with live-looking code, a 120 FPS counter chip, a memory chip and hazard tape.',
  tags: ['launch', 'hero', 'social', 'developer', 'editor', 'rave'],
};

export const schema = z.object({
  eyebrow: text().default('Torque 1.0 · ships 14 Jan 2027'),
  headline: textarea('Headline (one line per row; last row is lit)').default('VS Code.\nNative.\n120 fps.'),
  body: textarea().default('Your keybindings and extensions, rebuilt in Rust on the GPU. Opens in 90 ms, idles at 140 MB.'),
  cta: text('Button (empty to hide)').default('Download free'),
  price: text('Price note').default('Pro $8/mo'),
  fps: text('Counter value').default('120'),
  fpsLabel: text('Counter label').default('FPS'),
  chip: text('Second chip').default('140 MB idle'),
  fileName: text('Editor tab').default('main.rs'),
  tape: text('Hazard tape text').default('NATIVE · RUST · GPU · YOUR EXTENSIONS'),
  font: font('Headline font').default('anton'),
  background: color().default('#0B0B0B'),
  surface: color('Editor panel').default('#1A1A1A'),
  textColor: color('Text').default('#F0FFE0'),
  accent: color().default('#C6FF00'),
  accent2: color('Overprint').default('#FF00E5'),
  pop: color().default('#00F0FF'),
  logo: image('Logo (optional)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  ultraviolet: { background: '#12001F', surface: '#24003D', textColor: '#FBEFFF', accent: '#B026FF', accent2: '#FF2E88', pop: '#FFD600' },
  lava: { background: '#1A0A06', surface: '#2E120B', textColor: '#FFEDE0', accent: '#FF4D00', accent2: '#FFB000', pop: '#FF2E63', headline: 'Opens in\n90 ms.\nNo, really.', body: 'Cold start to blinking cursor, no splash screen. Same keybindings, same extensions.' },
  blueprint: { font: 'shoulders', background: '#0F3B8C', surface: '#134AA8', textColor: '#EAF2FF', accent: '#FFDD00', accent2: '#7FB2FF', pop: '#FFFFFF', headline: 'Same editor.\nTenth\nthe RAM.', fps: '140', fpsLabel: 'MB', chip: '120 fps scroll' },
  'pro-offer': { eyebrow: 'Launch week only', headline: 'Pro.\nFirst month\n$0.', cta: 'Claim Pro', price: 'then $8/mo', tape: 'TORQUE PRO · SETTINGS SYNC · REMOTE SSH · AI KEYS' },
};

type P = z.infer<typeof schema> & BannerSize;

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 140;
};

/** A tilted editor window: tab bar, gutter, syntax bars, block cursor. */
function Editor({ x, y, w, p }: { x: number; y: number; w: number; p: P }) {
  const h = w * 0.68;
  const u = w / 100;
  const ink = p.textColor;
  const tones = [hexA(ink, 0.55), p.accent, p.accent2, p.pop, hexA(ink, 0.3), hexA(ink, 0.55)];
  const lines = Array.from({ length: 11 }, (_, i) => {
    const indent = [0, 1, 1, 2, 2, 2, 1, 0, 0, 1, 1][i];
    const n = i === 7 ? 0 : 2 + Math.floor(rand(i * 4.3) * 3);
    return { indent, toks: Array.from({ length: n }, (_, k) => ({ w: 5 + rand(i * 9.1 + k) * 14, c: tones[Math.floor(rand(i * 2.7 + k * 3.3) * tones.length)] })) };
  });
  const lineH = (h - 12 * u) / 12;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, rotate: '-4deg' }}>
      {/* magenta overprint slab */}
      <div style={{ position: 'absolute', inset: 0, translate: `${3.2 * u}px ${3.2 * u}px`, background: p.accent2, borderRadius: 2.4 * u, mixBlendMode: 'screen', opacity: 0.9 }} />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: p.surface,
          borderRadius: 2.4 * u,
          border: `${Math.max(1, 0.25 * u)}px solid ${hexA(ink, 0.16)}`,
          overflow: 'hidden',
          boxShadow: `0 ${4 * u}px ${10 * u}px rgba(0,0,0,0.5)`,
        }}
      >
        {/* title bar */}
        <div style={{ height: 7 * u, display: 'flex', alignItems: 'center', gap: 1.4 * u, padding: `0 ${2.6 * u}px`, background: hexA('#000000', 0.25), borderBottom: `1px solid ${hexA(ink, 0.1)}` }}>
          {[p.accent2, p.accent, hexA(ink, 0.35)].map((c, i) => (
            <span key={i} style={{ width: 1.7 * u, height: 1.7 * u, borderRadius: '50%', background: c }} />
          ))}
          <span
            style={{
              marginLeft: 2 * u,
              padding: `${0.8 * u}px ${2 * u}px`,
              fontFamily: FONTS.mono,
              fontSize: 2.6 * u,
              color: ink,
              background: p.surface,
              borderTop: `${0.4 * u}px solid ${p.accent}`,
              whiteSpace: 'nowrap',
            }}
          >
            {p.fileName}
          </span>
        </div>
        {/* code */}
        <div style={{ position: 'absolute', left: 0, top: 9 * u, right: 0 }}>
          {lines.map((l, i) => (
            <div key={i} style={{ height: lineH, display: 'flex', alignItems: 'center', gap: 1.2 * u, background: i === 5 ? hexA(p.accent, 0.08) : undefined }}>
              <span style={{ width: 7 * u, textAlign: 'right', fontFamily: FONTS.mono, fontSize: 2.2 * u, color: hexA(ink, i === 5 ? 0.9 : 0.3), flexShrink: 0 }}>{i + 1}</span>
              <span style={{ width: 2 * u + l.indent * 3.4 * u, flexShrink: 0 }} />
              {l.toks.map((t, k) => (
                <span key={k} style={{ width: t.w * u, height: lineH * 0.36, borderRadius: 0.5 * u, background: t.c, flexShrink: 0 }} />
              ))}
              {i === 5 && <span style={{ width: 1.5 * u, height: lineH * 0.8, background: p.accent, boxShadow: `0 0 ${2 * u}px ${p.accent}`, flexShrink: 0 }} />}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function LaunchBanner(p: P) {
  const { width: W, height: H } = p;
  const stacked = W / H < 1.3;
  const strip = W / H > 3;
  const dark = isDark(p.background);
  const pad = stacked ? W * 0.075 : strip ? H * 0.14 : Math.max(W * 0.055, H * 0.09);
  const tapeH = strip ? 0 : H * (stacked ? 0.055 : 0.065);
  const rows = p.headline.split('\n').filter(Boolean);
  const longest = Math.max(...rows.map((r) => r.length), 4);

  // Editor size + placement
  const edW = stacked ? Math.min(W * 0.62, H * 0.56) : strip ? Math.min(W * 0.34, H * 1.2) : Math.min(W * 0.42, (H - tapeH) * 0.88);
  const edH = edW * 0.68;
  const edX = stacked ? W - pad - edW : strip ? W - pad * 1.6 - edW : W - pad - edW;
  const edY = stacked ? H * 0.08 : strip ? (H - edH) / 2 : (H - tapeH - edH) / 2 - H * 0.01;

  // Type
  const colW = stacked ? W - pad * 2 : strip ? edX - pad - W * 0.1 : edX - pad - W * 0.04;
  const head = stacked
    ? Math.min(W * 0.11, (colW / longest) * 2.1, H * 0.085)
    : strip
      ? Math.min(H * 0.235, (colW / longest) * 2.1)
      : Math.min(H * 0.16, (colW / longest) * 2.1);
  const small = Math.max(head * 0.21, 13);
  const chipS = edW * 0.035;

  const headStyle: CSSProperties = {
    ...displayFace(p.font),
    fontSize: head,
    lineHeight: 0.9,
    letterSpacing: '-0.005em',
    textTransform: 'uppercase',
    color: p.textColor,
    whiteSpace: 'nowrap',
  };

  return (
    <div style={{ width: W, height: H, position: 'relative', overflow: 'hidden', fontFamily: FONTS.familjen, color: p.textColor }}>
      <Backdrop
        base={p.background}
        grid={{ opacity: dark ? 0.08 : 0.12, size: Math.round(Math.min(W, H) / 22), color: dark ? '240,255,224' : '11,11,11' }}
        lift={dark ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.5)'}
        glows={[
          { x: edX + edW * 0.55, y: edY + edH * 0.5, size: edW * 2, color: hexA(p.accent, 0.22), opacity: 0.9 },
          { x: edX + edW, y: edY + edH, size: edW * 1.4, color: hexA(p.accent2, 0.3), opacity: 0.8 },
          { x: 0, y: 0, size: Math.max(W, H) * 0.7, color: hexA(p.pop, 0.08), opacity: 0.8 },
        ]}
        grain={0.06}
        vignette={0.45}
      />

      <Editor x={edX} y={edY} w={edW} p={p} />

      {/* FPS counter chip, anchored to the editor's top-right corner */}
      <div
        style={{
          position: 'absolute',
          right: W - (edX + edW) - edW * 0.04,
          top: edY - edW * 0.07,
          display: 'flex',
          alignItems: 'flex-end',
          gap: chipS * 0.5,
          padding: `${chipS * 0.5}px ${chipS * 1.1}px ${chipS * 0.6}px`,
          background: p.accent,
          color: p.background,
          rotate: '3deg',
          boxShadow: `${chipS * 0.6}px ${chipS * 0.6}px 0 ${p.background}`,
          border: `${Math.max(1.5, chipS * 0.12)}px solid ${p.background}`,
        }}
      >
        <span style={{ ...displayFace(p.font), fontSize: chipS * 4.2, lineHeight: 0.9 }}>{p.fps}</span>
        <span style={{ fontFamily: FONTS.mono, fontWeight: 700, fontSize: chipS * 1.1, letterSpacing: '0.12em', paddingBottom: chipS * 0.35 }}>
          {p.fpsLabel}
          <br />
          <span style={{ display: 'inline-block', width: chipS * 0.6, height: chipS * 0.6, background: p.accent2, marginTop: chipS * 0.2 }} />
        </span>
      </div>
      {p.chip && (
        <div
          style={{
            position: 'absolute',
            left: edX - edW * 0.05,
            top: edY + edH * 0.84,
            padding: `${chipS * 0.5}px ${chipS * 0.9}px`,
            fontFamily: FONTS.mono,
            fontSize: chipS * 1.15,
            fontWeight: 700,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: p.textColor,
            background: p.background,
            border: `${Math.max(1, chipS * 0.1)}px solid ${p.pop}`,
            whiteSpace: 'nowrap',
            rotate: '-4deg',
            display: 'flex',
            alignItems: 'center',
            gap: chipS * 0.5,
          }}
        >
          <span style={{ width: chipS * 0.55, height: chipS * 0.55, borderRadius: '50%', background: p.pop, boxShadow: `0 0 ${chipS}px ${p.pop}` }} />
          {p.chip}
        </div>
      )}

      {/* Copy */}
      <div
        style={{
          position: 'absolute',
          left: pad,
          width: colW,
          ...(stacked
            ? { bottom: tapeH + H * 0.055 }
            : { top: 0, bottom: tapeH, display: 'flex', flexDirection: 'column' as const, justifyContent: 'center' }),
        }}
      >
        {p.logo && <img src={p.logo} alt="" style={{ height: small * 2, marginBottom: small * 0.8, objectFit: 'contain', alignSelf: 'flex-start' }} />}
        <div style={{ fontFamily: FONTS.mono, fontSize: small * 0.8, letterSpacing: '0.28em', textTransform: 'uppercase', color: p.accent, display: 'flex', alignItems: 'center', gap: small * 0.5, whiteSpace: 'nowrap' }}>
          <span style={{ width: small * 0.5, height: small * 0.9, background: p.accent }} />
          {p.eyebrow}
        </div>
        <div style={{ marginTop: small * 0.6 }}>
          {rows.map((r, i) => {
            const lit = i === rows.length - 1;
            return (
              <div
                key={i}
                style={{
                  ...headStyle,
                  color: lit ? p.accent : p.textColor,
                  textShadow: lit ? `${head * 0.045}px ${head * 0.045}px 0 ${p.accent2}` : undefined,
                }}
              >
                {r}
              </div>
            );
          })}
        </div>
        {!strip && <div style={{ fontSize: small * 1.1, lineHeight: 1.35, opacity: 0.85, marginTop: small * 0.8, maxWidth: Math.min(colW, small * 26) }}>{p.body}</div>}
        {(p.cta || p.price) && (
          <div style={{ display: 'flex', alignItems: 'center', gap: small * 0.9, marginTop: small * (strip ? 0.7 : 1.1) }}>
            {p.cta && (
              <span
                style={{
                  padding: `${small * 0.55}px ${small * 1.1}px`,
                  fontFamily: FONTS.familjen,
                  fontWeight: 700,
                  fontSize: small * 0.95,
                  color: p.background,
                  background: p.accent,
                  boxShadow: `${small * 0.25}px ${small * 0.25}px 0 ${p.accent2}`,
                  whiteSpace: 'nowrap',
                }}
              >
                {p.cta} →
              </span>
            )}
            {p.price && <span style={{ fontFamily: FONTS.mono, fontSize: small * 0.78, letterSpacing: '0.12em', textTransform: 'uppercase', opacity: 0.75, whiteSpace: 'nowrap' }}>{p.price}</span>}
          </div>
        )}
      </div>

      {/* Hazard tape */}
      {tapeH > 0 && (
        <div
          style={{
            position: 'absolute',
            left: -W * 0.02,
            right: -W * 0.02,
            bottom: 0,
            height: tapeH,
            background: `repeating-linear-gradient(-45deg, ${p.accent} 0 ${tapeH * 0.5}px, ${p.background} ${tapeH * 0.5}px ${tapeH}px)`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <span
            style={{
              padding: `0 ${tapeH * 0.5}px`,
              fontFamily: FONTS.mono,
              fontWeight: 700,
              fontSize: tapeH * 0.38,
              letterSpacing: '0.3em',
              lineHeight: `${tapeH * 0.72}px`,
              color: p.accent,
              background: p.background,
              whiteSpace: 'nowrap',
            }}
          >
            {p.tape}
          </span>
        </div>
      )}
    </div>
  );
}
