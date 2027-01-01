import { useMemo } from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, font, image, text } from '@/lib/params';
import { FONTS, type FontKey } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { clamp, displayFace, ease, hexA, keys, mix, prog, tempo } from '@/kit';
import { BLINKER, Brackets, Shot, StampArt, ditherPath, type Inks, type Stamp } from './art';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Two-Sheet Tuesday',
  category: 'promo',
  description: 'Story promo for a two-for-one offer: a live viewfinder counts down, four flashes fill a sticker sheet, the sheet doubles on the downbeat, then the price and dates stamp in.',
  tags: ['promo', 'two for one', 'offer', 'story', 'vertical', 'photo booth', 'countdown'],
};

const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1080, height: 1920, fps: FPS, durationInFrames: T.bars(5) };

export const schema = z.object({
  eyebrow: text('Eyebrow').default('Blinked photo stickers'),
  line1: text('Headline, row 1').default('Two sheets,'),
  line2: text('Headline, row 2').default('one price'),
  price: text('Price').default('£8'),
  was: text('Old price (empty to hide)').default('£16'),
  when: text('When').default('Tuesdays in January'),
  dates: text('Dates (comma separated, up to 5)').default('5, 12, 19, 26'),
  place: text('Where').default('Unit 9, Crown Arcade'),
  url: text('Link').default('blinked.example'),
  calls: text('What the booth says (4, comma separated)').default('Get in!, Again!, Closer!, One more!'),
  blinkTag: text('Blink label').default('Blinked!'),
  photo: image('Your photo (shots 1 and 3)').default(''),
  font: font('Headline font').default('vt323'),
  background: color('Background').default('#FDF3F8'),
  surface: color('Blink shot').default('#F7DDEB'),
  textColor: color('Text').default('#3A1F4A'),
  accent: color('Accent').default('#FF6FAE'),
  accent2: color('Second accent').default('#8A7BFF'),
  pop: color('Viewfinder').default('#4FD1C5'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'student-night': {
    line1: 'Students', line2: 'half price', price: '£4', was: '£8', when: 'Wednesdays in term time', dates: '13, 20, 27', place: 'Bring your card',
    background: '#190A2B', surface: '#4A2A73', textColor: '#FFEFFA', accent: '#FF5CA8', accent2: '#9B7BFF', pop: '#5CF2DE',
  },
  'galentines': {
    eyebrow: 'Blinked, February', line1: 'Bring her,', line2: 'pay once', when: 'Galentine’s weekend', dates: '12, 13, 14',
    background: '#FFEDE1', surface: '#FFD3C2', textColor: '#3D0E2A', accent: '#FF4F6D', accent2: '#9A4FD6', pop: '#FFB627',
  },
  citrus: { background: '#FFF8E1', surface: '#FFE9A8', textColor: '#4A2412', accent: '#FF8A1F', accent2: '#FF5C96', pop: '#4CC36A' },
};

type P = z.infer<typeof schema>;

const ADVANCE: Partial<Record<FontKey, number>> = { vt323: 0.405, pressstart: 1, silkscreen: 0.8, mono: 0.6, spacemono: 0.61, majormono: 0.62, anton: 0.48, bebas: 0.42, shoulders: 0.45, unbounded: 0.78, dela: 0.85, rubikmono: 0.86, bungee: 0.74, climate: 1, nabla: 0.7, archivo: 0.68 };
const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 120;
};

// ---- timing -------------------------------------------------------------------
// Bar 1: 3, 2, 1, flash. Bar 2: a shot on beats 2, 3 and 4. Bar 3: the print.
const FLASH = [T.beats(3), T.beats(5), T.beats(6), T.beats(7)];
const PRINT = T.bars(2);
const DATES = T.bars(3);
const CLOSE = T.bars(4);

// ---- layout -------------------------------------------------------------------
const W = 1080;
const H = 1920;
const VIEW = { x: 90, y: 250, s: 900 }; // live viewfinder
const TRAY_Y = 1230; // where the four shots collect
const TRAY = 205;
const SHEET = 560;
const CELL = 20;

export default function TwoSheetTuesday(p: P) {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const dark = isDark(p.background);
  const c: Inks = { ink: dark ? '#3A1F4A' : p.textColor, accent: p.accent, accent2: p.accent2, pop: p.pop, surface: p.surface };
  const shadow = dark ? '#05000F' : p.textColor;

  const taken = FLASH.filter((f) => frame >= f).length;
  const flash = Math.max(...FLASH.map((f) => keys(frame, [f - 1, f + 2, f + 16], [0, 1, 0], [ease.out, ease.outSoft])), 0);
  const print = prog(frame, PRINT, 34, ease.out);
  const split = prog(frame, PRINT + T.beat, 30, ease.backOut);
  const hit = keys(frame, [PRINT - 2, PRINT + 2, PRINT + 24], [0, 1, 0], [ease.out, ease.outSoft]);
  const end = keys(frame, [durationInFrames - 9, durationInFrames - 1], [0, 1], ease.in);

  // Two layers of dither: the glow behind the subject swells on every flash.
  const pulse = Math.round((flash * 0.16 + hit * 0.25 + 0.03 * Math.sin(frame / 22)) * 24) / 24;
  const glow = useMemo(() => {
    const field = (k: number) => (u: number, v: number) => Math.min(k + pulse - Math.hypot((u - 0.5) * 1.15, (v - 0.3) * 1.5) / 0.62, (0.5 - v) / 0.34); // flat colour behind the copy
    return [ditherPath(W / CELL, H / CELL, field(1.16)), ditherPath(W / CELL, H / CELL, field(0.84))];
  }, [pulse]);

  // ---- act 1: viewfinder
  const viewIn = prog(frame, -10, 26, ease.out);
  const viewOut = prog(frame, FLASH[3] + 8, 22, ease.in);
  const live = Math.min(taken, 3);
  const since = frame - (FLASH[taken - 1] ?? -99);
  const count = frame < T.beat ? '3' : frame < T.beats(2) ? '2' : '1';
  const countAt = Math.floor(frame / T.beat) * T.beat;
  const shake = flash * 7 * Math.sin(frame * 2.3);

  // ---- act 2: sheets
  const sheetH = SHEET * 1.13;
  const bob = Math.sin(frame / 34) * 8;
  const sheetAt = (side: -1 | 1) => ({
    left: W / 2 - SHEET / 2 + side * split * 175,
    top: mix(-sheetH - 260, 215, print) + bob * side * split + (side < 0 ? split * 16 : 0),
    rotate: `${mix(0, side * 7, split) + Math.sin(frame / 48 + side) * 0.8}deg`,
  });

  const rows = [p.line1, p.line2].filter(Boolean);
  const head = Math.min(940 / (Math.max(...rows.map((r) => r.length), 4) * (ADVANCE[p.font] ?? 0.58)), 250);
  const face = displayFace(p.font);
  const dates = p.dates.split(',').map((d) => d.trim()).filter(Boolean).slice(0, 5);
  const calls = p.calls.split(',').map((s) => s.trim());
  const textY = 950;
  // The price sits beside row 2 if there is room, otherwise over the sheet's corner.
  const row2 = (rows[1] ?? '').length * head * (ADVANCE[p.font] ?? 0.58);
  const priceY = row2 < 690 ? textY + 30 + head * 0.84 : textY - 205;
  const priceIn = prog(frame, PRINT + T.beats(3), 18, ease.backOut);

  const Sheet = ({ side }: { side: -1 | 1 }) => {
    const pad = SHEET * 0.045;
    const s = (SHEET - pad * 3) / 2;
    return (
      <div style={{ position: 'absolute', width: SHEET, height: sheetH, background: '#FFFDFE', borderRadius: 12, boxShadow: `0 10px 24px ${hexA(shadow, 0.16)}, 0 36px 80px ${hexA(shadow, 0.28)}`, ...sheetAt(side) }}>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} style={{ position: 'absolute', left: pad + (i % 2) * (s + pad), top: pad + Math.floor(i / 2) * (s + pad), width: s, height: s, borderRadius: 8, overflow: 'hidden' }}>
            <Shot n={i} c={c} photo={i % 2 === 0 && p.photo ? p.photo : undefined} />
          </div>
        ))}
        <div style={{ position: 'absolute', left: pad, right: pad, bottom: pad * 0.75, display: 'flex', justifyContent: side > 0 ? 'flex-end' : 'flex-start', fontFamily: FONTS.silkscreen, fontSize: 24, lineHeight: 1, color: '#3A1F4A' }}>{p.url}</div>
      </div>
    );
  };

  return (
    <AbsoluteFill style={{ background: p.background, color: p.textColor, fontFamily: FONTS.mono, overflow: 'hidden' }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 50% at 50% 78%, ${dark ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.9)'}, transparent 75%)` }} />
      <svg viewBox={`0 0 ${W / CELL} ${H / CELL}`} width={W} height={H} style={{ position: 'absolute', inset: 0 }} shapeRendering="crispEdges">
        <path d={glow[0]} fill={p.accent} opacity={dark ? 0.5 : 0.48} />
        <path d={glow[1]} fill={p.accent2} opacity={dark ? 0.85 : 0.72} />
      </svg>

      {/* ── Act 1: the live viewfinder ── */}
      {viewOut < 1 && (
        <>
          <div
            style={{
              position: 'absolute',
              left: VIEW.x,
              top: VIEW.y,
              width: VIEW.s,
              height: VIEW.s,
              padding: 26,
              background: '#FFFDFE',
              borderRadius: 26,
              boxShadow: `0 40px 90px ${hexA(shadow, 0.3)}`,
              scale: String(mix(0.94, 1, viewIn) * (1 + flash * 0.025)),
              translate: `${shake}px ${-viewOut * 1500}px`,
              rotate: `${viewOut * -8}deg`,
            }}
          >
            <div style={{ width: '100%', height: '100%', borderRadius: 12, overflow: 'hidden' }}>
              <Shot n={live} c={c} photo={live % 2 === 0 && p.photo ? p.photo : undefined} sway={frame / 14} stamps={0} />
            </div>
            <div style={{ position: 'absolute', inset: 64 }}>
              <Brackets color="#FFFDFE" weight={1.3} arm={0.1} />
            </div>
            <div style={{ position: 'absolute', left: 84, top: 84, display: 'flex', alignItems: 'center', gap: 14, fontFamily: FONTS.silkscreen, fontSize: 32, lineHeight: 1, color: '#FFFDFE', background: hexA('#3A1F4A', 0.82), padding: '12px 16px 14px' }}>
              <span style={{ width: 20, height: 20, background: p.accent, opacity: frame % 30 < 18 ? 1 : 0.25 }} />
              {`Shot ${Math.min(live + 1, 4)} / 4`}
            </div>
            {/* Countdown on the first shot only; then the beat takes over */}
            {taken === 0 && (
              <div style={{ position: 'absolute', right: 84, top: 40, fontFamily: FONTS.vt323, fontSize: 330, lineHeight: 1, color: '#FFFDFE', textShadow: `12px 12px 0 ${c.ink}`, scale: String(mix(1.5, 1, prog(frame, countAt, 10, ease.out))), opacity: clamp(prog(frame, countAt, 5) * 1.2) }}>{count}</div>
            )}
          </div>

          {/* The four shots drop into a row below */}
          {[0, 1, 2, 3].map((i) => {
            const at = FLASH[i];
            const gap = (900 - TRAY * 4) / 3;
            const x = 90 + i * (TRAY + gap);
            const t = prog(frame, at + 2, 20, ease.out);
            const placed = frame >= at + 2;
            return (
              <div key={i} style={{ position: 'absolute', left: x, top: TRAY_Y, width: TRAY, height: TRAY, translate: `0 ${viewOut * -1700}px`, opacity: clamp(prog(frame, 6 + i * 4, 16)) }}>
                <div style={{ position: 'absolute', inset: 0, border: `5px dashed ${hexA(p.textColor, 0.35)}`, borderRadius: 14 }} />
                {placed && (
                  <div style={{ position: 'absolute', inset: -4, padding: 11, background: '#FFFDFE', borderRadius: 18, boxShadow: `0 14px 30px ${hexA(shadow, 0.26)}`, scale: String(mix(3.6, 1, t)), translate: `${mix(W / 2 - x - TRAY / 2, 0, t)}px ${mix(VIEW.y + 450 - TRAY_Y - TRAY / 2, 0, t)}px`, rotate: `${mix(0, [-4, 3, -2, 5][i], t)}deg` }}>
                    <div style={{ width: '100%', height: '100%', borderRadius: 10, overflow: 'hidden' }}>
                      <Shot n={i} c={c} photo={i % 2 === 0 && p.photo ? p.photo : undefined} stamps={prog(frame, at + 16, 14) * 2} />
                    </div>
                    {i === 3 && (
                      <div style={{ position: 'absolute', left: TRAY * BLINKER.x - 52, top: TRAY * BLINKER.y - 46, width: 104, height: 104, scale: String(mix(1.8, 1, prog(frame, at + 12, 12))), opacity: prog(frame, at + 12, 6) }}>
                        <Brackets color={p.pop} weight={9} />
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
          <div style={{ position: 'absolute', left: 0, width: W, top: TRAY_Y + 290, textAlign: 'center', fontFamily: FONTS.vt323, fontSize: 170, lineHeight: 1, translate: `0 ${viewOut * -1900}px` }}>
            {taken < 4 && <span style={{ display: 'inline-block', whiteSpace: 'nowrap', scale: String(mix(1.3, 1, prog(taken ? since : frame - 4, 0, 11, ease.out))), opacity: taken ? 1 : prog(frame, 4, 8) }}>{calls[taken] ?? ''}</span>}
            {taken === 4 && p.blinkTag && (
              <span style={{ display: 'inline-block', background: p.pop, color: '#2B1638', padding: '6px 40px 18px', boxShadow: '14px 14px 0 #2B1638', scale: String(mix(1.35, 1, prog(frame, FLASH[3] + 4, 12, ease.backOut))), rotate: '-3deg' }}>{p.blinkTag}</span>
            )}
          </div>
        </>
      )}

      {/* ── Act 2: one sheet prints, then it is two ── */}
      {frame >= PRINT - 4 && (
        <>
          <Sheet side={-1} />
          <Sheet side={1} />
          {/* Stamps thrown out when the sheets split */}
          <svg style={{ position: 'absolute', inset: 0, overflow: 'visible' }} width={W} height={H}>
            {(['heart', 'star', 'spark', 'crown'] as Stamp[]).map((k, i) => {
              const t = prog(frame, PRINT + T.beat + i * 2, 46, ease.out);
              // They settle in the clear air above the sheets, never on a face.
              const [tx, ty] = [[112, 178], [968, 128], [350, 108], [700, 116]][i];
              const x = mix(W / 2, tx, t);
              const y = mix(420, ty, t);
              return t > 0 ? (
                <g key={i} transform={`translate(${x} ${y + Math.sin(frame / 20 + i * 1.7) * 9}) rotate(${Math.sin(frame / 26 + i) * 14 + (1 - t) * 160}) scale(${t})`}>
                  <StampArt kind={k} size={[104, 104, 84, 96][i]} fill={[p.accent, p.accent2, p.pop][i % 3]} />
                </g>
              ) : null;
            })}
          </svg>

          {/* Headline lands with the split */}
          <div style={{ position: 'absolute', left: 70, width: 940, top: textY }}>
            <div style={{ fontFamily: FONTS.silkscreen, fontSize: 36, lineHeight: 1, display: 'flex', alignItems: 'center', gap: 18, opacity: prog(frame, PRINT + 14, 16) }}>
              <span style={{ width: 24, height: 24, background: p.accent }} />
              {p.eyebrow}
            </div>
            {rows.map((r, i) => {
              const at = PRINT + T.beat * (i + 1);
              const n = Math.ceil(prog(frame, at, 20, ease.linear) * r.length);
              return (
                <div key={i} style={{ ...face, fontSize: head, lineHeight: p.font === 'vt323' ? 0.78 : 1.05, whiteSpace: 'nowrap', marginTop: i ? 0 : 14 }}>
                  {r.slice(0, n)}
                  {frame >= at && frame < at + 26 && <span style={{ display: 'inline-block', width: head * 0.34, height: head * 0.56, background: p.accent, marginLeft: 6 }} />}
                  <span style={{ opacity: 0 }}>{r.slice(n)}</span>
                </div>
              );
            })}
          </div>

          {/* Price ticket slams on beat 4 */}
          {priceIn > 0 && (
            <div style={{ position: 'absolute', right: 56, top: priceY, width: 262, height: 262, scale: String(mix(1.7, 1, priceIn)), opacity: clamp(priceIn * 2), rotate: `${8 + Math.sin(frame / 30) * 2.5}deg` }}>
              <svg viewBox="-50 -50 100 100" width="100%" height="100%" style={{ position: 'absolute', overflow: 'visible' }}>
                <path d={burst(50, 43)} fill={c.ink} transform="translate(4 5)" />
                <path d={burst(50, 43)} fill={p.accent} />
              </svg>
              <div style={{ position: 'absolute', inset: 0, display: 'grid', placeContent: 'center', justifyItems: 'center', color: '#2B1638', fontFamily: FONTS.vt323, lineHeight: 0.8 }}>
                {p.was && <span style={{ fontSize: 62, textDecoration: 'line-through', textDecorationThickness: 6 }}>{p.was}</span>}
                <span style={{ fontSize: p.price.length > 3 ? 96 : 146 }}>{p.price}</span>
              </div>
            </div>
          )}

          {/* Dates stamp in on the beat, like calendar squares */}
          <div style={{ position: 'absolute', left: 70, width: 940, top: textY + 74 + head * 0.78 * rows.length + 52 }}>
            <div style={{ fontSize: 50, fontWeight: 700, lineHeight: 1.1, opacity: prog(frame, DATES - 14, 16), translate: `0 ${mix(24, 0, prog(frame, DATES - 14, 20))}px` }}>{p.when}</div>
            <div style={{ display: 'flex', gap: 24, marginTop: 30 }}>
              {dates.map((d, i) => {
                const at = DATES + i * T.beat;
                const t = prog(frame, at, 14, ease.backOut);
                const wobble = keys(frame, [CLOSE + i * 5, CLOSE + i * 5 + 8, CLOSE + i * 5 + 22], [0, -16, 0], ease.outSoft);
                return (
                  <div key={i} style={{ width: 168, height: 168, background: [p.accent2, p.accent, p.pop, p.accent2, p.accent][i], boxShadow: `10px 10px 0 ${dark ? '#05000F' : c.ink}`, color: '#2B1638', display: 'grid', placeItems: 'center', fontFamily: FONTS.vt323, fontSize: d.length > 2 ? 90 : 150, lineHeight: 0.8, scale: String(mix(1.6, 1, t)), opacity: clamp(t * 2), translate: `0 ${wobble}px` }}>{d}</div>
                );
              })}
            </div>
          </div>

          {/* Where: a solid bar that wipes across in bar 5 */}
          <div style={{ position: 'absolute', left: 0, bottom: 0, width: W, height: 190, background: dark ? '#FFEFFA' : c.ink, color: dark ? '#2B1638' : '#FFFDFE', clipPath: `inset(0 ${100 - prog(frame, CLOSE - 20, 26, ease.inOut) * 100}% 0 0)`, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 70px' }}>
            <div style={{ fontSize: 48, fontWeight: 700, lineHeight: 1.15, whiteSpace: 'nowrap' }}>{p.place}</div>
            <div style={{ fontFamily: FONTS.silkscreen, fontSize: 40, lineHeight: 1.2, color: dark ? '#7A2B8A' : p.accent }}>{p.url}</div>
            <div style={{ position: 'absolute', right: 76, top: 62, width: 66, height: 66, opacity: frame % 60 < 36 ? 1 : 0, background: p.accent }} />
          </div>
        </>
      )}

      {/* Flash: blown-out white from the lens, never a flat cut */}
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 34%, ${hexA('#FFFDFE', Math.max(flash * 0.95, hit * 0.8))} 0%, ${hexA('#FFFDFE', Math.max(flash * 0.7, hit * 0.5))} 45%, ${hexA('#FFFDFE', flash * 0.35)} 100%)` }} />
      <AbsoluteFill style={{ background: hexA('#FFFDFE', end * 0.96) }} />
    </AbsoluteFill>
  );
}

/** Scalloped price burst as a path around the origin. */
function burst(R: number, r: number) {
  const n = 14;
  let d = '';
  for (let i = 0; i < n * 2; i++) {
    const a = (i / (n * 2)) * Math.PI * 2;
    const k = i % 2 ? r : R;
    d += `${i ? 'L' : 'M'}${(Math.cos(a) * k).toFixed(2)} ${(Math.sin(a) * k).toFixed(2)}`;
  }
  return d + 'Z';
}
