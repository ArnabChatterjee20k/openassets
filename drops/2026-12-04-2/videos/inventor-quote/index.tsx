import { AbsoluteFill, Img, useCurrentFrame } from 'remotion';
import { z } from 'zod';
import { color, image, num, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, Dust, FilmOverlay, Glint, clamp, displayFace, ease, hexA, mix, prog, rand, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Inventor Quote',
  category: 'quote',
  description:
    'Square customer-quote template: a bubblegum quote mark drops on the beat, the quote rises word by word, the key phrase gets a highlighter swipe, then the inventor, their photo and a counting royalty stat land.',
  tags: ['quote', 'testimonial', 'social', 'square', 'customer story'],
};

const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1080, height: 1080, fps: FPS, durationInFrames: T.bars(4) };

export const schema = z.object({
  eyebrow: text().default('Inventor stories · No. 14'),
  quote: textarea().default('I sketched it on a diner napkin. Now it pays my rent.'),
  highlight: text('Highlighted phrase').default('pays my rent'),
  name: text().default('Dana Okafor'),
  role: text().default('Inventor, FoldFlat Colander'),
  avatar: image('Inventor photo (optional)').default(''),
  statPrefix: text('Stat prefix').default('$'),
  statValue: num(0, 100000, 10, 'Stat value').default(3850),
  statSuffix: text('Stat suffix').default('/mo in royalties'),
  brand: text('Brand').default('napkin'),
  background: color().default('#FDF3F8'),
  surface: color('Card').default('#F7DDEB'),
  ink: color('Ink').default('#3A1F4A'),
  accent: color().default('#FF7EB6'),
  accent2: color('Second').default('#8A7BFF'),
  pop: color('Pop').default('#4FD1C5'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  lilac: { background: '#E9E3F5', surface: '#D6CCEC', ink: '#231942', accent: '#F49CBB', accent2: '#5E4AE3', pop: '#2EC4B6' },
  'mid-century': {
    background: '#F4E9D8', surface: '#E6D3B3', ink: '#2E2A24', accent: '#E9B44C', accent2: '#2C7873', pop: '#D96C3D',
    quote: 'Three years of drawings in a drawer. Napkin got one licensed in a month.', highlight: 'licensed in a month', name: 'Marcus Lee', role: 'Inventor, Hinge-Lock Shelf', statValue: 1240,
  },
  gold: { background: '#141216', surface: '#211D24', ink: '#F3EDE2', accent: '#C9A45C', accent2: '#6E6A62', pop: '#E8D9B5', statPrefix: '', statValue: 3, statSuffix: ' licenses signed in 2026' },
};

type P = z.infer<typeof schema>;

const W = 1080;
const QMARK = T.beats(1);
const HL = T.bars(1) + T.beats(1);
const WHO = T.bars(1) + T.beats(3);
const STAT = T.bars(2) + T.beats(1);

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9$]/g, '');

export default function InventorQuote(p: P) {
  const frame = useCurrentFrame();
  const end = video.durationInFrames;
  const dark = parseInt(p.background.slice(1, 3), 16) < 90;
  const words = p.quote.split(/\s+/).filter(Boolean);
  const hl = p.highlight.split(/\s+/).map(norm).filter(Boolean);
  // Find the highlighted phrase as a run of words.
  let hlStart = -1;
  for (let i = 0; hl.length && i <= words.length - hl.length; i++) {
    if (hl.every((h, k) => norm(words[i + k]) === h)) {
      hlStart = i;
      break;
    }
  }
  const size = p.quote.length < 60 ? 104 : p.quote.length < 90 ? 88 : 72;
  const q = prog(frame, QMARK, 22, ease.backOut);
  const who = prog(frame, WHO, 26, ease.out);
  const stat = prog(frame, STAT, 18, ease.backOut);
  const count = Math.round(p.statValue * prog(frame, STAT, 50, ease.outSoft));
  const push = mix(1, 1.04, prog(frame, 0, end, ease.inOutSoft));
  const outro = prog(frame, end - 24, 24, ease.inOut);
  const initials = p.name
    .split(/\s+/)
    .map((w) => w[0] ?? '')
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, color: p.ink, fontFamily: FONTS.familjen }}>
      <Backdrop
        base={p.background}
        frame={frame}
        grid={{ opacity: dark ? 0.08 : 0.16, size: 40, y: -frame * 0.15, color: dark ? '255,255,255' : '58,31,74', fade: 0.95 }}
        lift={dark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.75)'}
        glows={[
          { x: 860, y: 220, size: 900, color: hexA(p.accent, 0.4), opacity: 0.6 + 0.2 * Math.sin(frame / 40) },
          { x: 120, y: 980, size: 900, color: hexA(p.accent2, 0.35), opacity: 0.7 },
        ]}
        grain={0}
        vignette={dark ? 0.45 : 0.1}
      />
      {Array.from({ length: 6 }, (_, i) => {
        const y = (((rand(i * 5.3) * W - frame * (0.35 + rand(i) * 0.4)) % W) + W) % W;
        return (
          <div key={i} style={{ position: 'absolute', left: 620 + rand(i * 7.1) * 380, top: y, width: 50, height: 50, borderRadius: '50%', border: `2px solid ${hexA(p.ink, 0.16)}`, display: 'grid', placeItems: 'center', fontFamily: FONTS.mono, fontSize: 18, color: hexA(p.ink, 0.22) }}>
            {20 + i * 2}
          </div>
        );
      })}
      <Dust frame={frame} width={W} height={W} count={24} color={p.accent} seed={9} opacity={0.35} maxSize={5} />

      <AbsoluteFill style={{ scale: String(push), opacity: 1 - outro }}>
        {/* eyebrow */}
        <div
          style={{
            position: 'absolute',
            left: 80,
            top: 100,
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            fontFamily: FONTS.mono,
            fontWeight: 700,
            fontSize: 28,
            letterSpacing: '0.26em',
            textTransform: 'uppercase',
            opacity: prog(frame, 4, 20),
            translate: `${(1 - prog(frame, 4, 24)) * -20}px 0`,
          }}
        >
          <span style={{ width: 44, height: 4, background: p.accent }} />
          {p.eyebrow}
        </div>

        {/* quote mark: drops on beat 1 */}
        <div style={{ position: 'absolute', left: 70, top: 168, width: 170, height: 130, scale: String(q), rotate: `${mix(-24, -6, q)}deg`, opacity: clamp(q * 2), transformOrigin: '30% 70%' }}>
          <svg viewBox="0 0 170 130" width={170} height={130} style={{ overflow: 'visible' }}>
            {[0, 86].map((x, i) => (
              <g key={i} transform={`translate(${x} 0)`}>
                <path d="M 40 6 C 14 14 2 40 4 70 C 6 100 22 118 42 118 C 62 118 76 104 76 86 C 76 68 62 56 46 56 C 40 56 34 58 30 60 C 32 42 42 30 58 22 Z" fill={p.ink} transform="translate(7 8)" />
                <path d="M 40 6 C 14 14 2 40 4 70 C 6 100 22 118 42 118 C 62 118 76 104 76 86 C 76 68 62 56 46 56 C 40 56 34 58 30 60 C 32 42 42 30 58 22 Z" fill={p.accent} stroke={p.ink} strokeWidth={4} strokeLinejoin="round" />
              </g>
            ))}
          </svg>
        </div>

        {/* the quote */}
        <div style={{ position: 'absolute', left: 80, top: 330, width: 920, display: 'flex', flexWrap: 'wrap', columnGap: size * 0.22, rowGap: size * 0.06 }}>
          {words.map((w, i) => {
            const at = QMARK + 10 + i * 4;
            const t = prog(frame, at, 22, ease.out);
            const isHl = hlStart >= 0 && i >= hlStart && i < hlStart + hl.length;
            const sweep = isHl ? prog(frame, HL + (i - hlStart) * 5, 16, ease.inOutSoft) : 0;
            return (
              <span
                key={i}
                style={{
                  position: 'relative',
                  display: 'inline-block',
                  ...displayFace('anton'),
                  fontSize: size,
                  lineHeight: 1,
                  textTransform: 'uppercase',
                  color: p.ink,
                  opacity: clamp(t * 1.4),
                  translate: `0 ${(1 - t) * 30}px`,
                  filter: t < 1 ? `blur(${(1 - t) * 8}px)` : undefined,
                }}
              >
                {isHl && (
                  <span
                    style={{
                      position: 'absolute',
                      left: -size * 0.08,
                      right: i < hlStart + hl.length - 1 ? -size * 0.26 : -size * 0.1,
                      top: size * 0.18,
                      bottom: size * 0.02,
                      background: p.accent,
                      transformOrigin: '0 50%',
                      scale: `${sweep} 1`,
                      rotate: '-1.5deg',
                      borderRadius: size * 0.06,
                    }}
                  />
                )}
                <span style={{ position: 'relative' }}>{w}</span>
              </span>
            );
          })}
        </div>

        {/* attribution */}
        <div style={{ position: 'absolute', left: 80, top: 770, display: 'flex', alignItems: 'center', gap: 26, opacity: who, translate: `${(1 - who) * -40}px 0` }}>
          <div
            style={{
              width: 112,
              height: 112,
              borderRadius: '50%',
              overflow: 'hidden',
              border: `4px solid ${p.ink}`,
              boxShadow: `6px 7px 0 ${p.ink}`,
              background: p.accent2,
              display: 'grid',
              placeItems: 'center',
              ...displayFace('anton'),
              fontSize: 50,
              color: p.background,
              flexShrink: 0,
            }}
          >
            {p.avatar ? <Img src={p.avatar} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : initials}
          </div>
          <div>
            <div style={{ fontSize: 46, fontWeight: 700, lineHeight: 1.05 }}>{p.name}</div>
            <div style={{ fontFamily: FONTS.mono, fontSize: 26, letterSpacing: '0.08em', marginTop: 8, opacity: 0.85 }}>{p.role}</div>
          </div>
        </div>

        {/* royalty stat, counting up */}
        {frame >= STAT - 2 && (
          <div
            style={{
              position: 'absolute',
              left: 80,
              top: 920,
              display: 'flex',
              alignItems: 'center',
              gap: 16,
              padding: '14px 26px',
              borderRadius: 999,
              background: p.surface,
              border: `4px solid ${p.ink}`,
              boxShadow: `6px 7px 0 ${p.ink}`,
              scale: String(mix(0.5, 1, stat)),
              opacity: clamp(stat * 2),
              transformOrigin: '0 50%',
              whiteSpace: 'nowrap',
            }}
          >
            <span style={{ width: 20, height: 20, borderRadius: '50%', background: p.pop, border: `3px solid ${p.ink}` }} />
            <span style={{ ...displayFace('anton'), fontSize: 46, lineHeight: 1 }}>
              {p.statPrefix}
              {count.toLocaleString('en-US')}
            </span>
            <span style={{ fontSize: 30, fontWeight: 700 }}>{p.statSuffix}</span>
          </div>
        )}

        {/* wordmark */}
        <div style={{ position: 'absolute', right: 80, top: 924, display: 'flex', alignItems: 'baseline', gap: 6, opacity: prog(frame, STAT + 20, 24) }}>
          <span style={{ ...displayFace('anton'), fontSize: 64, lineHeight: 1, letterSpacing: '0.01em', textTransform: 'lowercase' }}>{p.brand}</span>
          <span style={{ width: 14, height: 14, borderRadius: '50%', background: p.accent, border: `3px solid ${p.ink}` }} />
        </div>
        <div style={{ position: 'absolute', left: 70, top: 168, width: 170, height: 130 }}>
          <Glint frame={frame} start={T.bars(3)} dur={40} style={{ position: 'absolute', inset: 0, rotate: '-6deg' }}>
            <svg viewBox="0 0 170 130" width={170} height={130}>
              {[0, 86].map((x, i) => (
                <path key={i} transform={`translate(${x} 0)`} d="M 40 6 C 14 14 2 40 4 70 C 6 100 22 118 42 118 C 62 118 76 104 76 86 C 76 68 62 56 46 56 C 40 56 34 58 30 60 C 32 42 42 30 58 22 Z" fill="#ffffff" />
              ))}
            </svg>
          </Glint>
        </div>
      </AbsoluteFill>
      <FilmOverlay grain={0.05} vignette={0.1} frame={frame} />
    </AbsoluteFill>
  );
}
