import type { ReactNode } from 'react';
import { KeyIcon, PasswordIcon, RobotIcon, TerminalWindowIcon } from '@phosphor-icons/react/ssr';
import { z } from 'zod';
import { color, font, image, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, BannerSize } from '@/lib/types';
import { Backdrop, displayFace, hexA } from '@/kit';

export const meta: AssetMeta = {
  kind: 'banner',
  name: 'One File Launch',
  description: 'Launch banner for Deadbolt: a bold HUD headline beside a bracketed vault.bolt panel listing a password, an API key, an SSH key and a live agent grant under an acid scan line.',
  tags: ['hero', 'launch', 'social', 'security', 'password manager'],
};

export const schema = z.object({
  eyebrow: text().default('v1.0 · local-first'),
  headline: text('Headline line 1').default('One file.'),
  headline2: text('Headline line 2 (accent)').default('Every key.'),
  body: textarea().default('Passwords, API keys and AI-agent access in one encrypted file you own. No account, no cloud lock-in.'),
  cta: text('Button (empty to hide)').default('Download Deadbolt, free'),
  fileName: text('File name').default('vault.bolt'),
  entry1: text('Password entry').default('github.com'),
  entry2: text('API key entry').default('OPENAI_API_KEY'),
  entry3: text('SSH key entry').default('prod-eu-1'),
  agent: text('Agent grant').default('research-bot'),
  grantTime: text('Grant time left').default('14:59'),
  font: font('Headline font').default('chakra'),
  background: color().default('#0B0B0B'),
  surface: color('Panel').default('#1A1A1A'),
  textColor: color('Text').default('#F0FFE0'),
  accent: color().default('#C6FF00'),
  accent2: color('Agent colour').default('#FF00E5'),
  pop: color('Cursor / LED').default('#00F0FF'),
  logo: image('Logo (optional)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  ultraviolet: { background: '#12001F', surface: '#24003D', textColor: '#FBEFFF', accent: '#B026FF', accent2: '#FF2E88', pop: '#FFD600' },
  blueprint: { background: '#0F3B8C', surface: '#134AA8', textColor: '#EAF2FF', accent: '#FFFFFF', accent2: '#FFDD00', pop: '#7FB2FF', font: 'unbounded' },
  brutal: { background: '#FFFDF2', surface: '#FFE45C', textColor: '#000000', accent: '#FF5C8A', accent2: '#5C8AFF', pop: '#00D1A0', font: 'dela' },
  agents: { eyebrow: 'New · Agent Passes', headline: 'Agents get a key.', headline2: 'Not the vault.', body: 'Scoped, time-boxed grants for Claude, Cursor and your own bots. Revoke in one tap.', cta: 'Try Agent Passes' },
  minimal: { eyebrow: '', body: '', cta: '' },
};

type P = z.infer<typeof schema> & BannerSize;

const lum = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114;
};

/** HUD corner brackets around a box. */
function Brackets({ x, y, w, h, s, c, t }: { x: number; y: number; w: number; h: number; s: number; c: string; t: number }) {
  const d = (path: string, k: number) => <path key={k} d={path} fill="none" stroke={c} strokeWidth={t} strokeLinecap="square" />;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1} height={1}>
      {d(`M${x},${y + s} V${y} H${x + s}`, 0)}
      {d(`M${x + w - s},${y} H${x + w} V${y + s}`, 1)}
      {d(`M${x + w},${y + h - s} V${y + h} H${x + w - s}`, 2)}
      {d(`M${x + s},${y + h} H${x} V${y + h - s}`, 3)}
    </svg>
  );
}

function Row({ icon, label, value, size, p, agent, bar }: { icon: ReactNode; label: string; value: string; size: number; p: P; agent?: boolean; bar?: number }) {
  const c = agent ? p.accent2 : p.textColor;
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: size * 0.7,
        padding: `${size * 0.62}px ${size * 0.9}px`,
        borderTop: `1px solid ${hexA(p.textColor, 0.1)}`,
        background: agent ? hexA(p.accent2, 0.1) : 'transparent',
        position: 'relative',
      }}
    >
      <span style={{ width: size * 1.7, height: size * 1.7, borderRadius: size * 0.4, display: 'grid', placeItems: 'center', background: hexA(c, agent ? 0.2 : 0.08), color: c, flex: 'none' }}>{icon}</span>
      <span style={{ fontFamily: FONTS.sora, fontWeight: 600, fontSize: size, color: p.textColor, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', flex: 1, minWidth: 0 }}>{label}</span>
      <span style={{ fontFamily: FONTS.majormono, fontSize: size * 0.82, color: agent ? p.accent2 : hexA(p.textColor, 0.6), whiteSpace: 'nowrap', flex: 'none' }}>{value}</span>
      {bar !== undefined && (
        <span style={{ position: 'absolute', left: 0, bottom: 0, height: Math.max(2, size * 0.14), width: `${bar * 100}%`, background: p.accent2, boxShadow: `0 0 ${size}px ${p.accent2}` }} />
      )}
    </div>
  );
}

function VaultPanel({ x, y, w, rows, p }: { x: number; y: number; w: number; rows: number; p: P }) {
  const size = w * 0.042;
  const ic = size * 1.05;
  const list = [
    { icon: <PasswordIcon size={ic} weight="bold" />, label: p.entry1, value: '••••••••••' },
    { icon: <KeyIcon size={ic} weight="bold" />, label: p.entry2, value: 'sk-••••3f9a' },
    { icon: <RobotIcon size={ic} weight="bold" />, label: `agent: ${p.agent}`, value: `${p.grantTime} left`, agent: true, bar: 0.62 },
    { icon: <TerminalWindowIcon size={ic} weight="bold" />, label: `ssh: ${p.entry3}`, value: 'ed25519' },
  ];
  const shown = rows >= 4 ? list : list.filter((r) => r.agent || r === list[1]).slice(0, rows);
  const dark = lum(p.background) < 140;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: w,
        borderRadius: size * 0.6,
        background: dark ? hexA(p.surface, 0.92) : p.surface,
        border: `1px solid ${hexA(p.textColor, dark ? 0.14 : 0.9)}`,
        boxShadow: dark ? `0 ${size * 2}px ${size * 6}px rgba(0,0,0,0.55), 0 0 ${size * 5}px ${hexA(p.accent, 0.12)}` : `${size * 0.5}px ${size * 0.5}px 0 ${p.textColor}`,
        overflow: 'hidden',
      }}
    >
      {/* title bar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: size * 0.6, padding: `${size * 0.7}px ${size * 0.9}px` }}>
        <span style={{ width: size * 0.55, height: size * 0.55, borderRadius: '50%', background: p.pop, boxShadow: `0 0 ${size}px ${p.pop}` }} />
        <span style={{ fontFamily: FONTS.chakra, fontWeight: 700, fontSize: size * 1.1, color: p.textColor, letterSpacing: '0.02em' }}>{p.fileName}</span>
        <span style={{ marginLeft: 'auto', fontFamily: FONTS.majormono, fontSize: size * 0.72, color: hexA(p.textColor, 0.55), whiteSpace: 'nowrap' }}>aes-256 · 2.4 mb</span>
      </div>
      {shown.map((r, i) => (
        <Row key={i} {...r} size={size} p={p} />
      ))}
      {/* the key line: acid scan sweeping the entries */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: '58%',
          height: Math.max(2, size * 0.12),
          background: `linear-gradient(90deg, transparent, ${p.accent} 20%, ${p.accent} 80%, transparent)`,
          boxShadow: `0 0 ${size * 0.8}px ${p.accent}, 0 0 ${size * 2.4}px ${hexA(p.accent, 0.6)}`,
        }}
      />
      <div style={{ position: 'absolute', left: 0, right: 0, top: '58%', height: size * 3, background: `linear-gradient(180deg, ${hexA(p.accent, 0.16)}, transparent)` }} />
    </div>
  );
}

export default function OneFileLaunch(p: P) {
  const { width: W, height: H } = p;
  const stacked = W / H < 1.3;
  const strip = W / H > 3;
  const dark = lum(p.background) < 140;

  const pad = stacked ? W * 0.08 : Math.max(W * 0.05, H * 0.1);
  const colW = stacked ? W - pad * 2 : W * (strip ? 0.48 : 0.45);
  const longest = Math.max(p.headline.length, p.headline2.length, 6);
  const wide = ['dela', 'unbounded', 'monoton'].includes(p.font) ? 1.35 : 1;
  const head = Math.min(stacked ? W * 0.095 : H * (strip ? 0.2 : 0.135), (colW / longest) * (1.75 / wide));
  const small = Math.max(head * 0.24, Math.min(W, H) * (strip ? 0.045 : 0.03), 13);

  // Hero panel geometry.
  const panelW = stacked ? Math.min(W * 0.66, H * 0.5) : strip ? Math.min(W * 0.36, H * 2.1) : Math.min(W * 0.42, H * 0.95);
  const rows = strip ? 2 : 4;
  const panelH = panelW * 0.042 * (2.9 + rows * 3.0);
  const panelX = stacked ? (W - panelW) / 2 : W - pad - panelW;
  const panelY = stacked ? H * 0.07 : (H - panelH) / 2;
  const br = panelW * 0.05;

  return (
    <div style={{ width: W, height: H, position: 'relative', overflow: 'hidden', color: p.textColor, fontFamily: FONTS.sora }}>
      <Backdrop
        base={p.background}
        grid={{ opacity: dark ? 0.08 : 0.14, size: Math.round(Math.min(W, H) / 22), color: dark ? '240,255,224' : '0,0,0' }}
        lift={dark ? 'rgba(240,255,224,0.04)' : 'rgba(255,255,255,0.5)'}
        glows={[
          { x: panelX + panelW / 2, y: panelY + panelH / 2, size: panelW * 2, color: hexA(p.accent2, dark ? 0.32 : 0.18), opacity: 0.9 },
          { x: stacked ? W * 0.2 : W * 0.12, y: H * 1.05, size: Math.max(W, H) * 0.9, color: hexA(p.accent, dark ? 0.16 : 0.2), opacity: 0.8 },
        ]}
        grain={dark ? 0.07 : 0.04}
        vignette={dark ? 0.55 : 0.06}
      />

      {/* rave-flyer echo: giant outlined wordmark cropped off the edge */}
      <div
        style={{
          position: 'absolute',
          right: -W * 0.02,
          bottom: -H * 0.12,
          ...displayFace('chakra'),
          fontSize: Math.min(W, H) * (strip ? 0.9 : 0.42),
          lineHeight: 0.8,
          letterSpacing: '-0.04em',
          textTransform: 'uppercase',
          color: 'transparent',
          WebkitTextStroke: `${Math.max(1, Math.min(W, H) * 0.002)}px ${hexA(p.textColor, dark ? 0.12 : 0.2)}`,
          whiteSpace: 'nowrap',
          pointerEvents: 'none',
        }}
      >
        Deadbolt
      </div>

      {/* horizontal key line crossing the whole banner through the panel */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: panelY + panelH * 0.58, height: 1, background: `linear-gradient(90deg, transparent, ${hexA(p.accent, 0.5)} 40%, ${hexA(p.accent, 0.5)} 100%)` }} />

      <Brackets x={panelX - br * 0.6} y={panelY - br * 0.6} w={panelW + br * 1.2} h={panelH + br * 1.2} s={br} c={p.accent} t={Math.max(2, panelW * 0.006)} />
      <VaultPanel x={panelX} y={panelY} w={panelW} rows={rows} p={p} />
      {!strip && (
        <div style={{ position: 'absolute', left: panelX - br * 0.6, top: panelY + panelH + br * 0.9, fontFamily: FONTS.majormono, fontSize: panelW * 0.03, color: hexA(p.textColor, 0.55), letterSpacing: '0.2em', whiteSpace: 'nowrap' }}>
          sha256 9f3a·c71e·04bd · <span style={{ color: p.accent }}>sealed</span>
        </div>
      )}

      <div
        style={{
          position: 'absolute',
          left: pad,
          width: colW,
          ...(stacked ? { top: panelY + panelH + panelW * 0.05 + H * 0.06, textAlign: 'center' as const } : { top: 0, bottom: 0, display: 'flex', flexDirection: 'column' as const, justifyContent: 'center' }),
        }}
      >
        {p.logo && <img src={p.logo} alt="" style={{ height: small * 2.2, marginBottom: small, objectFit: 'contain', alignSelf: stacked ? 'center' : 'flex-start' }} />}
        {p.eyebrow && (
          <div style={{ display: 'flex', justifyContent: stacked ? 'center' : 'flex-start' }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: small * 0.5,
                padding: `${small * 0.3}px ${small * 0.7}px`,
                border: `1px solid ${dark ? hexA(p.accent, 0.5) : p.textColor}`,
                color: dark ? p.accent : p.textColor,
                fontFamily: FONTS.majormono,
                fontSize: small * 0.8,
                letterSpacing: '0.18em',
                textTransform: 'lowercase',
                clipPath: `polygon(${small * 0.5}px 0, 100% 0, 100% calc(100% - ${small * 0.5}px), calc(100% - ${small * 0.5}px) 100%, 0 100%, 0 ${small * 0.5}px)`,
              }}
            >
              <span style={{ width: small * 0.4, height: small * 0.4, background: p.pop, boxShadow: `0 0 ${small}px ${p.pop}` }} />
              {p.eyebrow}
            </span>
          </div>
        )}
        <div style={{ ...displayFace(p.font), fontSize: head, lineHeight: 0.92, letterSpacing: '-0.025em', textTransform: 'uppercase', marginTop: small * 0.8 }}>
          <div>{p.headline}</div>
          <div style={{ color: dark ? p.accent : p.textColor, textShadow: dark ? `0 0 ${head * 0.35}px ${hexA(p.accent, 0.35)}` : `${head * 0.05}px ${head * 0.05}px 0 ${p.accent}` }}>{p.headline2}</div>
        </div>
        {!strip && p.body && <div style={{ fontSize: small * 1.0, lineHeight: 1.5, opacity: 0.78, marginTop: small * 0.9, maxWidth: colW * 0.88, marginInline: stacked ? 'auto' : undefined }}>{p.body}</div>}
        {p.cta && (
          <div style={{ display: 'flex', justifyContent: stacked ? 'center' : 'flex-start', marginTop: small * (strip ? 0.8 : 1.3) }}>
            <span
              style={{
                padding: `${small * 0.6}px ${small * 1.2}px`,
                fontFamily: FONTS.chakra,
                fontWeight: 700,
                fontSize: small * 0.95,
                letterSpacing: '0.04em',
                textTransform: 'uppercase',
                color: dark ? p.background : '#FFFDF2',
                background: dark ? p.accent : p.textColor,
                clipPath: `polygon(${small * 0.6}px 0, 100% 0, 100% calc(100% - ${small * 0.6}px), calc(100% - ${small * 0.6}px) 100%, 0 100%, 0 ${small * 0.6}px)`,
                boxShadow: `0 0 ${small * 2}px ${hexA(p.accent, 0.4)}`,
                whiteSpace: 'nowrap',
              }}
            >
              {p.cta} ↓
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
