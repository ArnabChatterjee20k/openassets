import { ChatCircleDotsIcon, CodeIcon, CompassIcon, ArrowsSplitIcon } from '@phosphor-icons/react/ssr';
import { z } from 'zod';
import { color, font, image, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, BannerSize } from '@/lib/types';
import { Backdrop, displayFace, hexA } from '@/kit';

export const meta: AssetMeta = {
  kind: 'banner',
  name: 'Per-App Proxy Launch',
  description:
    'Launch banner for Waymark: a neon route diagram where three Mac apps pass one fork node and split to their own exits (Tokyo SOCKS5, Frankfurt HTTP, Direct), beside a disco-neon headline and CTA.',
  tags: ['launch', 'hero', 'social', 'proxy', 'macos', 'routing'],
};

export const schema = z.object({
  eyebrow: text().default('Waymark 1.0 · for macOS'),
  headline: textarea('Headline (new line = line break)').default('EVERY APP,\nITS OWN ROUTE'),
  body: textarea().default('Slack through the office proxy, Safari out of Tokyo, Xcode straight through. No domain lists. No TUN.'),
  cta: text('Button (empty to hide)').default('Download for macOS — $19'),
  app1: text('App 1').default('Slack'),
  app2: text('App 2').default('Safari'),
  app3: text('App 3').default('Xcode'),
  exit1: text('Exit 1').default('FRA · HTTP'),
  exit2: text('Exit 2').default('TYO · SOCKS5'),
  exit3: text('Exit 3').default('DIRECT'),
  font: font('Headline font').default('monoton'),
  background: color().default('#0E1A14'),
  surface: color().default('#18291F'),
  textColor: color('Text').default('#EAF2DC'),
  lane1: color('Lane 1').default('#B5E550'),
  lane2: color('Lane 2').default('#FF9F43'),
  lane3: color('Lane 3').default('#6FE3B4'),
  logo: image('Logo (optional)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  syne: { font: 'syne', headline: 'Every app,\nits own route.' },
  ultraviolet: { background: '#12001F', surface: '#24003D', textColor: '#FBEFFF', lane1: '#B026FF', lane2: '#FF2E88', lane3: '#FFD600' },
  'deep-sea': { background: '#021B26', surface: '#06303F', textColor: '#E6FFFA', lane1: '#2EF2C4', lane2: '#FF7A59', lane3: '#7FB2FF', headline: 'NO DOMAIN LISTS.\nNO TUN.' },
  frost: { background: '#E9EEF1', surface: '#D3DDE3', textColor: '#17242E', lane1: '#2F6F8F', lane2: '#E4572E', lane3: '#3E9A6B', font: 'syne', headline: 'Every app,\nits own route.' },
  minimal: { body: '', cta: '', eyebrow: 'Per-app proxy for Mac' },
};

type P = z.infer<typeof schema> & BannerSize;

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 140;
};

/**
 * The route diagram: apps on the left, one fork node, three neon lanes out to
 * labelled exits. Lanes are hollow neon tubes (two strokes), echoing Monoton.
 */
function RouteDiagram({ x, y, w, h, p, unit }: { x: number; y: number; w: number; h: number; p: P; unit: number }) {
  const dark = isDark(p.background);
  const lanes = [p.lane1, p.lane2, p.lane3];
  const apps = [
    { G: ChatCircleDotsIcon, label: p.app1 },
    { G: CompassIcon, label: p.app2 },
    { G: CodeIcon, label: p.app3 },
  ];
  const exits = [p.exit1, p.exit2, p.exit3];
  const tile = unit * 2.8;
  const rows = [0.17, 0.5, 0.83].map((k) => y + h * k);
  const ax = x + tile / 2;
  const hub = { x: x + w * 0.36, y: y + h / 2 };
  const ex = x + w * 0.6;
  const tube = Math.max(3, unit * 0.62);
  const lanePath = (i: number) => {
    const sy = rows[i];
    const ey = rows[i];
    const c1 = ax + (hub.x - ax) * 0.55;
    const c2 = hub.x + (ex - hub.x) * 0.45;
    return `M${ax + tile / 2},${sy} C${c1},${sy} ${hub.x - (hub.x - ax) * 0.3},${hub.y} ${hub.x},${hub.y} C${hub.x + (ex - hub.x) * 0.3},${hub.y} ${c2},${ey} ${ex},${ey}`;
  };
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1} height={1}>
        <defs>
          <filter id="wm-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation={unit * 0.7} />
          </filter>
        </defs>
        {lanes.map((c, i) => (
          <g key={i}>
            <path d={lanePath(i)} fill="none" stroke={c} strokeWidth={tube * 2.2} opacity={dark ? 0.5 : 0.25} filter="url(#wm-glow)" />
            <path d={lanePath(i)} fill="none" stroke={c} strokeWidth={tube} strokeLinecap="round" />
            <path d={lanePath(i)} fill="none" stroke={p.background} strokeWidth={tube * 0.38} strokeLinecap="round" />
            <circle cx={ex} cy={rows[i]} r={tube * 1.5} fill={p.background} stroke={c} strokeWidth={tube * 0.6} />
            <circle cx={ex} cy={rows[i]} r={tube * 0.55} fill={c} />
          </g>
        ))}
        {/* the fork node */}
        <circle cx={hub.x} cy={hub.y} r={unit * 3.6} fill={hexA(p.lane1, dark ? 0.16 : 0.1)} filter="url(#wm-glow)" />
        <circle cx={hub.x} cy={hub.y} r={unit * 2.3} fill={p.surface} stroke={p.lane1} strokeWidth={tube * 0.6} />
        <circle cx={hub.x} cy={hub.y} r={unit * 2.95} fill="none" stroke={hexA(p.lane1, 0.45)} strokeWidth={Math.max(1, tube * 0.2)} strokeDasharray={`${unit * 0.4} ${unit * 0.5}`} />
      </svg>
      <div style={{ position: 'absolute', left: hub.x - unit * 1.3, top: hub.y - unit * 1.3, width: unit * 2.6, height: unit * 2.6, display: 'grid', placeItems: 'center' }}>
        <ArrowsSplitIcon size={unit * 2.4} weight="bold" color={p.lane1} style={{ rotate: '-90deg' }} />
      </div>
      {apps.map(({ G, label }, i) => (
        <div key={i} style={{ position: 'absolute', left: x, top: rows[i] - tile / 2, width: tile, height: tile }}>
          <div
            style={{
              width: tile,
              height: tile,
              borderRadius: tile * 0.26,
              background: `linear-gradient(160deg, ${p.surface}, ${dark ? p.background : '#ffffff'})`,
              border: `${Math.max(1, unit * 0.12)}px solid ${hexA(lanes[i], 0.6)}`,
              boxShadow: `0 ${unit * 0.5}px ${unit * 2}px rgba(0,0,0,${dark ? 0.45 : 0.12}), inset 0 1px 0 rgba(255,255,255,${dark ? 0.08 : 0.7})`,
              display: 'grid',
              placeItems: 'center',
            }}
          >
            <G size={tile * 0.52} weight="fill" color={lanes[i]} />
          </div>
          {label && (
            <div style={{ position: 'absolute', top: tile + unit * 0.35, left: -tile, right: -tile, textAlign: 'center', fontFamily: FONTS.spacemono, fontSize: unit * 0.95, letterSpacing: '0.12em', textTransform: 'uppercase', color: hexA(p.textColor, 0.7), whiteSpace: 'nowrap' }}>
              {label}
            </div>
          )}
        </div>
      ))}
      {exits.map((label, i) =>
        label ? (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: ex + tube * 2.6,
              right: Math.max(0, p.width - (x + w)),
              top: rows[i] - unit * 1.35,
              height: unit * 2.7,
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <span
              style={{
                padding: `0 ${unit * 0.9}px`,
                height: unit * 2.7,
                display: 'inline-flex',
                alignItems: 'center',
                borderRadius: unit * 0.6,
                border: `1px solid ${hexA(lanes[i], 0.55)}`,
                background: dark ? hexA(p.surface, 0.85) : hexA('#ffffff', 0.75),
                color: p.textColor,
                fontFamily: FONTS.spacemono,
                fontSize: unit * 0.98,
                fontWeight: 700,
                letterSpacing: '0.04em',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                maxWidth: '100%',
              }}
            >
              {label}
            </span>
          </div>
        ) : null,
      )}
    </>
  );
}

export default function PerAppProxyLaunch(p: P) {
  const { width: W, height: H } = p;
  const stacked = W / H < 1.3;
  const strip = W / H > 3;
  const dark = isDark(p.background);
  const mono = p.font === 'monoton';

  const pad = stacked ? W * 0.08 : Math.max(W * 0.05, H * 0.1);
  const colW = stacked ? W - pad * 2 : W * (strip ? 0.42 : 0.44);
  const lines = p.headline.split('\n');
  const longest = Math.max(...lines.map((l) => l.length), 6);
  // Measured advance per glyph (em) so the headline fills its column without overflowing.
  const perChar = mono ? 0.72 : 0.74;
  const headMax = stacked ? W * 0.11 : H * (strip ? 0.21 : 0.15);
  const head = Math.min(headMax, colW / (longest * perChar));
  const small = Math.max(Math.min(W, H * 1.6) * 0.017, 12);

  // Diagram box
  const dBox = stacked
    ? { x: pad, y: H * 0.08, w: W - pad * 2, h: H * 0.42 }
    : strip
      ? { x: W * 0.5, y: H * 0.14, w: W * 0.5 - pad * 0.7, h: H * 0.72 }
      : { x: W * 0.52, y: H * 0.17, w: W * 0.48 - pad * 0.6, h: H * 0.66 };
  const unit = Math.min(dBox.h / 15, dBox.w / 28);

  return (
    <div style={{ width: W, height: H, position: 'relative', overflow: 'hidden', color: p.textColor, fontFamily: FONTS.syne }}>
      <Backdrop
        base={p.background}
        grid={{ opacity: dark ? 0.07 : 0.12, size: Math.round(Math.min(W, H) / 20), color: dark ? '234,242,220' : '23,36,46' }}
        lift={dark ? 'rgba(234,242,220,0.05)' : 'rgba(255,255,255,0.6)'}
        glows={[
          { x: dBox.x + dBox.w * 0.4, y: dBox.y + dBox.h / 2, size: Math.max(dBox.w, dBox.h) * 1.4, color: hexA(p.lane1, dark ? 0.32 : 0.2), opacity: 0.9 },
          { x: stacked ? W * 0.2 : W * 0.1, y: H * 1.05, size: Math.max(W, H) * 0.9, color: hexA(p.lane3, dark ? 0.16 : 0.12), opacity: 0.8 },
          { x: W * 0.95, y: 0, size: Math.max(W, H) * 0.5, color: hexA(p.lane2, dark ? 0.14 : 0.1), opacity: 0.7 },
        ]}
        grain={dark ? 0.06 : 0.035}
        vignette={dark ? 0.5 : 0.08}
      />

      <RouteDiagram x={dBox.x} y={dBox.y} w={dBox.w} h={dBox.h} p={p} unit={unit} />

      <div
        style={{
          position: 'absolute',
          left: pad,
          width: colW,
          ...(stacked ? { top: H * 0.58, textAlign: 'center' as const } : { top: 0, bottom: 0, display: 'flex', flexDirection: 'column' as const, justifyContent: 'center' }),
        }}
      >
        {p.logo && <img src={p.logo} alt="" style={{ height: small * 2.2, marginBottom: small, objectFit: 'contain', alignSelf: stacked ? 'center' : 'flex-start' }} />}
        <div
          style={{
            fontFamily: FONTS.spacemono,
            fontSize: small * 0.9,
            letterSpacing: '0.28em',
            textTransform: 'uppercase',
            color: p.lane1,
            display: 'flex',
            alignItems: 'center',
            gap: small * 0.6,
            justifyContent: stacked ? 'center' : 'flex-start',
          }}
        >
          <span style={{ width: small * 0.55, height: small * 0.55, borderRadius: '50%', background: p.lane2, boxShadow: `0 0 ${small}px ${p.lane2}` }} />
          {p.eyebrow}
        </div>
        <div
          style={{
            ...displayFace(p.font),
            fontSize: head,
            lineHeight: mono ? 1.12 : 0.95,
            letterSpacing: mono ? '0.02em' : '-0.03em',
            marginTop: small * (mono ? 0.9 : 0.6),
            whiteSpace: 'pre',
            color: p.textColor,
            textShadow: mono && dark ? `0 0 ${head * 0.18}px ${hexA(p.lane1, 0.75)}, 0 0 ${head * 0.5}px ${hexA(p.lane1, 0.35)}` : undefined,
          }}
        >
          {lines.map((l, i) => (
            <div key={i} style={{ color: i === lines.length - 1 && mono ? p.lane1 : undefined }}>
              {l}
            </div>
          ))}
        </div>
        {!strip && p.body && (
          <div style={{ fontSize: small * 1.15, lineHeight: 1.45, opacity: 0.8, marginTop: small * 0.9, maxWidth: colW * 0.92, marginInline: stacked ? 'auto' : undefined }}>{p.body}</div>
        )}
        {p.cta && (
          <div style={{ display: 'flex', justifyContent: stacked ? 'center' : 'flex-start', marginTop: small * (strip ? 0.8 : 1.4) }}>
            <span
              style={{
                padding: `${small * 0.7}px ${small * 1.3}px`,
                borderRadius: 999,
                fontFamily: FONTS.syne,
                fontWeight: 800,
                fontSize: small * 0.98,
                color: dark ? p.background : '#ffffff',
                background: dark ? p.lane1 : p.textColor,
                boxShadow: `0 ${small * 0.5}px ${small * 2}px ${hexA(p.lane1, 0.35)}`,
                whiteSpace: 'nowrap',
              }}
            >
              {p.cta}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
