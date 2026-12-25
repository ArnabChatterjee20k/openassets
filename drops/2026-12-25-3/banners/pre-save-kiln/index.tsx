import type { CSSProperties } from 'react';
import { z } from 'zod';
import { color, font, image, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, BannerSize } from '@/lib/types';
import { Grain, displayFace, hexA, shade } from '@/kit';
import { Cover, Disc, isDark } from './art';

export const meta: AssetMeta = {
  kind: 'banner',
  name: 'Pre-save Kiln',
  description: 'Pre-save banner for a single: the sleeve and its clay record standing on a shelf, with the title, release date and button. Drop in your own cover.',
  tags: ['music', 'single', 'release', 'pre-save', 'vinyl', 'social', 'cover art'],
};

export const schema = z.object({
  artist: text('Artist').default('Marla Teja'),
  title: text('Single title').default('Kiln'),
  label: text('Line above the title').default('The new single'),
  date: text('Release line').default('Out Friday 29 January'),
  body: textarea('Description').default('Nylon strings, clay drums and one take on the roof before the street woke up.'),
  cta: text('Button (empty to hide)').default('Pre-save now'),
  note: text('Handwritten note (empty to hide)').default('also on 7-inch!'),
  cover: image('Your cover (optional)').default(''),
  font: font('Title font').default('fraunces'),
  background: color('Wall').default('#F1E4D3'),
  shelf: color('Shelf').default('#E0C4A4'),
  ink: color('Text').default('#3B1F14'),
  accent: color('Title & button').default('#C8553D'),
  sleeve: color('Sleeve').default('#4F6D58'),
  bars: color('Cover pot').default('#F1E4D3'),
  record: color('Record').default('#C8553D'),
  spot: color('Sun & label').default('#F2A541'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'out-now': {
    label: 'Out everywhere today', date: '3 min 24 s, best played loud', cta: 'Listen now', note: '',
    background: '#C8553D', shelf: '#A83F2A', ink: '#FFF1DF', accent: '#FFF1DF', sleeve: '#F1E4D3', bars: '#C8553D', record: '#3B1F14', spot: '#F2A541',
  },
  'dusk-session': {
    artist: 'Ivo Lanterna', title: 'Low Tide', label: 'Live session', date: 'Sunday 7 February, 8 pm', cta: 'Set a reminder', note: '', body: 'Six songs on the harbour wall, filmed as the lamps came on.', font: 'youngserif',
    background: '#2B1B2E', shelf: '#45293F', ink: '#FFE9D6', accent: '#FF8E5E', sleeve: '#E5487A', bars: '#FFE9D6', record: '#FF8E5E', spot: '#FFD27F',
  },
  matcha: {
    artist: 'Hana & the Ferns', title: 'Slow Steam', date: 'Out Friday 12 March', note: 'on green wax', body: 'A quiet one for the first cup of the day.',
    background: '#EEF1E6', shelf: '#CFD9B9', ink: '#1E2A1A', accent: '#56752D', sleeve: '#C9A227', bars: '#FFF9E6', record: '#6A8D3A', spot: '#E85D3F',
  },
  riso: {
    artist: 'Pocket Choir', title: 'Doorbell', date: 'Out Friday 5 February', note: '', body: 'Two minutes of handclaps and a melody you will not get rid of.', font: 'bricolage',
    background: '#F4EFE6', shelf: '#E3D9C6', ink: '#1F2A6B', accent: '#1F2A6B', sleeve: '#FF48B0', bars: '#FFF6D8', record: '#0078BF', spot: '#FFE800',
  },
};

type P = z.infer<typeof schema> & BannerSize;

export default function PreSaveKiln(p: P) {
  const { width: W, height: H } = p;
  const ratio = W / H;
  const strip = ratio > 3;
  const stacked = ratio < 1.3;

  const pad = stacked ? W * 0.075 : strip ? W * 0.035 : W * 0.055;
  const shelfY = stacked ? H * 0.535 : H * (strip ? 0.88 : 0.845);
  const S = stacked ? W * 0.455 : H * (strip ? 0.76 : 0.655);
  const D = S * 0.94;
  const out = S * 0.55; // how far the record sits to the right of the sleeve's centre
  const sleeveX = stacked ? W * 0.5 - S * 0.76 : W - S * (strip ? 1.62 : 1.43);
  const colW = sleeveX - pad - (strip ? pad : W * 0.035);

  const len = Math.max(4, p.title.length);
  const titleSize = stacked ? Math.min(H * 0.225, (W - pad * 2) / (len * 0.54)) : strip ? Math.min(H * 0.52, (W * 0.33) / (len * 0.56)) : Math.min(H * 0.355, colW / (len * 0.585));
  const u = stacked ? W * 0.0315 : strip ? H * 0.082 : H * 0.0385;

  const titleStyle: CSSProperties = { ...displayFace(p.font), fontSize: titleSize, lineHeight: 0.86, letterSpacing: '-0.045em', color: p.accent, whiteSpace: 'nowrap', marginLeft: -titleSize * 0.035 };
  const onAccent = isDark(p.accent) ? '#FFF6EA' : p.background;
  const button = p.cta && (
    <span style={{ display: 'inline-block', padding: `${u * 0.62}px ${u * 1.25}px`, borderRadius: u * 0.5, background: p.accent, color: onAccent, fontWeight: 800, fontSize: u * 0.98, lineHeight: 1.1, whiteSpace: 'nowrap', boxShadow: `0 ${u * 0.22}px 0 ${shade(p.accent, isDark(p.accent) ? -0.35 : -0.2)}` }}>{p.cta}</span>
  );
  const eyebrow = (
    <div style={{ fontSize: u * 1.08, fontWeight: 500, lineHeight: 1.2 }}>
      <span style={{ fontWeight: 800 }}>{p.artist}</span>
      <span style={{ opacity: 0.45, margin: `0 ${u * 0.45}px` }}>/</span>
      {p.label}
    </div>
  );
  const date = <div style={{ ...displayFace('fraunces', { weight: 600 }), fontSize: u * 1.45, lineHeight: 1.15, letterSpacing: '-0.015em' }}>{p.date}</div>;

  const sleeveTop = shelfY - S;
  const discX = sleeveX + S / 2 + out;
  const sunR = S * (stacked ? 0.62 : 0.72);

  return (
    <div style={{ position: 'relative', width: W, height: H, overflow: 'hidden', background: p.background, color: p.ink, fontFamily: FONTS.outfit }}>
      {/* Plaster wall: a warm pool of window light, then the sun disc behind the record. */}
      <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(ellipse 60% 90% at ${stacked ? 50 : 70}% 30%, ${hexA('#FFFFFF', isDark(p.background) ? 0.08 : 0.5)}, transparent 70%)` }} />
      <div style={{ position: 'absolute', left: discX - sunR * 0.72, top: shelfY - S * 1.12, width: sunR * 2, height: sunR * 2, borderRadius: '50%', background: `linear-gradient(180deg, ${p.spot}, ${hexA(p.spot, 0.55)})` }} />

      {/* Shelf */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: shelfY, bottom: 0, background: `linear-gradient(180deg, ${p.shelf}, ${shade(p.shelf, -0.06)})` }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: shelfY, height: Math.max(2, S * 0.012), background: shade(p.shelf, isDark(p.shelf) ? 0.16 : 0.42) }} />
      {/* Contact shadow, falling toward the viewer's left */}
      <div style={{ position: 'absolute', left: sleeveX - S * 0.12, top: shelfY - S * 0.012, width: S * 1.62, height: S * 0.11, background: `radial-gradient(ellipse 50% 50% at 50% 30%, ${hexA(shade(p.shelf, -0.75), 0.6)}, transparent)` }} />

      {/* Record, then the sleeve it came from */}
      <div style={{ position: 'absolute', left: discX - D / 2, top: shelfY - D, filter: `drop-shadow(${-S * 0.012}px ${S * 0.014}px ${S * 0.02}px ${hexA(shade(p.spot, -0.8), 0.4)})` }}>
        <Disc size={D} clay={p.record} label={p.spot} mark={isDark(p.spot) ? '#FFF6EA' : '#3B1F14'} angle={14} />
      </div>
      <div style={{ position: 'absolute', left: sleeveX, top: sleeveTop, rotate: '-1.6deg', transformOrigin: '0% 100%', filter: `drop-shadow(${S * 0.022}px ${S * 0.008}px ${S * 0.022}px ${hexA('#1A0A06', 0.42)})` }}>
        <Cover size={S} sleeve={p.sleeve} bars={p.bars} spot={p.spot} title={p.title} artist={p.artist} font={p.font} image={p.cover} />
      </div>

      {p.note && !strip && (
        // On the shelf edge under the record; beside the title when the copy lives on the shelf.
        <div style={{ position: 'absolute', right: stacked ? pad : W * 0.03, top: stacked ? shelfY + H * 0.2 : shelfY + (H - shelfY) * 0.5 - u * 0.72, rotate: stacked ? '-6deg' : '-2.5deg', fontFamily: FONTS.caveat, fontWeight: 700, fontSize: u * 1.75, lineHeight: 1, color: p.ink, whiteSpace: 'nowrap' }}>{p.note}</div>
      )}

      {strip ? (
        <div style={{ position: 'absolute', left: pad, top: 0, height: shelfY, display: 'flex', alignItems: 'center', gap: pad * 0.8 }}>
          <div style={titleStyle}>{p.title}</div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: u * 0.55 }}>
            {eyebrow}
            {date}
            <div style={{ marginTop: u * 0.35 }}>{button}</div>
          </div>
        </div>
      ) : stacked ? (
        <div style={{ position: 'absolute', left: pad, right: pad, top: shelfY + H * 0.05, bottom: H * 0.065, display: 'flex', flexDirection: 'column' }}>
          {eyebrow}
          <div style={{ ...titleStyle, marginTop: u * 0.9 }}>{p.title}</div>
          <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: u }}>
            {date}
            {button}
          </div>
        </div>
      ) : (
        <div style={{ position: 'absolute', left: pad, width: colW, top: 0, height: shelfY, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'flex-start' }}>
          {eyebrow}
          <div style={{ ...titleStyle, marginTop: u * 0.9, marginBottom: u * 1.15 }}>{p.title}</div>
          {date}
          <div style={{ fontSize: u * 1.02, lineHeight: 1.4, marginTop: u * 0.5, maxWidth: Math.min(colW, u * 21), opacity: 0.86 }}>{p.body}</div>
          <div style={{ marginTop: u * 1.15 }}>{button}</div>
        </div>
      )}
      <Grain opacity={isDark(p.background) ? 0.18 : 0.26} />
    </div>
  );
}
