import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, font, image, num, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, Dust, FilmOverlay, clamp, displayFace, ease, hexA, keys, mix, prog, rand, shade, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Campaign Launch',
  category: 'launch',
  description:
    'Vertical launch film for a giving campaign: a burned pixel hillside, one falling coin, and on the downbeat a heart-shaped tree bursts up and the forest spreads outward while the goal counts up. Ends on the price, the deadline and where to give.',
  tags: ['launch', 'fundraising', 'campaign', 'donation', 'nonprofit', 'story', 'reel', 'vertical'],
};

// 60 fps on a 120 BPM grid: 1 beat = 30 frames, 1 bar = 120. 10 s = 5 bars.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1080, height: 1920, fps: FPS, durationInFrames: T.bars(5) };

export const schema = z.object({
  problem: text('Opening line').default('In 2024, Harrow Ridge burned.'),
  turn: text('Turning point').default('Then someone gave $4.'),
  goal: num(10, 100000, 10, 'Goal').default(12000),
  goalLabel: text('What the goal counts').default('native trees'),
  campaign: text('Campaign name').default('Regrow Harrow Ridge'),
  price: text('Price line').default('$4 plants one tree.'),
  deadline: text('Deadline').default('Gifts matched to 31 Dec'),
  cta: text('Button').default('understory.example/give'),
  photo: image('Photo inside the heart (optional)').default(''),
  font: font('Headline font').default('vt323'),
  background: color().default('#0E1A14'),
  soil: color('Hillside').default('#18291F'),
  textColor: color('Text').default('#EAF2DC'),
  accent: color('New leaves').default('#B5E550'),
  accent2: color('Forest').default('#4E8A5B'),
  pop: color('Coin & button').default('#FF9F43'),
});

// A stand-in field photo (hills at sunrise) to preview the photo layout.
const SAMPLE_PHOTO = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 210 190"><defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFB46B"/><stop offset="0.6" stop-color="#FFE3A8"/></linearGradient></defs><rect width="210" height="190" fill="url(#s)"/><circle cx="140" cy="62" r="20" fill="#FFF6DA"/><path d="M0 96L48 58L92 92L140 66L210 104V190H0Z" fill="#7FA77B"/><path d="M0 128C50 96 100 118 210 100V190H0Z" fill="#3F7A50"/><path d="M0 158C70 126 130 150 210 132V190H0Z" fill="#1F4B34"/></svg>`,
)}`;

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'with-photo': { photo: SAMPLE_PHOTO },
  reef: {
    background: '#021B26', soil: '#06303F', textColor: '#E6FFFA', accent: '#2EF2C4', accent2: '#1B7FA6', pop: '#FF7A59',
    problem: 'Last summer, Sable Bay went white.', turn: 'Then someone gave $15.', goal: 5000, goalLabel: 'coral starts', campaign: 'Replant Sable Bay', price: '$15 plants one coral.', deadline: 'Open until 1 March', cta: 'sablebay.example/give',
  },
  dusk: { background: '#2B1B2E', soil: '#45293F', textColor: '#FFE9D6', accent: '#FF8E5E', accent2: '#A0557A', pop: '#FFD27F' },
  matcha: { background: '#EEF1E6', soil: '#D3DDBF', textColor: '#1E2A1A', accent: '#6A8D3A', accent2: '#8FA873', pop: '#E06A3A', font: 'bricolage' },
};

type P = z.infer<typeof schema>;
type Cell = { x: number; y: number };

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 140;
};

// ---- heart tree, 21 cells wide ----
const MID = 10;
const CROWN = 19;
const ROWS = 25;
const wood: Cell[] = [];
for (let y = 10; y < ROWS; y++) {
  const half = y >= ROWS - 1 ? 3 : y >= ROWS - 2 ? 2 : y > 14 ? 1 : 0;
  for (let x = MID - half; x <= MID + half; x++) wood.push({ x, y });
}
for (let i = 1; i <= 4; i++) wood.push({ x: MID - 1 - i, y: 14 - i }, { x: MID + 1 + i, y: 13 - i });
const isWood = new Set(wood.map((c) => `${c.x},${c.y}`));
const crown: Cell[] = [];
for (let y = 0; y < CROWN; y++)
  for (let x = 0; x < MID * 2 + 1; x++) {
    const u = ((x - MID) / MID) * 1.2;
    const v = 1.22 - (y / (CROWN - 1)) * 2.26;
    if ((u * u + v * v - 1) ** 3 - u * u * v * v * v <= 0) crown.push({ x, y });
  }

// ---- hillside ----
const HIT = T.bars(2);
const CX = 540;
const BASE = 1230; // where the coin lands and the hero tree stands
const S = 28;
const PINE = ['..#..', '.###.', '.###.', '#####', '#####', '..#..'];
interface Spot { x: number; y: number; s: number; at: number; big: boolean; r: number }
const SPOTS: Spot[] = Array.from({ length: 9 }, (_, k) => {
  const v = k / 8;
  const s = Math.round(mix(5, 15, v));
  const y = mix(1130, 1890, v ** 1.25);
  const step = s * 7.2;
  const n = Math.ceil(1240 / step);
  return Array.from({ length: n }, (_, i): Spot => {
    const x = -70 + i * step + (rand(i + k * 31) - 0.5) * s * 3 + (k % 2) * step * 0.5;
    const r = rand(i * 7 + k * 13);
    return { x, y: y + (r - 0.5) * s * 1.6, s, at: Math.hypot(x - CX, (y - BASE) * 1.5), big: r > 0.6, r };
  });
}).flat().filter((t) => Math.abs(t.x + t.s * 2.5 - CX) > 150 || t.y > BASE + 130 || t.y < BASE - 60);

const pine = (t: Spot, k: number) => {
  const s = t.s * (t.big ? 1.45 : 1);
  const show = Math.ceil(PINE.length * k);
  // Grows from the trunk up, a row of pixels at a time.
  return PINE.slice(PINE.length - show)
    .flatMap((r, j) => [...r].map((c, i) => (c === '#' ? `M${(t.x + (i - 2.5) * s).toFixed(1)} ${(t.y - (show - j) * s).toFixed(1)}h${s + 0.5}v${s + 0.5}h${-s - 0.5}z` : '')))
    .join('');
};

function Hillside({ p, frame }: { p: P; frame: number }) {
  const dark = isDark(p.background);
  const ridge = Array.from({ length: 46 }, (_, i) => {
    const y = Math.round((1118 - Math.sin(i / 7) * 22 - Math.sin(i / 3 + 1) * 8) / 10) * 10;
    return `M${i * 26 - 60} ${y}h26.5V2100h-26.5z`;
  }).join('');
  return (
    <g>
      <path d={ridge} fill={p.soil} />
      {SPOTS.map((t, i) => {
        const wave = HIT + 14 + t.at * 0.13;
        const k = prog(frame, wave, 26, ease.out);
        const lit = 1 - prog(frame, wave + 8, 46, ease.outSoft); // new growth is bright, then settles
        if (k <= 0) {
          const s = t.s;
          const c = dark ? shade(p.background, -0.25) : shade(p.accent2, -0.1);
          return (
            <g key={i} fill={c}>
              <rect x={t.x - s} y={t.y - s * 1.6} width={s * 2} height={s * 1.6} />
              {t.r > 0.66 && <rect x={t.x - s * 0.4} y={t.y - s * 6} width={s * 0.8} height={s * 5} />}
              {t.r > 0.66 && <rect x={t.x} y={t.y - s * 4.4} width={s * 1.8} height={s * 0.7} />}
            </g>
          );
        }
        const depth = clamp((t.s - 5) / 10);
        const settled = shade(p.accent2, mix(-0.1, dark ? -0.42 : 0.12, depth) + (t.r - 0.5) * 0.16);
        return (
          <g key={i}>
            <path d={pine(t, k)} fill={settled} />
            {lit > 0.02 && <path d={pine(t, k)} fill={p.accent} opacity={lit} />}
          </g>
        );
      })}
    </g>
  );
}

function HeroTree({ p, frame }: { p: P; frame: number }) {
  if (frame < HIT) return null;
  const x0 = CX - (MID + 0.5) * S;
  const y0 = BASE - (ROWS - 1) * S;
  const grown = (c: Cell, i: number) => {
    const reach = isWood.has(`${c.x},${c.y}`) ? (ROWS - c.y) * 1.1 : 12 + Math.hypot(c.x - MID, c.y - 15) * 2.1 + rand(i) * 6;
    return prog(frame, HIT + reach, 16, ease.backOut);
  };
  const beat = Math.exp(-(((frame - HIT) % T.beats(2)) / 14)) * 0.018 * (frame > HIT + 60 ? 1 : 0);
  const rects = (list: Cell[], pad: number) =>
    list.map((c, i) => {
      const k = grown(c, i);
      const d = Math.max(0, (S - pad) * k);
      return { c, i, x: x0 + c.x * S + (S - d) / 2, y: y0 + c.y * S + (S - d) / 2, d };
    });
  const leaves = p.photo ? crown : crown.filter((c) => !isWood.has(`${c.x},${c.y}`));
  const trunk = p.photo ? wood.filter((c) => c.y >= CROWN - 1) : wood;
  return (
    <g transform={`translate(${CX} ${BASE}) scale(${1 + beat}) translate(${-CX} ${-BASE})`}>
      {rects(trunk, 3).map((r) => <rect key={`w${r.i}`} x={r.x} y={r.y} width={r.d} height={r.d} fill={shade(p.accent2, r.c.x > MID ? -0.4 : r.c.y > 18 ? -0.1 : -0.28)} />)}
      {p.photo ? (
        <>
          <clipPath id="cl-heart">
            {rects(leaves, 3).map((r) => <rect key={r.i} x={r.x} y={r.y} width={r.d} height={r.d} />)}
          </clipPath>
          <image href={p.photo} x={x0} y={y0} width={(MID * 2 + 1) * S} height={CROWN * S} preserveAspectRatio="xMidYMid slice" clipPath="url(#cl-heart)" />
        </>
      ) : (
        rects(leaves, 3).map((r) => {
          const tw = Math.max(0, Math.sin(frame / 15 + rand(r.i * 5.1) * 40)) ** 6 * 0.35;
          const l = (MID - r.c.x) * 0.024 + (9 - r.c.y) * 0.022 + (rand(r.i * 3.3) - 0.5) * 0.32 + tw;
          return <rect key={r.i} x={r.x} y={r.y} width={r.d} height={r.d} fill={shade(p.accent, clamp(l, -0.42, 0.45))} />;
        })
      )}
    </g>
  );
}

const COIN = ['..####..', '.######.', '########', '########', '########', '########', '.######.', '..####..'];
const COIN_HEART = ['.#.#.', '#####', '.###.', '..#..'];

function Coin({ p, frame }: { p: P; frame: number }) {
  // Pops out under the finished line on beat 6, hangs a moment, then drops onto the downbeat.
  const pop = T.beats(6);
  const start = pop + 24;
  if (frame < pop || frame >= HIT + 3) return null;
  const u = clamp((frame - start) / (HIT - start));
  const y = mix(640, BASE - 70, u ** 2.2) - Math.sin(clamp((frame - pop) / 24) * Math.PI) * 46;
  const born = prog(frame, pop, 18, ease.backOut);
  const s = 15;
  // Flips in four crisp steps, like a sprite.
  const squeeze = [1, 0.62, 0.2, 0.62][Math.floor(frame / 5) % 4];
  const px = (rows: string[], x: number, yy: number, w: number, fill: string) =>
    rows.flatMap((r, j) => [...r].map((c, i) => (c === '#' ? <rect key={`${fill}${i}-${j}`} x={x + i * w} y={yy + j * w} width={w + 0.5} height={w + 0.5} fill={fill} /> : null)));
  return (
    <g>
      {Array.from({ length: 9 }, (_, i) => (
        <rect key={i} x={CX - s / 2 + (rand(i + 3) - 0.5) * 70} y={y - 90 - i * (8 + u * 44)} width={s * (1 - i * 0.07)} height={s * (1 + u * 2.4)} fill={p.pop} opacity={(1 - i / 9) * u * 0.8} />
      ))}
      <g transform={`translate(${CX} ${y}) scale(${squeeze * born} ${born})`}>
        {px(COIN, -4 * s, -4 * s, s, p.pop)}
        <rect x={-3 * s} y={-2 * s} width={s} height={s * 4} fill={shade(p.pop, 0.45)} />
        {squeeze > 0.5 && px(COIN_HEART, -2.5 * s * 0.95, -1.7 * s, s * 0.95, shade(p.pop, -0.55))}
      </g>
    </g>
  );
}

/** Text that types on without reflowing: the untyped rest is laid out but hidden. */
function Typed({ frame, start, children, cps = 34, cursor }: { frame: number; start: number; children: string; cps?: number; cursor: string }) {
  const n = clamp(Math.floor(((frame - start) / FPS) * cps), 0, children.length);
  return (
    <>
      {children.slice(0, n)}
      <span style={{ position: 'relative' }}>
        {frame >= start && Math.floor(frame / 15) % 2 === 0 && <span style={{ position: 'absolute', left: '0.06em', bottom: '0.1em', width: '0.36em', height: '0.58em', background: cursor }} />}
      </span>
      <span style={{ visibility: 'hidden' }}>{children.slice(n)}</span>
    </>
  );
}

export default function CampaignLaunch(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const dark = isDark(p.background);
  const end = video.durationInFrames;
  const pixel = p.font === 'vt323';
  /** Largest size at which the text wraps into at most `lines` rows of 920 px. */
  const fit = (t: string, max: number, lines: number) => {
    for (let size = max; size > 40; size -= 4) {
      const room = Math.floor(900 / (size * (pixel ? 0.4 : 0.56)));
      let rows = 1;
      let used = 0;
      let fits = true;
      for (const w of t.split(' ')) {
        if (w.length > room) fits = false;
        if (used && used + 1 + w.length > room) {
          rows++;
          used = w.length;
        } else used += (used ? 1 : 0) + w.length;
      }
      if (fits && rows <= lines) return size;
    }
    return 40;
  };
  const display = { ...displayFace(p.font), lineHeight: pixel ? 0.8 : 0.98, letterSpacing: pixel ? '-0.01em' : '-0.035em' };

  // Camera: lean in on the falling coin, get thrown back by the hit, then drift.
  const cam = frame < HIT ? mix(1.06, 1.24, prog(frame, 0, HIT, ease.inSoft)) : mix(1.24, 1, prog(frame, HIT, 70, ease.out)) + prog(frame, HIT + 70, 260, ease.inOutSoft) * 0.04;
  const quake = frame >= HIT ? Math.exp(-(frame - HIT) / 9) * 16 : 0;
  const flash = keys(frame, [HIT - 1, HIT + 2, HIT + 24], [0, 1, 0], [ease.out, ease.outSoft]);
  const dawn = prog(frame, HIT, 150, ease.outSoft);
  const ring = prog(frame, HIT, 64, ease.out);

  const NAME_AT = T.bars(3) + T.beat;
  const CTA_AT = T.bars(4) - T.beat;
  const count = Math.max(1, Math.round(p.goal * prog(frame, HIT + 20, 88, ease.inOut)));
  const leave = (at: number) => prog(frame, at, 14, ease.in);
  const top = { position: 'absolute' as const, left: 80, width: 920, top: 150 };
  const panel = prog(frame, CTA_AT, 30, ease.out);

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, color: p.textColor, fontFamily: FONTS.mono, overflow: 'hidden' }}>
      <Backdrop
        base={p.background}
        frame={frame}
        lift={dark ? hexA(p.accent2, 0.12) : 'rgba(255,255,255,0.5)'}
        grid={{ size: S, opacity: dark ? 0.09 : 0.14, color: dark ? '181,229,80' : '30,42,26', y: -frame * 0.12, fade: 1 }}
        glows={
          dark
            ? [
                { x: CX, y: 1120, size: 1500, color: hexA(p.pop, 0.4), opacity: 0.62 * (1 - dawn) + 0.06 * Math.sin(frame / 14) },
                { x: CX, y: 820, size: mix(500, 1700, dawn), color: hexA(p.accent, 0.42), opacity: dawn * (0.85 + 0.12 * Math.sin(frame / 34)) },
              ]
            : [{ x: CX, y: 820, size: 1500, color: hexA(p.pop, 0.2), opacity: 0.4 }]
        }
        grain={0}
        vignette={0}
      />

      <AbsoluteFill style={{ transformOrigin: `${CX}px ${BASE}px`, scale: String(cam), translate: `${Math.sin(frame * 2.1) * quake * 0.5}px ${Math.cos(frame * 2.7) * quake}px` }}>
        <svg width={W} height={H} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
          <Hillside p={p} frame={frame} />
          {/* Shockwave of whole pixels, flattened onto the slope */}
          {ring > 0 && ring < 1 && Array.from({ length: 44 }, (_, i) => {
            const a = (i / 44) * Math.PI * 2;
            const r = 60 + ring * 760;
            return <rect key={i} x={Math.round((CX + Math.cos(a) * r) / 14) * 14 - 9} y={Math.round((BASE + Math.sin(a) * r * 0.42) / 14) * 14 - 9} width={18} height={18} fill={i % 3 ? p.accent : p.pop} opacity={(1 - ring) * 0.95} />;
          })}
          <HeroTree p={p} frame={frame} />
          <Coin p={p} frame={frame} />
        </svg>
      </AbsoluteFill>
      {/* Embers before the hit, pollen after it */}
      <div style={{ opacity: 1 - dawn }}>
        <Dust frame={frame} width={W} height={H} count={46} color={p.pop} seed={4} speed={2.4} opacity={0.75} maxSize={6} />
      </div>
      <div style={{ opacity: dawn }}>
        <Dust frame={frame} width={W} height={H} count={40} color={p.accent} seed={12} speed={1.1} opacity={0.5} maxSize={6} />
      </div>

      {frame < T.bars(1) + 14 && (
        <div style={{ ...top, ...display, fontSize: fit(p.problem, 190, 3), opacity: 1 - leave(T.bars(1)), translate: `0 ${-leave(T.bars(1)) * 50}px` }}>
          <Typed frame={frame} start={8} cursor={p.pop}>{p.problem}</Typed>
        </div>
      )}
      {frame >= T.bars(1) + 14 && frame < HIT + 14 && (
        <div style={{ ...top, ...display, fontSize: fit(p.turn, 190, 3), opacity: 1 - leave(HIT), translate: `0 ${-leave(HIT) * 50}px` }}>
          <Typed frame={frame} start={T.bars(1) + 14} cursor={p.pop}>{p.turn}</Typed>
        </div>
      )}

      {/* The goal runs up as the forest spreads, then makes way for the name */}
      {frame >= HIT + 18 && frame < NAME_AT + 14 && (
        <div style={{ ...top, top: 130, opacity: prog(frame, HIT + 18, 12) * (1 - leave(NAME_AT)), translate: `0 ${-leave(NAME_AT) * 50}px` }}>
          <div style={{ fontFamily: FONTS.vt323, fontSize: 340, lineHeight: 0.72, letterSpacing: '-0.02em', color: dark ? p.accent : p.textColor, fontVariantNumeric: 'tabular-nums' }}>{count.toLocaleString('en-US')}</div>
          <div style={{ fontSize: 62, fontWeight: 700, marginTop: 44 }}>{p.goalLabel}</div>
        </div>
      )}
      {frame >= NAME_AT + 10 && (
        <div style={{ ...top, top: 130, ...display, fontSize: fit(p.campaign, 230, 2) }}>
          {p.campaign.split(' ').map((w, i) => {
            const k = prog(frame, NAME_AT + 12 + i * 7, 26, ease.out);
            return (
              <span key={i} style={{ display: 'inline-block', marginRight: '0.26em', opacity: k, translate: `0 ${(1 - k) * 60}px`, clipPath: `inset(-20% -10% ${(1 - k) * 60}% -10%)` }}>
                {w}
              </span>
            );
          })}
        </div>
      )}

      {/* Price, deadline and button on a slab of solid ground */}
      {frame >= CTA_AT && (
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 580, translate: `0 ${(1 - panel) * 600}px`, background: p.background }}>
          <svg width={W} height={28} style={{ position: 'absolute', left: 0, top: -27 }}>
            {Array.from({ length: 39 }, (_, i) => (rand(i * 3.7) > 0.42 ? <rect key={i} x={i * 28} y={rand(i) > 0.6 ? 0 : 14} width={28.5} height={30} fill={p.background} /> : null))}
          </svg>
          <div style={{ position: 'absolute', left: 80, right: 80, top: 56 }}>
            <div style={{ ...display, fontSize: fit(p.price, 150, 1), whiteSpace: 'nowrap', color: dark ? p.accent : p.textColor }}>{p.price}</div>
            <div style={{ fontSize: 48, marginTop: 26, opacity: prog(frame, CTA_AT + 16, 20) }}>{p.deadline}</div>
            <div style={{ marginTop: 44, height: 128, display: 'grid', placeItems: 'center', background: p.pop, color: '#1B140A', fontWeight: 700, fontSize: Math.min(56, 840 / (p.cta.length * 0.6)), boxShadow: `14px 14px 0 ${p.accent2}`, transformOrigin: '50% 100%', scale: String(prog(frame, CTA_AT + 30, 24, ease.backOut) * (1 + 0.014 * Math.sin(frame / 9))) }}>{p.cta}</div>
          </div>
        </div>
      )}

      {/* Flash on impact */}
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% ${(BASE / H) * 100}%, ${hexA(shade(p.pop, 0.7), flash)} 0%, ${hexA(p.accent, flash * 0.7)} 26%, transparent 66%)`, mixBlendMode: dark ? 'screen' : 'normal' }} />
      <FilmOverlay grain={0.05} vignette={dark ? 0.4 : 0.06} frame={frame} />

      {/* Exit: the picture is unplugged pixel by pixel */}
      {frame > end - 34 && (
        <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
          <path
            d={Array.from({ length: 18 * 32 }, (_, i) => (rand(i * 1.37) < prog(frame, end - 33, 30, ease.linear) ? `M${(i % 18) * 60} ${Math.floor(i / 18) * 60}h60.5v60.5h-60.5z` : '')).join('')}
            fill={p.background}
          />
        </svg>
      )}
    </AbsoluteFill>
  );
}
