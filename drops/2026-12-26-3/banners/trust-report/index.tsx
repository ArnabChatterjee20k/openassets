import { z } from 'zod';
import { color, font, image, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, BannerSize } from '@/lib/types';
import { Backdrop, displayFace, hexA, rand, shade } from '@/kit';
import { Cap, keyholePath } from './cap';

export const meta: AssetMeta = {
  kind: 'banner',
  name: 'Trust Report Banner',
  description: 'Security and compliance banner: a shaken cola bottle, full of bubbling secrets, held shut by a padlock cap. Headline, certifications and a report button.',
  tags: ['security', 'trust', 'compliance', 'soc 2', 'hero', 'social'],
};

export const schema = z.object({
  brand: text('Brand').default('Crimp'),
  eyebrow: text().default('Trust report 2026'),
  line1: text('Headline, line 1').default('Shaken.'),
  line2: text('Headline, line 2').default('Not leaked.'),
  body: textarea().default('Crimp finds exposed keys in code, logs and chat, then seals them in 41 seconds.'),
  cta: text('Button (empty to hide)').default('Read the report'),
  certs: text('Certifications (comma separated)').default('SOC 2 Type II, ISO 27001, GDPR'),
  contents: text('Bottle label small print').default('Contains 1 API key'),
  font: font('Headline font').default('unbounded'),
  background: color().default('#2A0A10'),
  surface: color('Disc and cap').default('#E3173E'),
  drink: color('Drink').default('#4A1218'),
  bubble: color('Bubbles').default('#F7B32B'),
  paper: color('Bottle label').default('#FFE8E0'),
  textColor: color('Text').default('#FFE8E0'),
  logo: image('Logo (optional)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'lime-soda': { background: '#0D1B1E', surface: '#D4FF3A', drink: '#14463F', bubble: '#EAF4EF', paper: '#EAF4EF', textColor: '#EAF4EF', line1: 'Under', line2: 'pressure.', body: 'We ran 1,200 attacks against our own vault this year. Here is what held.', eyebrow: 'Penetration test 2026', cta: 'See the results' },
  'cream-soda': { background: '#F5EBDD', surface: '#E3000F', drink: '#8A3B1E', bubble: '#FFD27F', paper: '#FFF9EF', textColor: '#2A0A10' },
  'grape-soda': { background: '#1B0B2E', surface: '#FF7EB6', drink: '#43206B', bubble: '#FFE27A', paper: '#FFF1F8', textColor: '#FBEFFF', font: 'syne', line1: 'Keep a', line2: 'lid on it.', eyebrow: 'Secrets week', body: 'Five days of short lessons on keys, tokens and who can see them.', cta: 'Join on 25 January', certs: 'Free, 15 min a day' },
  'poster-serif': { background: '#E9EEF1', surface: '#2F6F8F', drink: '#17242E', bubble: '#F2A07B', paper: '#FFFFFF', textColor: '#17242E', font: 'dmserif', cta: '', eyebrow: 'Security at Crimp' },
};

type P = z.infer<typeof schema> & BannerSize;

const luma = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114;
};

const NECK = 'M-62 128 C-62 250 -72 292 -116 352 C-160 410 -188 452 -188 540 L-188 1500 L188 1500 L188 540 C188 452 160 410 116 352 C72 292 62 250 62 128 Z';
const GLYPHS = ['k', '7', 'f', '_', '9', 'x', 'A', '2', '*', 'e', '4', 'Q'];

/** Upright bottle around x = 0; the shackle tops out near y = -130. */
function Bottle({ p }: { p: P }) {
  const cap = p.surface;
  const inkOnPaper = luma(p.textColor) < 120 ? p.textColor : p.background;
  // Big bubbles first, then smaller ones wherever there is still room.
  const bubbles: { x: number; y: number; r: number; g: string }[] = [];
  for (let i = 0; i < 260 && bubbles.length < 46; i++) {
    const y = 262 + rand(i * 2.3 + 4) * 390;
    const half = y < 300 ? 48 : y < 460 ? 48 + ((y - 300) / 160) * 110 : 158;
    const r = Math.min(i < 40 ? 30 : i < 100 ? 17 : 8, half * 0.42) * (0.75 + rand(i * 5.1) * 0.4);
    const x = (rand(i * 7.9 + 1) * 2 - 1) * (half - r);
    if (bubbles.every((b) => Math.hypot(b.x - x, b.y - y) > b.r + r + 5)) bubbles.push({ x, y, r, g: GLYPHS[bubbles.length % GLYPHS.length] });
  }
  // Skirt of the cap from the side: straight flutes ending in scallops.
  const flutes = 9;
  const skirt = Array.from({ length: flutes }, (_, i) => {
    const w = 208 / flutes;
    return `q${w / 2} 20 ${w} 0`;
  }).join('');
  return (
    <g>
      <defs>
        <linearGradient id="tr-glass" x1="0" x2="1">
          <stop offset="0" stopColor={shade(p.drink, 0.25)} />
          <stop offset="0.16" stopColor={p.drink} />
          <stop offset="0.6" stopColor={shade(p.drink, -0.35)} />
          <stop offset="0.9" stopColor={shade(p.drink, -0.6)} />
          <stop offset="1" stopColor={shade(p.drink, 0.1)} />
        </linearGradient>
        <linearGradient id="tr-chrome" x1="0" x2="1">
          <stop offset="0" stopColor="#8E868C" />
          <stop offset="0.3" stopColor="#FFFFFF" />
          <stop offset="0.55" stopColor="#B9B1B6" />
          <stop offset="0.8" stopColor="#F4EFF1" />
          <stop offset="1" stopColor="#7C747A" />
        </linearGradient>
        <linearGradient id="tr-cap" x1="0" x2="1">
          <stop offset="0" stopColor={shade(cap, -0.3)} />
          <stop offset="0.28" stopColor={shade(cap, 0.35)} />
          <stop offset="0.55" stopColor={cap} />
          <stop offset="1" stopColor={shade(cap, -0.5)} />
        </linearGradient>
        <radialGradient id="tr-bubble" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor={shade(p.bubble, 0.75)} />
          <stop offset="0.5" stopColor={p.bubble} />
          <stop offset="1" stopColor={shade(p.bubble, -0.3)} />
        </radialGradient>
        <clipPath id="tr-in">
          <path d={NECK} />
        </clipPath>
      </defs>
      <path d={NECK} fill="url(#tr-glass)" stroke={shade(p.drink, 0.35)} strokeWidth="5" />
      <g clipPath="url(#tr-in)">
        {/* Head of foam pushed up into the neck. */}
        <rect x="-80" y="128" width="160" height="96" fill={shade(p.drink, -0.45)} opacity="0.7" />
        {Array.from({ length: 16 }, (_, i) => (
          <circle key={i} cx={-62 + (i % 8) * 18} cy={222 + (i > 7 ? 16 : 0) + rand(i) * 8} r={13 + rand(i * 3) * 8} fill={shade(p.bubble, i > 7 ? 0.5 : 0.75)} />
        ))}
        {bubbles.map((b, i) => (
          <g key={i} transform={`translate(${b.x.toFixed(1)} ${b.y.toFixed(1)})`}>
            <circle r={b.r} fill="url(#tr-bubble)" />
            {b.r > 15 && (
              <text textAnchor="middle" y={b.r * 0.4} fontFamily={FONTS.spacemono} fontWeight="700" fontSize={b.r * 1.15} fill={shade(p.bubble, -0.75)}>
                {b.g}
              </text>
            )}
          </g>
        ))}
        {/* Paper label, shaded round the glass. */}
        <rect x="-190" y="676" width="380" height="250" fill={p.paper} />
        <rect x="-190" y="690" width="380" height="7" fill={cap} />
        <rect x="-190" y="905" width="380" height="7" fill={cap} />
        <text textAnchor="middle" y="814" style={displayFace(p.font)} fontSize={Math.min(84, 420 / Math.max(5, p.brand.length))} fill={cap}>
          {p.brand}
        </text>
        <text textAnchor="middle" y="866" fontFamily={FONTS.spacemono} fontWeight="700" fontSize={Math.min(24, 540 / Math.max(1, p.contents.length))} fill={inkOnPaper}>
          {p.contents}
        </text>
        <linearGradient id="tr-round" x1="0" x2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0.4" />
          <stop offset="0.25" stopColor="#000" stopOpacity="0" />
          <stop offset="0.65" stopColor="#000" stopOpacity="0.05" />
          <stop offset="1" stopColor="#000" stopOpacity="0.6" />
        </linearGradient>
        <rect x="-190" y="120" width="380" height="1400" fill="url(#tr-round)" />
      </g>
      {/* Wet highlights. */}
      <path d="M-42 160 C-42 262 -56 306 -96 362 C-134 414 -158 462 -158 540 L-158 640" fill="none" stroke="#fff" strokeOpacity="0.62" strokeWidth="13" strokeLinecap="round" />
      <path d="M158 480 C166 500 168 520 168 560 L168 650" fill="none" stroke="#fff" strokeOpacity="0.28" strokeWidth="7" strokeLinecap="round" />
      <rect x="-72" y="112" width="144" height="30" rx="14" fill={shade(p.drink, 0.12)} stroke={shade(p.drink, 0.4)} strokeWidth="4" />
      {/* Shackle, then the cap that holds it. */}
      <path d="M-54 24 V-54 A54 54 0 0 1 54 -54 V24" fill="none" stroke={shade(p.drink, -0.6)} strokeWidth="36" />
      <path d="M-54 24 V-54 A54 54 0 0 1 54 -54 V24" fill="none" stroke="url(#tr-chrome)" strokeWidth="28" />
      <path d="M-60 10 V-54 A60 60 0 0 1 -14 -112" fill="none" stroke="#fff" strokeOpacity="0.9" strokeWidth="6" strokeLinecap="round" />
      <path d="M-84 34 C-84 4 -66 0 -40 0 H40 C66 0 84 4 84 34 Z" fill="url(#tr-cap)" />
      <path d={`M-104 116 ${skirt} L84 30 H-84 Z`} fill="url(#tr-cap)" stroke={shade(cap, -0.55)} strokeWidth="3" />
      {Array.from({ length: flutes - 1 }, (_, i) => {
        const u = (i + 1) / flutes;
        return <line key={i} x1={-84 + 168 * u} y1="36" x2={-104 + 208 * u} y2="116" stroke={shade(cap, -0.55)} strokeOpacity="0.6" strokeWidth="5" />;
      })}
      <path d="M-70 14 C-60 8 -40 8 -14 8" stroke="#fff" strokeOpacity="0.85" strokeWidth="8" strokeLinecap="round" fill="none" />
      <circle cy="66" r="42" fill={p.paper} stroke={shade(cap, -0.55)} strokeWidth="5" />
      <g transform="translate(0 60)">
        <path d={keyholePath(27)} fill={shade(p.drink, -0.4)} />
      </g>
    </g>
  );
}

/** Curved marks beside the bottle: it has just been shaken. */
function ShakeMarks({ stroke }: { stroke: string }) {
  return (
    <g fill="none" stroke={stroke} strokeWidth="15" strokeLinecap="round">
      <path d="M-196 40 C-226 96 -228 158 -206 214" />
      <path d="M-256 66 C-276 110 -278 152 -262 192" opacity="0.6" />
      <path d="M196 40 C226 96 228 158 206 214" />
      <path d="M256 66 C276 110 278 152 262 192" opacity="0.6" />
    </g>
  );
}

export default function TrustReport(p: P) {
  const { width: W, height: H } = p;
  const strip = W / H > 3;
  const stacked = W / H < 1.3;
  const dark = luma(p.background) < 130;
  const onDisc = luma(p.surface) > 150 ? shade(p.drink, -0.45) : '#FFFFFF';

  const pad = stacked ? W * 0.07 : strip ? H * 0.14 : W * 0.055;
  const colW = stacked ? W - pad * 2 : strip ? W * 0.47 : W * 0.53;
  // Hero type fills its column, whatever the words are.
  const longest = Math.max(p.line1.length, p.line2.length, 7);
  const glyphW = p.font === 'unbounded' ? 0.79 : p.font === 'dmserif' ? 0.5 : 0.66;
  const head = Math.min(colW / (longest * glyphW), strip ? H * 0.23 : stacked ? H * 0.072 : H * 0.124);
  const small = Math.max(Math.min(stacked ? W * 0.026 : H * 0.036, W * 0.026) * (strip ? 1.55 : 1), 13);

  // Bottle placement per format.
  const s = strip ? H / 560 : stacked ? H / 1180 : H / 880;
  const bx = strip ? W * 0.68 : stacked ? W * 0.6 : W * 0.82;
  const by = strip ? H * 0.5 : stacked ? H * 0.17 : H * 0.2;
  const tilt = strip ? -82 : stacked ? 13 : 13;
  const disc = strip ? { x: W * 0.83, y: H * 0.5, r: H * 0.78 } : stacked ? { x: W * 0.55, y: H * 0.36, r: H * 0.3 } : { x: W * 0.785, y: H * 0.56, r: H * 0.5 };
  const counter = H * 0.525; // stacked: the copy sits on a diner counter
  const certs = p.certs.split(',').map((c) => c.trim()).filter(Boolean).slice(0, 3);

  const rays = Array.from({ length: 28 }, (_, i) => {
    const a = (i / 28) * Math.PI * 2;
    const h = Math.PI / 28 / 1.15;
    const R = Math.max(W, H) * 1.2;
    return `M${disc.x} ${disc.y}L${disc.x + Math.cos(a - h / 2) * R} ${disc.y + Math.sin(a - h / 2) * R}L${disc.x + Math.cos(a + h / 2) * R} ${disc.y + Math.sin(a + h / 2) * R}Z`;
  }).join('');

  return (
    <div style={{ width: W, height: H, position: 'relative', overflow: 'hidden', color: p.textColor, fontFamily: FONTS.sora }}>
      <Backdrop
        base={p.background}
        grid={false}
        lift={dark ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.5)'}
        glows={dark ? [{ x: disc.x, y: disc.y, size: disc.r * 4.2, color: hexA(p.surface, 0.5), opacity: 0.75 }] : []}
        grain={dark ? 0.06 : 0.04}
        vignette={dark ? 0.4 : 0.05}
      />
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <radialGradient id="tr-raymask" gradientUnits="userSpaceOnUse" cx={disc.x} cy={disc.y} r={disc.r * 2.1}>
            <stop offset="0.45" stopColor="#fff" stopOpacity="0.9" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
          <mask id="tr-rays">
            <rect width={W} height={H} fill="url(#tr-raymask)" />
          </mask>
          <linearGradient id="tr-disc" x1="0.2" y1="0" x2="0.75" y2="1">
            <stop offset="0" stopColor={shade(p.surface, 0.28)} />
            <stop offset="0.42" stopColor={p.surface} />
            <stop offset="1" stopColor={shade(p.surface, -0.42)} />
          </linearGradient>
          <linearGradient id="tr-gel" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0.55" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="tr-bezel" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#FFFFFF" />
            <stop offset="0.35" stopColor="#A79FA4" />
            <stop offset="0.55" stopColor="#F8F4F5" />
            <stop offset="1" stopColor="#6F676C" />
          </linearGradient>
          <filter id="tr-drop" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation={H * 0.022} />
          </filter>
          <clipPath id="tr-stage">
            <rect width={W} height={stacked ? counter : H} />
          </clipPath>
        </defs>
        <g clipPath="url(#tr-stage)">
          <path d={rays} fill={dark ? p.surface : shade(p.surface, 0.2)} opacity={dark ? 0.2 : 0.16} mask="url(#tr-rays)" />
          {/* Enamel button sign. */}
          <circle cx={disc.x} cy={disc.y + H * 0.02} r={disc.r} fill="#000" opacity={dark ? 0.5 : 0.22} filter="url(#tr-drop)" />
          <circle cx={disc.x} cy={disc.y} r={disc.r} fill="url(#tr-bezel)" />
          <circle cx={disc.x} cy={disc.y} r={disc.r * 0.965} fill="url(#tr-disc)" />
          <circle cx={disc.x} cy={disc.y} r={disc.r * 0.9} fill="none" stroke={onDisc} strokeOpacity="0.35" strokeWidth={disc.r * 0.008} />
          <ellipse cx={disc.x - disc.r * 0.08} cy={disc.y - disc.r * 0.52} rx={disc.r * 0.7} ry={disc.r * 0.36} fill="url(#tr-gel)" />
          <g transform={`translate(${bx + H * 0.018} ${by + H * 0.03}) rotate(${tilt}) scale(${s})`} opacity="0.45" filter="url(#tr-drop)">
            <path d={NECK} fill="#000" />
          </g>
          <g transform={`translate(${bx} ${by}) rotate(${tilt}) scale(${s})`}>
            <ShakeMarks stroke={onDisc} />
            <Bottle p={p} />
          </g>
        </g>
        {stacked && (
          <>
            <rect y={counter} width={W} height={H - counter} fill={dark ? shade(p.background, -0.25) : shade(p.background, 0.35)} />
            <rect y={counter} width={W} height={H * 0.013} fill="url(#tr-bezel)" />
            <rect y={counter + H * 0.02} width={W} height={H * 0.004} fill={p.surface} />
          </>
        )}
      </svg>

      <div
        style={{
          position: 'absolute',
          left: pad,
          width: colW,
          ...(stacked ? { top: counter + H * 0.045, bottom: H * 0.05 } : { top: strip ? 0 : H * 0.075, bottom: strip ? 0 : H * 0.075 }),
          display: 'flex',
          flexDirection: 'column',
          justifyContent: strip ? 'center' : 'space-between',
        }}
      >
        {!strip && !stacked && <Lockup p={p} size={small} />}
        <div>
          {!strip && <div style={{ fontFamily: FONTS.spacemono, fontWeight: 700, fontSize: small * 0.92, color: dark ? p.bubble : p.surface, marginBottom: small * 0.55 }}>{p.eyebrow}</div>}
          <div style={{ ...displayFace(p.font), fontSize: head, lineHeight: 1.02, letterSpacing: p.font === 'unbounded' ? '-0.04em' : '-0.02em', whiteSpace: 'nowrap', marginLeft: -head * 0.05 }}>
            <div>{p.line1}</div>
            <div style={{ color: dark ? (luma(p.surface) > 90 ? shade(p.surface, 0.16) : p.surface) : p.surface }}>{p.line2}</div>
          </div>
          {!strip && <div style={{ fontSize: small * 1.18, lineHeight: 1.42, marginTop: small * 0.8, maxWidth: colW * (stacked ? 1 : 0.86), opacity: 0.88 }}>{p.body}</div>}
        </div>
        <div style={{ display: 'flex', flexDirection: strip || stacked ? 'row' : 'column', alignItems: strip || stacked ? 'center' : 'flex-start', gap: strip || stacked ? small * 1.3 : small * 1.5, marginTop: strip ? small * 1.1 : 0, whiteSpace: 'nowrap' }}>
          {p.cta && (
            <span
              style={{
                padding: `${small * 0.72}px ${small * 1.35}px`,
                borderRadius: 999,
                fontWeight: 800,
                fontSize: small,
                color: dark ? p.background : '#FFFFFF',
                background: dark ? `linear-gradient(180deg, #FFFFFF 0%, ${p.paper} 45%, ${shade(p.paper, -0.12)} 100%)` : `linear-gradient(180deg, ${shade(p.surface, 0.3)} 0%, ${p.surface} 50%, ${shade(p.surface, -0.2)} 100%)`,
                boxShadow: `inset 0 ${small * 0.1}px 0 rgba(255,255,255,0.7), 0 ${small * 0.5}px ${small * 1.4}px rgba(0,0,0,0.3)`,
              }}
            >
              {p.cta}
            </span>
          )}
          <div style={{ display: 'flex', gap: small * 1.05 }}>
            {certs.map((c, i) => (
              <span key={c} style={{ display: 'inline-flex', alignItems: 'center', gap: small * 0.42, fontFamily: FONTS.spacemono, fontWeight: 700, fontSize: small * 0.82, letterSpacing: '-0.03em' }}>
                <svg width={small * 1.5} height={small * 1.5} viewBox="-50 -50 100 100">
                  <Cap r={49} color={p.surface} face={p.paper} ink={p.drink} id={`tr-c${i}`}>
                    <path d="M-13 1L-3 11L14 -9" fill="none" stroke={shade(p.drink, -0.2)} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
                  </Cap>
                </svg>
                {c}
              </span>
            ))}
          </div>
        </div>
      </div>
      {stacked && (
        <div style={{ position: 'absolute', left: pad, top: pad }}>
          <Lockup p={p} size={small} />
        </div>
      )}
    </div>
  );
}

/** Cap-with-a-shackle mark and the brand name, or the uploaded logo. */
function Lockup({ p, size }: { p: P; size: number }) {
  if (p.logo) return <img src={p.logo} alt="" style={{ height: size * 2.2, objectFit: 'contain', objectPosition: 'left', alignSelf: 'flex-start' }} />;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: size * 0.55 }}>
      <svg width={size * 2} height={size * 2.4} viewBox="-50 -74 100 124">
        <path d="M-24 -30V-46A24 24 0 0 1 24 -46V-30" fill="none" stroke={p.textColor} strokeWidth="12" />
        <Cap r={49} color={p.surface} face={p.paper} ink={shade(p.drink, -0.4)} id="tr-logo" teeth={15} />
      </svg>
      <span style={{ fontFamily: FONTS.unbounded, fontWeight: 700, fontSize: size * 1.25, letterSpacing: '-0.03em' }}>{p.brand}</span>
    </div>
  );
}
