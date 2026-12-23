import { z } from 'zod';
import { color, font, image, num, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, BannerSize } from '@/lib/types';
import { Grain, displayFace, hexA, shade } from '@/kit';
import { SoftMesh } from './softmesh';

export const meta: AssetMeta = {
  kind: 'banner',
  name: 'Enroll Now Banner',
  description: 'Course enrollment banner: a 3D viewport where a render line turns a grey wireframe star into liquid chrome, beside the offer, the price and the deadline.',
  tags: ['course', 'enrollment', 'education', '3d', 'chrome', 'y2k', 'social'],
};

export const schema = z.object({
  eyebrow: text('Course name').default('Softbody, the beginner 3D course'),
  headline: text().default('From grey cube to glossy in six weeks'),
  highlight: text('Highlighted word').default('glossy'),
  body: textarea().default('24 short lessons in free software, weekly feedback and a certificate. Starts Monday 11 January.'),
  cta: text('Button (empty to hide)').default('Enroll for $149'),
  oldPrice: text('Old price (empty to hide)').default('$189'),
  deadline: text().default('Closes Sunday 10 January'),
  before: text('Note: before').default('you, day 1'),
  after: text('Note: after').default('you, week 6'),
  file: text('Window title').default('week-6-final.blend'),
  render: num(-1.2, 1.2, 0.05, 'Render line').default(0.02),
  photo: image('Instructor photo (optional)').default(''),
  font: font('Headline font').default('fredoka'),
  background: color('Background').default('#DADDE3'),
  surface: color('Window').default('#F1F3F7'),
  accent: color('Accent').default('#3D5AFE'),
  pop: color('Spark').default('#FF3DB4'),
  textColor: color('Text').default('#101219'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'last-call': {
    background: '#3D5AFE', surface: '#F1F3F7', accent: '#C9D3FF', pop: '#FF3DB4', textColor: '#F6F8FF',
    headline: 'Doors close on Sunday night', highlight: 'Sunday', body: 'Last 40 seats in the January class. The next one opens in April.', cta: 'Grab a seat', render: -0.35,
  },
  lilac: {
    background: '#E9E3F5', surface: '#F8F5FF', accent: '#5E4AE3', pop: '#2EC4B6', textColor: '#231942',
    eyebrow: 'Clay Club, character sculpting', headline: 'Sculpt your first character by March', highlight: 'character', body: '18 lessons, a live clinic every Thursday and a print-ready model at the end.', cta: 'Join for $120', oldPrice: '', deadline: 'Starts Monday 1 February', file: 'first-character.blend',
  },
  citrus: {
    background: '#FFF1CC', surface: '#FFFBF0', accent: '#FF7A00', pop: '#FF3D7F', textColor: '#1C2B1A',
    eyebrow: 'Render School, food edition', headline: 'Make fruit look juicy in ten lessons', highlight: 'juicy', body: 'Lighting, glaze and droplets, taught by a packshot studio.', cta: 'Start free', oldPrice: '', deadline: 'First three lessons free', before: 'lesson 1', after: 'lesson 10', file: 'lemon-final.blend',
  },
  'night-class': {
    background: '#12001F', surface: '#2D0F47', accent: '#B026FF', pop: '#FFD600', textColor: '#FBEFFF', font: 'unbounded',
    eyebrow: 'Night Class, motion for clubs', headline: 'Loop visuals that hit on the drop', highlight: 'drop', body: '12 evening sessions with a touring VJ. Bring a laptop.', cta: 'Reserve for $210', oldPrice: '', deadline: 'Thursdays from 14 January', before: 'week 1', after: 'opening night', file: 'main-stage.blend', render: -0.15,
  },
};

type P = z.infer<typeof schema> & BannerSize;

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 140;
};

/** A light or dark label colour for a filled button. */
const on = (hex: string) => (isDark(hex) ? '#F8FAFF' : '#101219');

function Headline({ p, size }: { p: P; size: number }) {
  const at = p.highlight ? p.headline.toLowerCase().indexOf(p.highlight.toLowerCase()) : -1;
  const style = { ...displayFace(p.font), fontSize: size, lineHeight: 1.0, letterSpacing: '-0.025em', textWrap: 'balance' as const };
  if (at < 0) return <div style={style}>{p.headline}</div>;
  const word = p.headline.slice(at, at + p.highlight.length);
  return (
    <div style={style}>
      {p.headline.slice(0, at)}
      <span style={{ position: 'relative', display: 'inline-block', color: p.accent }}>
        {word}
        <svg viewBox="0 0 200 22" preserveAspectRatio="none" style={{ position: 'absolute', left: '-2%', top: '91%', width: '104%', height: size * 0.17, overflow: 'visible' }}>
          <path d="M3,12 C50,3 130,2 197,7 C140,8 90,12 52,19" fill="none" stroke={p.pop} strokeWidth={size * 0.055} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        </svg>
      </span>
      {p.headline.slice(at + p.highlight.length)}
    </div>
  );
}

/** The 3D viewport: chrome window, floor grid, tool rail, lesson timeline and the star breaking out of it. */
function Viewport({ p, x, y, w, h, notes }: { p: P; x: number; y: number; w: number; h: number; notes: boolean }) {
  const u = Math.min(w / 100, h / 74); // local unit
  const dark = isDark(p.surface);
  const ink = dark ? '#FBEFFF' : '#101219';
  const bar = 8.4 * u;
  const star = Math.min(h * 1.09, w * 0.94);
  const cx = w * 0.445;
  const cy = h * 0.5;
  const steel = dark ? shade(p.surface, 0.35) : '#A3ACBC';
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h }}>
      <div
        style={{
          position: 'absolute', inset: 0, borderRadius: 5 * u, overflow: 'hidden',
          background: `linear-gradient(180deg, ${shade(p.surface, dark ? 0.06 : 0.5)}, ${shade(p.surface, dark ? -0.25 : -0.12)})`,
          boxShadow: `0 ${5 * u}px ${12 * u}px ${hexA(shade(p.background, -0.75), 0.34)}, 0 ${0.8 * u}px ${1.6 * u}px ${hexA(shade(p.background, -0.75), 0.3)}, inset 0 0 0 ${0.35 * u}px ${hexA('#FFFFFF', dark ? 0.25 : 0.95)}, inset 0 0 0 ${0.7 * u}px ${hexA(steel, 0.8)}`,
        }}
      >
        {/* title bar: brushed gel with three beads */}
        <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: bar, background: `linear-gradient(180deg, ${hexA('#FFFFFF', dark ? 0.22 : 0.95)} 0%, ${hexA(steel, 0.35)} 48%, ${hexA(steel, 0.6)} 52%, ${hexA('#FFFFFF', dark ? 0.08 : 0.55)} 100%)`, borderBottom: `${0.25 * u}px solid ${hexA(steel, 0.9)}`, display: 'flex', alignItems: 'center', paddingLeft: 4 * u, gap: 1.5 * u }}>
          {[p.pop, p.accent, steel].map((c, i) => (
            <span key={i} style={{ width: 3.2 * u, height: 3.2 * u, borderRadius: '50%', background: `radial-gradient(circle at 38% 28%, ${shade(c, 0.75)}, ${c} 55%, ${shade(c, -0.3)})` }} />
          ))}
          <span style={{ marginLeft: 'auto', marginRight: 4 * u, fontFamily: FONTS.outfit, fontWeight: 500, fontSize: 3.3 * u, color: ink, whiteSpace: 'nowrap' }}>{p.file}</span>
        </div>
        {/* floor grid in perspective, horizon glow */}
        <svg viewBox="0 0 100 74" preserveAspectRatio="xMidYMid slice" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          <defs>
            <linearGradient id="en-floor" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={steel} stopOpacity="0" />
              <stop offset="0.35" stopColor={steel} stopOpacity="0.75" />
              <stop offset="1" stopColor={steel} stopOpacity="0.9" />
            </linearGradient>
            <radialGradient id="en-glow">
              <stop offset="0" stopColor={p.accent} stopOpacity="0.34" />
              <stop offset="1" stopColor={p.accent} stopOpacity="0" />
            </radialGradient>
          </defs>
          <ellipse cx="42" cy="52" rx="50" ry="20" fill="url(#en-glow)" />
          <g stroke="url(#en-floor)" strokeWidth="0.32" fill="none">
            {Array.from({ length: 21 }, (_, i) => (
              <path key={i} d={`M${50 + (i - 10) * 3.4},43 L${50 + (i - 10) * 19},75`} />
            ))}
          </g>
          {[44.5, 46.6, 49.6, 54, 60.4, 69].map((yy, i) => (
            <line key={yy} x1="0" x2="100" y1={yy} y2={yy} stroke={steel} strokeWidth="0.32" opacity={0.25 + i * 0.11} />
          ))}
          <ellipse cx="48" cy="63.5" rx="27" ry="4.2" fill={shade(p.background, -0.8)} opacity="0.3" style={{ filter: 'blur(1.6px)' }} />
        </svg>
        {/* material balls */}
        <div style={{ position: 'absolute', right: 2.6 * u, top: bar + 3 * u, padding: 1.3 * u, borderRadius: 99, display: 'flex', flexDirection: 'column', gap: 1.4 * u, background: hexA('#FFFFFF', dark ? 0.12 : 0.65), boxShadow: `inset 0 0 0 ${0.25 * u}px ${hexA(steel, 0.8)}` }}>
          {[shade(steel, -0.35), '#CBD2DE', p.accent, p.pop].map((c, i) => (
            <span key={i} style={{ width: 5 * u, height: 5 * u, borderRadius: '50%', background: `radial-gradient(circle at 36% 26%, #FFFFFF 0%, ${shade(c, 0.25)} 22%, ${c} 58%, ${shade(c, -0.4)} 100%)`, boxShadow: i === 1 ? `0 0 0 ${0.7 * u}px ${p.accent}` : undefined }} />
          ))}
        </div>
      </div>

      <SoftMesh
        size={star}
        res={Math.min(1500, Math.round(star * 1.6))}
        round={1}
        star={1}
        yaw={-0.42}
        pitch={0.2}
        roll={0.14}
        zoom={1.02}
        wipe={p.render}
        lean={2.86}
        wires={9}
        wireColor={dark ? '#1B0A2C' : '#2A3042'}
        matte={dark ? '#B9A7CC' : '#CDD2DB'}
        chrome={{ light: '#F7F9FD', mid: shade(p.accent, 0.55), dark: shade(p.accent, -0.72), bounce: p.accent, pop: p.pop }}
        line={p.pop}
        style={{ position: 'absolute', left: cx - star / 2, top: cy - star / 2 }}
      />

      {/* teacher's notes, with arrows into each half */}
      {notes && (
        <>
          <div style={{ position: 'absolute', left: 4 * u, top: bar + 3.2 * u, fontFamily: FONTS.caveat, fontWeight: 700, fontSize: 7 * u, lineHeight: 1, color: ink, rotate: '-5deg', whiteSpace: 'nowrap' }}>{p.before}</div>
          <svg viewBox="0 0 20 16" style={{ position: 'absolute', left: 10 * u, top: bar + 11 * u, width: 13 * u, height: 10.4 * u, overflow: 'visible' }}>
            <path d="M2,1 C1,8 7,12 16,12 M11,7.5 L16.5,12 L10.5,15.5" fill="none" stroke={p.pop} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <div style={{ position: 'absolute', right: 3.4 * u, bottom: 4 * u, fontFamily: FONTS.caveat, fontWeight: 700, fontSize: (p.after.length > 11 ? 5.8 : 6.8) * u, lineHeight: 1, color: ink, rotate: '-4deg', whiteSpace: 'nowrap' }}>{p.after}</div>
          <svg viewBox="0 0 20 16" style={{ position: 'absolute', right: 12 * u, bottom: 12 * u, width: 12 * u, height: 9.6 * u, overflow: 'visible' }}>
            <path d="M17,15 C18,8 13,3 4,3 M9,-1 L3.5,3 L9,7.5" fill="none" stroke={p.pop} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </>
      )}
    </div>
  );
}

export default function EnrollNow(p: P) {
  const { width: W, height: H } = p;
  const ratio = W / H;
  const stacked = ratio < 1.3;
  const strip = ratio > 3;
  const pad = stacked ? W * 0.07 : Math.max(W * 0.05, H * 0.09);
  const colW = stacked ? W - pad * 2 : W * (strip ? 0.55 : 0.43);
  const wideFont = p.font === 'unbounded' ? 0.76 : 1;
  const head = (stacked ? W * 0.089 : strip ? H * 0.215 : Math.min(H * 0.124, W * 0.068)) * wideFont;
  const small = stacked ? W * 0.029 : strip ? H * 0.068 : H * 0.0345;
  const dark = isDark(p.background);

  const win = stacked
    ? { x: W * 0.09, y: H * 0.055, w: W * 0.82, h: H * 0.425 }
    : strip
      ? { x: W - pad - H * 1.22, y: H * 0.1, w: H * 1.22, h: H * 0.8 }
      : { x: W - pad * 0.9 - W * 0.435, y: (H - Math.min(H * 0.7, W * 0.34)) / 2, w: W * 0.435, h: Math.min(H * 0.7, W * 0.34) };
  const disc = stacked ? { x: W * 0.7, y: H * 0.14, r: W * 0.4 } : { x: win.x + win.w * 0.7, y: H * 0.46, r: strip ? H * 0.95 : Math.min(H * 0.62, win.w * 0.7 + W * 0.018) };
  const field = p.background === '#3D5AFE' ? shade(p.background, -0.28) : p.accent;

  return (
    <div style={{ width: W, height: H, position: 'relative', overflow: 'hidden', background: p.background, color: p.textColor, fontFamily: FONTS.outfit }}>
      {/* brushed-metal light bands */}
      <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(112deg, ${hexA('#FFFFFF', dark ? 0.07 : 0.75)} 0%, ${hexA('#FFFFFF', 0)} 26%, ${hexA(shade(p.background, -0.4), 0.22)} 46%, ${hexA('#FFFFFF', dark ? 0.06 : 0.6)} 60%, ${hexA(shade(p.background, -0.4), 0.2)} 100%)` }} />
      {/* accent disc behind the window, ringed like a CD */}
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <linearGradient id="en-disc" x1="0.1" y1="0" x2="0.8" y2="1">
            <stop offset="0" stopColor={shade(field, 0.28)} />
            <stop offset="0.5" stopColor={field} />
            <stop offset="1" stopColor={shade(field, -0.28)} />
          </linearGradient>
        </defs>
        <circle cx={disc.x} cy={disc.y} r={disc.r} fill="url(#en-disc)" />
        {[0.93, 0.86, 0.79].map((k) => (
          <circle key={k} cx={disc.x} cy={disc.y} r={disc.r * k} fill="none" stroke="#FFFFFF" strokeOpacity={0.2} strokeWidth={Math.max(1, H * 0.002)} />
        ))}
        <path d={`M${disc.x - disc.r * 0.94},${disc.y - disc.r * 0.1} A${disc.r * 0.95},${disc.r * 0.95} 0 0 1 ${disc.x - disc.r * 0.36},${disc.y - disc.r * 0.88}`} fill="none" stroke="#FFFFFF" strokeOpacity={0.6} strokeWidth={disc.r * 0.022} strokeLinecap="round" />
      </svg>

      <Viewport p={p} {...win} notes={!strip} />

      <div style={{ position: 'absolute', left: pad, width: colW, ...(stacked ? { top: H * 0.55, bottom: H * 0.06 } : { top: 0, bottom: 0 }), display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: small * 0.55, fontFamily: FONTS.caveat, fontWeight: 700, fontSize: small * 1.5, lineHeight: 1.1, marginBottom: small * 0.55 }}>
          {p.photo && <img src={p.photo} alt="" style={{ width: small * 2.6, height: small * 2.6, borderRadius: '50%', objectFit: 'cover', boxShadow: `0 0 0 ${small * 0.14}px ${p.surface}` }} />}
          {p.eyebrow}
        </div>
        <Headline p={p} size={p.headline.length > 40 ? head * 0.86 : head} />
        {!strip && <div style={{ fontSize: small * 1.12, lineHeight: 1.4, textWrap: 'pretty', marginTop: small * 1.25, maxWidth: colW * 0.96 }}>{p.body}</div>}
        <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: `${small * 0.6}px ${small * 0.95}px`, marginTop: small * (strip ? 1 : 1.35) }}>
          {p.cta && (
            <span
              style={{
                position: 'relative', overflow: 'hidden', padding: `${small * 0.72}px ${small * 1.5}px`, borderRadius: 999, fontFamily: FONTS.fredoka, fontWeight: 600, fontSize: small * 1.22, whiteSpace: 'nowrap', color: on(p.accent),
                background: `linear-gradient(180deg, ${shade(p.accent, 0.12)} 0%, ${p.accent} 45%, ${shade(p.accent, isDark(p.accent) ? 0.08 : 0.2)} 100%)`,
                boxShadow: `0 ${small * 0.5}px ${small * 1.4}px ${hexA(shade(p.accent, -0.4), 0.45)}, inset 0 0 0 ${small * 0.06}px ${hexA(shade(p.accent, -0.4), 0.6)}`,
              }}
            >
              <span style={{ position: 'absolute', left: '5%', right: '5%', top: '7%', height: '36%', borderRadius: 999, background: `linear-gradient(180deg, ${hexA('#FFFFFF', 0.6)}, ${hexA('#FFFFFF', 0.08)})` }} />
              <span style={{ position: 'relative' }}>{p.cta}</span>
            </span>
          )}
          {p.oldPrice && p.cta && <span style={{ fontSize: small * 1.2, fontWeight: 500, textDecoration: 'line-through', textDecorationThickness: small * 0.1, textDecorationColor: p.pop }}>{p.oldPrice}</span>}
          {p.deadline && <span style={{ fontSize: small * 1.05, fontWeight: 500, whiteSpace: 'nowrap' }}>{p.deadline}</span>}
        </div>
      </div>
      <Grain opacity={0.05} />
    </div>
  );
}
