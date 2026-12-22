import type { CSSProperties } from 'react';
import { z } from 'zod';
import { color, font, image, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, BannerSize } from '@/lib/types';
import { FilmOverlay, displayFace, hexA } from '@/kit';

export const meta: AssetMeta = {
  kind: 'banner',
  name: "Who's Out This Week",
  description: "Riso-print banner for Overlap: a bold headline beside a team week card where teammates' time-off bars overprint in pink and blue, with a birthday dot and an \"all in\" footer.",
  tags: ['hero', 'social', 'calendar', 'team', 'time off', 'riso'],
};

export const schema = z.object({
  eyebrow: text().default('monday digest · week 52'),
  headline: text('Headline').default('See who’s out'),
  headline2: text('Headline, 2nd line').default('before you book.'),
  body: textarea().default('Time off, sick days, birthdays and time zones for your whole team, posted to Slack every Monday.'),
  cta: text('Button (empty to hide)').default('Add to Slack — free'),
  person1: text('Teammate 1').default('Priya R.'),
  note1: text('Teammate 1 note').default('lisbon'),
  person2: text('Teammate 2').default('Marcus O.'),
  note2: text('Teammate 2 note').default('offsite'),
  person3: text('Teammate 3').default('Jun W.'),
  note3: text('Teammate 3 note').default('parental leave'),
  person4: text('Teammate 4').default('Ana S.'),
  font: font('Headline font').default('syne'),
  background: color('Paper').default('#F4EFE6'),
  ink: color('Ink').default('#1F2A6B'),
  accent: color('Ink A (pink)').default('#FF48B0'),
  accent2: color('Ink B (blue)').default('#0078BF'),
  pop: color('Pop').default('#FFE800'),
  logo: image('Logo (optional)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  bauhaus: { background: '#F2EBDD', ink: '#111111', accent: '#D9381E', accent2: '#1D4E9E', pop: '#F2B90F', font: 'archivo' },
  memphis: { background: '#FFF6E9', ink: '#1A1A2E', accent: '#FF6F91', accent2: '#00B3A4', pop: '#FFC93C' },
  holidays: { eyebrow: 'holiday cover · 22 dec – 2 jan', headline: 'Half the team', headline2: 'is on a beach.', body: 'Know who’s covering what before the inbox fills up.', cta: 'Plan holiday cover' },
  blueprint: { background: '#0F3B8C', ink: '#EAF2FF', accent: '#FF48B0', accent2: '#7FB2FF', pop: '#FFDD00', font: 'bricolage' },
  minimal: { body: '', cta: '', eyebrow: 'overlap' },
};

type P = z.infer<typeof schema> & BannerSize;

const DAYS = ['mon 22', 'tue 23', 'wed 24', 'thu 25', 'fri 26'];

/** One time-off bar on the card: column span, which ink, and a note. */
interface Bar {
  row: number;
  from: number;
  to: number;
  ink: 'a' | 'b';
  note: string;
}

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 120;
};

/** Halftone dot texture, like a riso screen. */
const halftone = (c: string, size: number, a = 0.35): CSSProperties => ({
  backgroundImage: `radial-gradient(circle, ${hexA(c, a)} ${size * 0.28}px, transparent ${size * 0.32}px)`,
  backgroundSize: `${size}px ${size}px`,
});

function WeekCard({ x, y, w, rows, p }: { x: number; y: number; w: number; rows: number; p: P }) {
  const s = w / 640; // card type scale
  const dark = isDark(p.background);
  const paper = dark ? '#F4EFE6' : p.background;
  const inkOnCard = dark ? '#1F2A6B' : p.ink;
  const pad = 22 * s;
  const nameW = 150 * s;
  const head = 46 * s;
  const rowH = 70 * s;
  const colW = (w - pad * 2 - nameW) / 5;
  const h = pad * 2 + head + rows * rowH + 52 * s;
  const people = [p.person1, p.person2, p.person3, p.person4];
  const bars: Bar[] = [
    { row: 0, from: 2, to: 4, ink: 'a', note: p.note1 },
    { row: 1, from: 0, to: 1, ink: 'b', note: p.note2 },
    { row: 2, from: 1, to: 3, ink: 'b', note: p.note3 },
    { row: 3, from: 0, to: 0, ink: 'a', note: 'sick' },
  ].filter((b) => b.row < rows) as Bar[];
  const border = Math.max(2, 3 * s);
  const label: CSSProperties = { fontFamily: FONTS.majormono, color: inkOnCard, whiteSpace: 'nowrap' };
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h }}>
      {/* hard offset shadow in ink, like a misregistered second pass */}
      <div style={{ position: 'absolute', inset: 0, translate: `${12 * s}px ${12 * s}px`, borderRadius: 22 * s, background: inkOnCard }} />
      <div style={{ position: 'absolute', inset: 0, borderRadius: 22 * s, background: paper, border: `${border}px solid ${inkOnCard}`, overflow: 'hidden' }}>
        {/* day headers */}
        {DAYS.map((d, i) => (
          <div key={d} style={{ ...label, position: 'absolute', left: pad + nameW + i * colW, width: colW, top: pad, height: head, display: 'grid', placeItems: 'center', fontSize: 15 * s, letterSpacing: '0.04em', background: i === 2 ? hexA(p.pop, 0.9) : undefined, borderRadius: 10 * s }}>
            {d}
          </div>
        ))}
        {/* column rules */}
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} style={{ position: 'absolute', left: pad + nameW + i * colW, top: pad + head, width: 1, height: rows * rowH, background: hexA(inkOnCard, 0.15) }} />
        ))}
        {/* rows: avatar + name */}
        {Array.from({ length: rows }, (_, r) => {
          const cy = pad + head + r * rowH + rowH / 2;
          const inks = [p.accent, p.accent2, p.pop, p.accent2];
          return (
            <div key={r}>
              <div style={{ position: 'absolute', left: pad, right: pad, top: pad + head + r * rowH, height: 1, background: hexA(inkOnCard, 0.15) }} />
              <div style={{ position: 'absolute', left: pad, top: cy - 17 * s, width: 34 * s, height: 34 * s, borderRadius: '50%', background: inks[r], mixBlendMode: 'multiply', ...halftone(inkOnCard, 6 * s, 0.25) }} />
              <div style={{ position: 'absolute', left: pad + 6 * s, top: cy - 17 * s, width: 34 * s, height: 34 * s, borderRadius: '50%', border: `${border * 0.8}px solid ${inkOnCard}` }} />
              <div style={{ position: 'absolute', left: pad + 50 * s, top: cy - 11 * s, fontFamily: FONTS.bricolage, fontWeight: 600, fontSize: 19 * s, color: inkOnCard, whiteSpace: 'nowrap' }}>{people[r]}</div>
            </div>
          );
        })}
        {/* time-off bars, multiplied like two riso drums */}
        {bars.map((b, i) => {
          const left = pad + nameW + b.from * colW + 6 * s;
          const width = (b.to - b.from + 1) * colW - 12 * s;
          const top = pad + head + b.row * rowH + 14 * s;
          const c = b.ink === 'a' ? p.accent : p.accent2;
          return (
            <div key={i}>
              <div style={{ position: 'absolute', left: left + 5 * s, top: top + 4 * s, width, height: rowH - 28 * s, borderRadius: 999, background: c, opacity: 0.55, mixBlendMode: 'multiply' }} />
              <div style={{ position: 'absolute', left, top, width, height: rowH - 28 * s, borderRadius: 999, background: c, mixBlendMode: 'multiply', display: 'flex', alignItems: 'center', paddingLeft: 14 * s, boxSizing: 'border-box', overflow: 'hidden' }}>
                <span style={{ fontFamily: FONTS.bricolage, fontWeight: 800, fontSize: 17 * s, color: '#FFFFFF', whiteSpace: 'nowrap' }}>{b.note}</span>
              </div>
            </div>
          );
        })}
        {/* birthday dot on Friday for teammate 2 */}
        {rows > 1 && (
          <div style={{ position: 'absolute', left: pad + nameW + 4.5 * colW - 16 * s, top: pad + head + 1 * rowH + rowH / 2 - 16 * s, width: 32 * s, height: 32 * s, borderRadius: '50%', background: p.pop, border: `${border * 0.8}px solid ${inkOnCard}`, display: 'grid', placeItems: 'center' }}>
            <div style={{ width: 6 * s, height: 12 * s, background: inkOnCard, borderRadius: 3 * s }} />
          </div>
        )}
        {/* footer: when everyone's in */}
        <div style={{ ...label, position: 'absolute', left: pad, bottom: pad * 0.8, fontSize: 15 * s, display: 'flex', alignItems: 'center', gap: 10 * s }}>
          <span style={{ width: 12 * s, height: 12 * s, borderRadius: '50%', background: p.accent2 }} />
          all in: mon · tue 10:00–14:00
        </div>
        <div style={{ ...label, position: 'absolute', right: pad, bottom: pad * 0.8, fontSize: 15 * s }}>{rows} of 12 shown</div>
      </div>
    </div>
  );
}

export default function WhosOutThisWeek(p: P) {
  const { width: W, height: H } = p;
  const stacked = W / H < 1.3;
  const strip = W / H > 3;
  const dark = isDark(p.background);

  // Card geometry first; copy fills what's left.
  const rows = strip ? 3 : 4;
  const cardH = (w: number) => (w / 640) * (44 + 46 + rows * 70 + 52);
  let cw: number;
  let cx: number;
  let cy: number;
  if (stacked) {
    cw = Math.min(W * 0.78, (H * 0.46) / cardH(1));
    cx = (W - cw) / 2;
    cy = H * 0.07;
  } else {
    cw = Math.min(W * (strip ? 0.34 : 0.4), (H * 0.78) / cardH(1));
    cx = W - cw - Math.max(W * 0.05, H * 0.08);
    cy = (H - cardH(cw)) / 2;
  }
  const ch = cardH(cw);

  const pad = stacked ? W * 0.08 : Math.max(W * 0.055, H * 0.1);
  const colW = stacked ? W - pad * 2 : cx - pad * 2;
  const longest = Math.max(p.headline.length, p.headline2.length, 8);
  // Syne widens a lot at 800: ~0.72em per character.
  const perChar = p.font === 'syne' || p.font === 'unbounded' ? 0.74 : 0.56;
  const head = Math.min(stacked ? W * 0.095 : H * (strip ? 0.16 : 0.12), colW / (longest * perChar));
  const small = Math.max(stacked ? W * 0.028 : Math.min(H * (strip ? 0.05 : 0.032), colW * 0.035), 13);

  return (
    <div style={{ width: W, height: H, position: 'relative', overflow: 'hidden', background: p.background, color: p.ink, fontFamily: FONTS.bricolage }}>
      {/* paper tooth */}
      <div style={{ position: 'absolute', inset: 0, ...halftone(p.ink, Math.max(10, H / 40), dark ? 0.12 : 0.07) }} />
      {/* riso overprint shapes behind the card: pink disc × blue slab */}
      <div style={{ position: 'absolute', left: cx + cw * 0.55, top: cy - ch * 0.28, width: ch * 0.9, height: ch * 0.9, borderRadius: '50%', background: p.accent, mixBlendMode: dark ? 'screen' : 'multiply', opacity: 0.95 }} />
      <div style={{ position: 'absolute', left: cx - cw * 0.12, top: cy + ch * (stacked ? 0.3 : 0.52), width: cw * 0.6, height: ch * (stacked ? 0.72 : 0.7), borderRadius: ch * 0.06, background: p.accent2, mixBlendMode: dark ? 'screen' : 'multiply', rotate: '-6deg', ...halftone('#000000', 8, 0) }} />
      <div style={{ position: 'absolute', left: cx + cw * 0.48, top: cy + ch * 0.62, width: ch * 0.5, height: ch * 0.5, borderRadius: '50%', background: p.accent, mixBlendMode: dark ? 'screen' : 'multiply', opacity: 0.9 }} />

      <WeekCard x={cx} y={cy} w={cw} rows={rows} p={p} />

      {/* copy */}
      <div
        style={{
          position: 'absolute',
          left: pad,
          width: colW,
          ...(stacked ? { top: cy + ch + H * 0.06, textAlign: 'center' as const } : { top: 0, bottom: 0, display: 'flex', flexDirection: 'column' as const, justifyContent: 'center' }),
        }}
      >
        {p.logo && <img src={p.logo} alt="" style={{ height: small * 2.2, marginBottom: small, objectFit: 'contain', alignSelf: stacked ? 'center' : 'flex-start' }} />}
        <div style={{ fontFamily: FONTS.majormono, fontSize: small * 1.0, fontWeight: 400, letterSpacing: '0.08em', color: p.ink, display: 'flex', alignItems: 'center', gap: small * 0.5, justifyContent: stacked ? 'center' : 'flex-start' }}>
          <span style={{ width: small * 0.6, height: small * 0.6, borderRadius: '50%', background: p.accent, boxShadow: `${small * 0.2}px ${small * 0.1}px 0 ${p.accent2}` }} />
          {p.eyebrow}
        </div>
        <div style={{ ...displayFace(p.font), fontSize: head, lineHeight: 0.98, letterSpacing: '-0.035em', marginTop: small * 0.7, color: p.ink }}>
          <div style={{ whiteSpace: 'nowrap' }}>{p.headline}</div>
          <div style={{ whiteSpace: 'nowrap', position: 'relative', display: 'inline-block' }}>
            {/* misregistered pink pass under the second line */}
            <span style={{ position: 'absolute', left: head * 0.05, top: head * 0.04, color: p.accent2 }}>{p.headline2}</span>
            <span style={{ position: 'relative', color: p.accent }}>{p.headline2}</span>
          </div>
        </div>
        {!strip && p.body && <div style={{ fontSize: small * 1.05, lineHeight: 1.42, marginTop: small * 0.8, maxWidth: stacked ? colW : colW * 0.9, marginInline: stacked ? 'auto' : undefined, color: p.ink, opacity: 0.85 }}>{p.body}</div>}
        {p.cta && (
          <div style={{ display: 'flex', justifyContent: stacked ? 'center' : 'flex-start', marginTop: small * (strip ? 0.7 : 1.3) }}>
            <span
              style={{
                padding: `${small * 0.6}px ${small * 1.2}px`,
                borderRadius: 999,
                fontWeight: 800,
                fontSize: small * 0.95,
                color: dark ? '#1F2A6B' : p.background,
                background: dark ? p.pop : p.ink,
                boxShadow: `${small * 0.25}px ${small * 0.25}px 0 ${p.accent}`,
                whiteSpace: 'nowrap',
              }}
            >
              {p.cta} →
            </span>
          </div>
        )}
      </div>
      <FilmOverlay grain={0.06} vignette={dark ? 0.35 : 0.05} />
    </div>
  );
}
