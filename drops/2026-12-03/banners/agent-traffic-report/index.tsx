import { z } from 'zod';
import { color, font, image, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, BannerSize } from '@/lib/types';
import { Backdrop, displayFace, hexA } from '@/kit';

export const meta: AssetMeta = {
  kind: 'banner',
  name: 'Agent Traffic Report',
  description:
    'Launch post for Hashmark: a slogan-bar headline (“Serve them markdown”) beside a velvet guest-book panel ranking the AI agents that visited, with a gold 84 KB → 6 KB chip.',
  tags: ['launch', 'social', 'analytics', 'agents', 'markdown', 'hero'],
};

export const schema = z.object({
  eyebrow: text().default('Hashmark · Agent analytics'),
  lead: text('Lead line').default('Bots already read your site.'),
  bar: text('Slogan bar').default('Serve them markdown'),
  body: textarea().default('See which AI agents visit, what they read, and hand each one a clean .md page instead of 84 KB of HTML.'),
  cta: text('Button (empty to hide)').default('Start free at hashmark.dev'),
  panelTitle: text('Panel title').default('Guest book · last 24 h'),
  agents: textarea('Agents (name | visits, one per line)').default('GPTBot | 4812\nClaudeBot | 3190\nPerplexityBot | 2044\nGoogle-Extended | 1377\nApplebot | 612'),
  saving: text('Savings chip').default('84 KB → 6 KB'),
  display: font('Slogan font').default('climate'),
  background: color().default('#0D0D0F'),
  surface: color('Panel').default('#1C1C20'),
  accent: color().default('#C9A45C'),
  muted: color('Secondary').default('#6E6A62'),
  pop: color('Highlight').default('#E8D9B5'),
  textColor: color('Text').default('#F3EDE2'),
  logo: image('Logo (optional)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  swiss: { background: '#F5F5F0', surface: '#E6E6E1', textColor: '#0A0A0A', accent: '#E3000F', muted: '#8C8C88', pop: '#E3000F' },
  bauhaus: { display: 'archivo', background: '#F2EBDD', surface: '#E4D9C4', textColor: '#111111', accent: '#1D4E9E', muted: '#D9381E', pop: '#F2B90F', bar: 'Plate it as .md' },
  acid: { background: '#0B0B0B', surface: '#1A1A1A', textColor: '#F0FFE0', accent: '#C6FF00', muted: '#FF00E5', pop: '#00F0FF', lead: 'The crawlers are here.' },
  dusk: { background: '#2B1B2E', surface: '#45293F', textColor: '#FFE9D6', accent: '#FF8E5E', muted: '#E5487A', pop: '#FFD27F', cta: '', eyebrow: 'Weekly agent report' },
};

type P = z.infer<typeof schema> & BannerSize;

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 140;
};

/** Break the slogan into two stacked bars at the word boundary that best balances them. */
function splitBar(s: string): string[] {
  const words = s.split(/\s+/).filter(Boolean);
  if (words.length < 2) return [s];
  let best = 1;
  let bestDiff = Infinity;
  for (let i = 1; i < words.length; i++) {
    const d = Math.abs(words.slice(0, i).join(' ').length - words.slice(i).join(' ').length);
    if (d < bestDiff) [best, bestDiff] = [i, d];
  }
  return [words.slice(0, best).join(' '), words.slice(best).join(' ')];
}

function parseAgents(s: string) {
  return s
    .split('\n')
    .map((l) => l.split('|').map((x) => x.trim()))
    .filter(([n]) => n)
    .map(([name, v]) => ({ name, visits: Number((v ?? '').replace(/[^0-9.]/g, '')) || 0 }))
    .slice(0, 6);
}

/** Velvet guest-book panel: agent rows with gold bars, right-anchored. */
function GuestBook({ x, y, w, rows, p, unit }: { x: number; y: number; w: number; rows: number; p: P; unit: number }) {
  const dark = isDark(p.background);
  const list = parseAgents(p.agents).slice(0, rows);
  const max = Math.max(1, ...list.map((a) => a.visits));
  const pad = unit * 1.3;
  const rowH = unit * 2.35;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: w,
        padding: pad,
        borderRadius: unit * 0.9,
        background: `linear-gradient(160deg, ${hexA(p.surface, 0.98)}, ${hexA(p.surface, 0.86)})`,
        border: `1px solid ${hexA(p.accent, 0.35)}`,
        boxShadow: `0 ${unit * 2}px ${unit * 5}px rgba(0,0,0,${dark ? 0.55 : 0.12}), inset 0 1px 0 ${hexA('#FFFFFF', dark ? 0.08 : 0.6)}`,
        fontFamily: FONTS.spacemono,
        color: p.textColor,
        rotate: '-2deg',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: unit * 0.78, letterSpacing: '0.22em', textTransform: 'uppercase', color: p.accent, marginBottom: unit * 1.1 }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: unit * 0.5 }}>
          <span style={{ width: unit * 0.55, height: unit * 0.55, borderRadius: '50%', background: p.pop, boxShadow: `0 0 ${unit}px ${p.pop}` }} />
          {p.panelTitle}
        </span>
      </div>
      {list.map((a, i) => (
        <div key={i} style={{ height: rowH, display: 'flex', flexDirection: 'column', justifyContent: 'center', borderTop: `1px solid ${hexA(p.textColor, 0.1)}` }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: unit * 0.92, marginBottom: unit * 0.4 }}>
            <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              <span style={{ color: hexA(p.textColor, 0.45) }}>{String(i + 1).padStart(2, '0')} </span>
              {a.name}
            </span>
            <span style={{ color: i === 0 ? p.accent : hexA(p.textColor, 0.75) }}>{a.visits.toLocaleString('en-US')}</span>
          </div>
          <div style={{ height: unit * 0.42, borderRadius: unit, background: hexA(p.textColor, 0.07) }}>
            <div
              style={{
                width: `${(a.visits / max) * 100}%`,
                height: '100%',
                borderRadius: unit,
                background: i === 0 ? `linear-gradient(90deg, ${p.accent}, ${p.pop})` : `linear-gradient(90deg, ${hexA(p.accent, 0.75)}, ${hexA(p.accent, 0.45)})`,
                boxShadow: i === 0 ? `0 0 ${unit}px ${hexA(p.accent, 0.5)}` : undefined,
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

/** The gold "#" seal + savings chip that overlaps the panel's corner. */
function SavingsChip({ right, top, unit, p }: { right: number; top: number; unit: number; p: P }) {
  if (!p.saving) return null;
  const onAccent = isDark(p.accent) ? '#FFFFFF' : p.background;
  return (
    <div style={{ position: 'absolute', right, top, display: 'flex', alignItems: 'center', gap: unit * 0.7, rotate: '4deg' }}>
      <div
        style={{
          width: unit * 3.6,
          height: unit * 3.6,
          borderRadius: '50%',
          display: 'grid',
          placeItems: 'center',
          background: `radial-gradient(circle at 35% 30%, ${p.pop}, ${p.accent} 60%, ${hexA(p.accent, 0.8)})`,
          boxShadow: `0 ${unit * 0.6}px ${unit * 2}px rgba(0,0,0,0.4), 0 0 ${unit * 2}px ${hexA(p.accent, 0.45)}`,
          color: onAccent,
          ...displayFace('climate'),
          fontSize: unit * 2,
          lineHeight: 1,
        }}
      >
        #
      </div>
      <div
        style={{
          padding: `${unit * 0.55}px ${unit * 0.9}px`,
          borderRadius: unit * 0.5,
          background: p.textColor,
          color: p.background,
          fontFamily: FONTS.spacemono,
          fontWeight: 700,
          fontSize: unit * 0.95,
          whiteSpace: 'nowrap',
          boxShadow: `${unit * 0.25}px ${unit * 0.25}px 0 ${p.accent}`,
        }}
      >
        {p.saving}
      </div>
    </div>
  );
}

export default function AgentTrafficReport(p: P) {
  const { width: W, height: H } = p;
  const stacked = W / H < 1.3;
  const strip = W / H > 3;
  const dark = isDark(p.background);

  const pad = stacked ? W * 0.075 : strip ? H * 0.14 : Math.max(W * 0.055, H * 0.09);
  const colW = stacked ? W - pad * 2 : W * (strip ? 0.56 : 0.47);
  const barLines = splitBar(p.bar.toUpperCase());
  const longest = Math.max(6, ...barLines.map((l) => l.length));
  // Climate Crisis is very wide (~0.82 em per capital): fit the longest bar line to the column.
  const barSize = Math.min((colW * (stacked ? 0.78 : 0.9)) / (longest * 0.82), stacked ? Math.min(W, H * 0.8) * 0.1 : H * (strip ? 0.2 : 0.15));
  const leadSize = Math.max(Math.min(barSize * 0.5, stacked ? W * 0.05 : H * (strip ? 0.09 : 0.065)), 14);
  const small = Math.max(Math.min(leadSize * 0.55, stacked ? W * 0.028 : H * 0.036), 13);

  // Panel geometry
  const unit = stacked ? Math.min(W, H * 0.8) * 0.0185 : strip ? H * 0.045 : Math.min(H * 0.03, W * 0.017);
  const rows = strip ? 3 : 5;
  const panelW = stacked ? W * 0.66 : strip ? W * 0.3 : W * 0.34;
  const panelX = stacked ? (W - panelW) / 2 : W - pad - panelW;
  const panelH = unit * (1.3 * 2 + 1.9 + rows * 2.35);
  const panelY = stacked ? H * 0.07 : (H - panelH) / 2;
  const glowX = panelX + panelW / 2;
  const glowY = panelY + panelH / 2;
  const onAccent = isDark(p.accent) ? '#FFFFFF' : p.background;

  return (
    <div style={{ width: W, height: H, position: 'relative', overflow: 'hidden', color: p.textColor, fontFamily: FONTS.familjen }}>
      <Backdrop
        base={p.background}
        grid={{ opacity: dark ? 0.06 : 0.1, size: Math.round(Math.min(W, H) / 22), color: dark ? '243,237,226' : '10,10,10' }}
        lift={dark ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.5)'}
        glows={[
          { x: glowX, y: glowY, size: Math.max(panelW, panelH) * 2.2, color: hexA(p.accent, dark ? 0.3 : 0.2), opacity: 0.9 },
          { x: stacked ? W * 0.1 : W * 0.12, y: H * 1.05, size: Math.max(W, H) * 0.9, color: hexA(p.muted, dark ? 0.3 : 0.2), opacity: 0.7 },
        ]}
        grain={dark ? 0.06 : 0.035}
        vignette={dark ? 0.5 : 0.06}
      />

      {/* Ticker lines in the background: what the agents actually requested */}
      {!strip && (
        <div
          style={{
            position: 'absolute',
            left: stacked ? pad : panelX - unit * 2,
            right: stacked ? pad : pad * 0.4,
            top: stacked ? panelY + panelH + unit * 1.2 : panelY + panelH + unit * 2.2,
            fontFamily: FONTS.spacemono,
            fontSize: Math.max(unit * 0.62, 10),
            letterSpacing: '0.06em',
            color: hexA(p.textColor, 0.28),
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            lineHeight: 1.7,
            textAlign: stacked ? 'center' : 'right',
          }}
        >
          <div>GET /pricing · 200 · text/markdown · 6.1 KB</div>
          {!stacked && <div>GET /docs/api · 200 · text/markdown · 9.4 KB</div>}
        </div>
      )}

      <GuestBook x={panelX} y={panelY} w={panelW} rows={rows} p={p} unit={unit} />
      {!strip && <SavingsChip right={stacked ? W - panelX - panelW - unit * 1.2 : pad * 0.5} top={panelY - unit * 2.2} unit={unit} p={p} />}

      <div
        style={{
          position: 'absolute',
          left: pad,
          width: colW,
          ...(stacked
            ? { top: panelY + panelH + H * 0.075, textAlign: 'center' as const }
            : { top: 0, bottom: 0, display: 'flex', flexDirection: 'column' as const, justifyContent: 'center' }),
        }}
      >
        {p.logo && <img src={p.logo} alt="" style={{ height: small * 2.2, marginBottom: small, objectFit: 'contain', alignSelf: stacked ? 'center' : 'flex-start' }} />}
        <div
          style={{
            fontFamily: FONTS.spacemono,
            fontSize: small * 0.82,
            letterSpacing: '0.3em',
            textTransform: 'uppercase',
            color: p.accent,
            marginBottom: small * 0.9,
          }}
        >
          {p.eyebrow}
        </div>
        <div style={{ fontWeight: 700, fontSize: leadSize, lineHeight: 1.05, letterSpacing: '-0.025em' }}>{p.lead}</div>
        {/* Slogan bar: the hero words knocked out of a solid accent bar */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: stacked ? 'center' : 'flex-start', gap: barSize * 0.12, marginTop: barSize * 0.3 }}>
          {barLines.map((line, i) => (
            <div
              key={i}
              style={{
                background: p.accent,
                color: onAccent,
                padding: `${barSize * 0.14}px ${barSize * 0.26}px ${barSize * 0.06}px`,
                ...displayFace(p.display),
                fontSize: barSize,
                lineHeight: 1.04,
                letterSpacing: p.display === 'climate' ? '-0.02em' : '-0.03em',
                whiteSpace: 'nowrap',
                marginLeft: !stacked && i === 1 ? barSize * 0.5 : 0,
                boxShadow: `${barSize * 0.1}px ${barSize * 0.1}px 0 ${hexA(p.textColor, dark ? 0.9 : 1)}`,
              }}
            >
              {line}
            </div>
          ))}
        </div>
        {!strip && (
          <div style={{ fontSize: small * 1.12, lineHeight: 1.42, color: hexA(p.textColor, 0.78), marginTop: small * 1.3, maxWidth: colW * 0.88, marginInline: stacked ? 'auto' : undefined }}>
            {p.body}
          </div>
        )}
        {p.cta && (
          <div style={{ display: 'flex', justifyContent: stacked ? 'center' : 'flex-start', marginTop: small * (strip ? 0.9 : 1.4) }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: small * 0.6,
                padding: `${small * 0.6}px ${small * 1.1}px`,
                border: `1.5px solid ${p.textColor}`,
                fontFamily: FONTS.spacemono,
                fontWeight: 700,
                fontSize: small * 0.88,
                letterSpacing: '0.04em',
                color: p.textColor,
                whiteSpace: 'nowrap',
              }}
            >
              <span style={{ color: p.accent }}>#</span>
              {p.cta}
              <span>→</span>
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
