import type { CSSProperties } from 'react';
import { AbsoluteFill, Img, useCurrentFrame } from 'remotion';
import { z } from 'zod';
import { color, font, image, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, Dust, FilmOverlay, Glint, Streaks, clamp, ease, hexA, keys, mix, prog, rand, tempo } from '@/kit';
import { Clam, DepthText, Jelly, Kelp, NablaPalette, PixelHeart, Shafts, blend, titleStyle, type SeaColors } from './sea';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Engagement Season Promo',
  category: 'promo',
  description: 'Story-size promo for a wedding invitation service. A clam sinks, lands and opens on a pearl ring, a phone rises out of it with a live invitation, then the discount, code and button land on the beat.',
  tags: ['wedding', 'promo', 'discount', 'engagement', 'story', 'invitation'],
};

const FPS = 60;
const T = tempo(FPS, 120); // beat = 30 frames, bar = 120
export const video: VideoConfig = { width: 1080, height: 1920, fps: FPS, durationInFrames: T.bars(5) };

export const schema = z.object({
  brand: text('Brand').default('Oyster Post'),
  hook: text('Opening question').default('Just engaged?'),
  title: text('Headline').default('You said yes!'),
  pitch: text('Pitch').default('Now tell everyone. One link. Every reply.'),
  offer: text('Offer').default('30% off'),
  offerLine: text('Offer line').default('every invitation'),
  code: text('Promo code').default('SAIDYES'),
  cta: text('Button').default('Make yours'),
  deadline: text('Deadline').default('Ends 31 January'),
  name1: text('Invitation: first name').default('Ines'),
  name2: text('Invitation: second name').default('Oskar'),
  inviteDate: text('Invitation: date').default('12 June 2027'),
  venue: text('Invitation: venue').default('Pier 9 Aquarium'),
  yes: text('Invitation: yes button').default("I'll be there"),
  no: text('Invitation: no button').default("Can't make it"),
  screen: image('Phone screenshot (optional)').default(''),
  font: font('Headline font').default('nabla'),
  background: color('Water').default('#021B26'),
  surface: color('Sea bed').default('#06303F'),
  ink: color('Text').default('#E6FFFA'),
  accent: color('Pearl light').default('#2EF2C4'),
  accent2: color('Shell').default('#1B7FA6'),
  pop: color('Hearts and cushion').default('#FF7A59'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  dusk: { background: '#2B1B2E', surface: '#45293F', ink: '#FFE9D6', accent: '#FFB48A', accent2: '#B0486F', pop: '#FFD27F', hook: 'Date set?', title: 'Tell them all', pitch: 'Pick a design. Send it tonight.', offer: 'Half price', offerLine: 'thank-you cards', code: 'SUNSET', deadline: 'Ends 14 February', name1: 'Priya', name2: 'Tom', inviteDate: '20 Aug 2027', venue: 'Harbour House' },
  'black-tie': { font: 'bodoni', background: '#0D0D0F', surface: '#1F1E22', ink: '#F3EDE2', accent: '#E8D9B5', accent2: '#8A6E3C', pop: '#A83242', offer: '£50 off', offerLine: 'the black-tie suite', code: 'BLACKTIE', cta: 'See the suite', name1: 'Amara', name2: 'Jules', inviteDate: '9 Oct 2027', venue: 'The Oyster Rooms' },
  lilac: { background: '#231942', surface: '#3A2C6B', ink: '#F4EEFF', accent: '#F9B8D4', accent2: '#7C68E8', pop: '#2EC4B6', hook: 'Small wedding?', title: 'Big news', offer: 'Free', offerLine: 'up to 40 guests', code: 'TINYPARTY', deadline: 'No card needed', name1: 'Mei', name2: 'Hana', inviteDate: '4 April 2027', venue: 'Tidepool Garden' },
};

type P = z.infer<typeof schema>;

const W = 1080;
const H = 1920;
const LAND = T.beats(3);
const OPEN = T.bars(1);
const PHONE = T.bars(2);
const TAP = PHONE + T.beats(2);
const OFFER = T.bars(3);
const CTA = T.bars(4);
const END = T.bars(5);

const pulse = (f: number, at: number, fall = 28) => keys(f, [at - 2, at + 2, at + fall], [0, 1, 0], [ease.out, ease.outSoft]);

function lines(s: string, max: number) {
  const out: string[] = [];
  for (const w of s.trim().split(/\s+/)) {
    const last = out[out.length - 1];
    if (last && last.length + 1 + w.length <= max) out[out.length - 1] = `${last} ${w}`;
    else out.push(w);
  }
  return out;
}

/** Stacked title lines, each slamming in from big; leaves with `gone` 0..1. */
function Slam({ rows, at, size, p, frame, gone = 0, glints = [] }: { rows: string[]; at: number; size: (l: string) => number; p: P; frame: number; gone?: number; glints?: number[] }) {
  return (
    <>
      {rows.map((l, i) => {
        const t0 = at + i * 7;
        const s = size(l);
        return (
          <div key={i} style={{ position: 'relative', opacity: clamp(prog(frame, t0, 7)) * (1 - gone), scale: String(mix(1.3, 1, prog(frame, t0, 24, ease.backOut)) * mix(1, 0.8, gone)), marginTop: i ? -s * 0.02 : 0 }}>
            <DepthText font={p.font} size={s} face={p.accent} top={p.ink} side={p.accent2} edge={p.background}>
              {l}
            </DepthText>
            {glints.map((g) => (
              <Glint key={g} frame={frame} start={g + i * 8} dur={42} style={{ position: 'absolute', left: 0, top: 0, ...titleStyle(p.font, s) }}>
                {l}
              </Glint>
            ))}
          </div>
        );
      })}
    </>
  );
}

const PW = 440;
const PH = 880;

/** The invitation on a guest's phone; the reply is tapped on the beat. */
function Phone({ p, frame }: { p: P; frame: number }) {
  const tapped = prog(frame, TAP, 14, ease.backOut);
  const press = pulse(frame, TAP, 16);
  const nameSize = Math.min(60, 350 / (Math.max(p.name1.length, p.name2.length) * 0.86));
  const btn: CSSProperties = { width: PW - 92, height: 82, borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, fontFamily: FONTS.rubikmono, textTransform: 'uppercase', whiteSpace: 'nowrap' };
  const fit = (s: string) => Math.min(26, (PW - 170) / (s.length * 0.86));
  return (
    <div style={{ position: 'absolute', inset: 0, borderRadius: 62, background: blend(p.background, '#000000', 0.4), boxShadow: `inset 0 0 0 3px ${blend(p.accent2, p.ink, 0.35)}, 0 40px 90px ${hexA(p.background, 0.8)}, 0 0 110px ${hexA(p.accent, 0.35)}` }}>
      <div style={{ position: 'absolute', inset: 15, borderRadius: 48, overflow: 'hidden', background: `linear-gradient(180deg, ${blend(p.accent2, p.background, 0.25)} 0%, ${p.surface} 55%, ${p.background} 100%)` }}>
        {p.screen ? (
          <Img src={p.screen} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        ) : (
          <>
            <svg width={PW - 30} height={PH - 30} style={{ position: 'absolute', inset: 0 }}>
              <Jelly x={126} y={150} s={0.86} rot={14} phase={frame / 14} color={p.accent} ink={p.ink} id="ph-a" />
              <Jelly x={286} y={132} s={0.76} rot={-14} phase={frame / 14 + 1} color={p.pop} ink={p.ink} id="ph-b" />
            </svg>
            <div style={{ position: 'absolute', left: 0, right: 0, top: 296, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 15, fontFamily: FONTS.rubikmono, fontSize: nameSize, lineHeight: 1, textTransform: 'uppercase', color: p.ink }}>
              {p.name1}
              <PixelHeart size={46} color={p.pop} shine={p.ink} style={{ scale: String(1 + 0.14 * Math.max(0, Math.sin((frame / T.beat) * Math.PI * 2))) }} />
              {p.name2}
              <span style={{ fontFamily: FONTS.pressstart, fontSize: Math.min(24, 350 / p.inviteDate.length), color: p.accent, marginTop: 20 }}>{p.inviteDate}</span>
              <span style={{ fontFamily: FONTS.pressstart, fontSize: Math.min(20, 350 / p.venue.length), textTransform: 'none' }}>{p.venue}</span>
            </div>
            <div style={{ position: 'absolute', left: 31, bottom: 40, display: 'flex', flexDirection: 'column', gap: 18 }}>
              <div style={{ ...btn, fontSize: fit(p.yes), color: tapped > 0.4 ? p.background : p.ink, background: tapped > 0.4 ? p.accent : hexA(p.ink, 0.1), boxShadow: `inset 0 0 0 4px ${p.accent}, 0 0 ${tapped * 50}px ${hexA(p.accent, 0.7)}`, scale: String(1 - press * 0.08) }}>
                {tapped > 0.4 && <PixelHeart size={30} color={p.pop} shine={p.ink} style={{ scale: String(tapped) }} />}
                {p.yes}
              </div>
              <div style={{ ...btn, fontSize: fit(p.no), color: hexA(p.ink, 0.7), boxShadow: `inset 0 0 0 3px ${hexA(p.ink, 0.25)}`, opacity: 1 - tapped * 0.5 }}>{p.no}</div>
            </div>
          </>
        )}
      </div>
      <div style={{ position: 'absolute', left: PW / 2 - 52, top: 30, width: 104, height: 26, borderRadius: 13, background: blend(p.background, '#000000', 0.5) }} />
    </div>
  );
}

export default function EngagementSeasonPromo(p: P) {
  const frame = useCurrentFrame();
  const c: SeaColors = p;
  const out = prog(frame, END - 30, 30, ease.inOut);
  const toPhone = prog(frame, PHONE - 8, 44, ease.inOut);
  const toOffer = prog(frame, OFFER - 16, 40, ease.inOut);

  // Clam: sinks, thuds, rattles, opens; steps down to make room for what follows.
  const fall = clamp(frame / LAND);
  const sink = fall ** 1.35;
  const x = W / 2 + Math.sin(fall * 7) * 70 * (1 - fall);
  const s = mix(mix(1.95, 2.35, toPhone), 1.36, toOffer);
  const y = mix(-420, 1290, sink) + toPhone * 150 - toOffer * 30;
  const thud = keys(frame, [LAND, LAND + 5, LAND + 14, LAND + 24], [0, 1, -0.35, 0], ease.inOutSoft);
  const rattle = frame > LAND + 12 && frame < OPEN ? Math.sin(frame * 1.9) * mix(0.6, 2.6, prog(frame, LAND + 12, 18, ease.in)) : 0;
  const open = prog(frame, OPEN, 30, ease.backOut);
  const tilt = Math.sin(fall * 8) * 16 * (1 - fall) + rattle;
  const glow = frame < OPEN ? 0 : 0.85 + 0.15 * Math.sin(frame / 15);
  const leak = prog(frame, LAND + 10, 20, ease.in) * (1 - open) * 0.95;

  const flash = pulse(frame, OPEN, 34);
  const flash2 = pulse(frame, OFFER, 30);
  const hit = Math.max(pulse(frame, LAND, 16) * 0.9, pulse(frame, OPEN, 14), pulse(frame, OFFER, 14));
  const shake = `${Math.sin(frame * 2.3) * 11 * hit}px ${Math.cos(frame * 2.9) * 13 * hit}px`;

  // Phone: up out of the cushion, hovers, then ducks back in.
  const cushion = y + 58 * s;
  const rise = prog(frame, PHONE, 40, ease.out) * (1 - prog(frame, OFFER - 22, 22, ease.in));
  const ring = 1 - prog(frame, PHONE - 14, 16, ease.in) + prog(frame, OFFER, 26, ease.backOut);

  const title = lines(p.title, 8);
  const titleSize = Math.min(930 / (Math.max(...title.map((l) => l.length)) * (p.font === 'nabla' ? 0.62 : 0.72)), 430 / title.length, 250);
  const offer = lines(p.offer, 5);
  const offerSize = (l: string) => Math.min(960 / (l.length * (p.font === 'nabla' ? 0.64 : 0.72)), offer.length > 1 ? 324 : 430);
  const pitch = p.pitch.split(/(?<=[.!?])\s+/).flatMap((sentence) => lines(sentence, 19)); // break after sentences first
  const pitchSize = Math.min(62, 940 / (Math.max(...pitch.map((l) => l.length)) * 0.86));
  const bed = 1610;
  const centre: CSSProperties = { position: 'absolute', left: 0, width: W, display: 'flex', flexDirection: 'column', alignItems: 'center' };

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, color: p.ink }}>
      <NablaPalette />
      <Backdrop
        base={p.background}
        frame={frame}
        grid={false}
        grain={0}
        vignette={0}
        lift={hexA(p.accent2, 0.14)}
        glows={[
          { x: W / 2, y: y - 120, size: 1900, color: hexA(p.accent, 0.42), opacity: open * glow },
          { x: W * 0.3, y: 0, size: 1500, color: hexA(p.accent2, 0.5), opacity: 0.75 },
        ]}
      />
      <AbsoluteFill style={{ opacity: 1 - out, translate: shake, scale: String(1 + out * 0.05) }}>
        <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
          <defs>
            <linearGradient id="ep-bed" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={blend(p.surface, p.accent2, 0.35)} />
              <stop offset="1" stopColor={blend(p.surface, p.background, 0.7)} />
            </linearGradient>
            <radialGradient id="ep-pool">
              <stop offset="0" stopColor={p.accent} stopOpacity="0.8" />
              <stop offset="1" stopColor={p.accent} stopOpacity="0" />
            </radialGradient>
          </defs>
          <Shafts w={W} h={H} color={p.accent2} phase={frame / 80} opacity={0.6} />
          {Array.from({ length: 9 }, (_, i) => (
            <Kelp key={i} x={40 + i * 126} y={bed + 30} h={300 + rand(i * 7.1) * 330 - Math.max(0, 170 - Math.abs(i - 4) * 90)} color={blend(p.surface, p.background, 0.25)} phase={frame / 46} k={i * 1.9} />
          ))}
          <path d={`M0,${bed + 10} C240,${bed - 46} 420,${bed + 34} 640,${bed - 6} S960,${bed - 40} ${W},${bed + 6} V${H} H0 Z`} fill="url(#ep-bed)" />
          <ellipse cx={W / 2} cy={bed + 70} rx={620} ry={150} fill="url(#ep-pool)" opacity={open * glow * 0.6} />
          <Kelp x={64} y={bed + 190} h={640} color={blend(p.surface, p.accent2, 0.3)} phase={frame / 40} k={0.7} />
          <Kelp x={1010} y={bed + 210} h={560} color={blend(p.surface, p.accent2, 0.3)} phase={frame / 40} k={2.4} />
          <Kelp x={940} y={bed + 240} h={360} color={blend(p.surface, p.accent2, 0.22)} phase={frame / 40} k={3.6} />
          <ellipse cx={x} cy={Math.max(bed - 10, y + 156 * s)} rx={215 * s * mix(0.3, 1, sink)} ry={26 * s} fill={blend(p.background, '#000000', 0.4)} opacity={0.65 * sink ** 5} />
        </svg>
        <Dust frame={frame} width={W} height={H} count={64} color={p.accent} seed={3} opacity={0.42} speed={1.8} maxSize={6} />

        <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
          {/* Bubbles streaming up behind the falling shell. */}
          {frame < OPEN + 40 &&
            Array.from({ length: 34 }, (_, i) => {
              const born = (i / 34) * LAND;
              const age = frame - born;
              if (age < 0) return null;
              const u = clamp(born / LAND);
              const bx = W / 2 + Math.sin(u * 7) * 70 * (1 - u) + (rand(i * 3.3) - 0.5) * 420 + Math.sin(age / 9 + i) * 10;
              const by = mix(-420, 1290, u ** 1.35) - 60 - age * (3.5 + rand(i) * 4);
              const r = 5 + rand(i * 5.9) * 15;
              return <circle key={i} cx={bx} cy={by} r={r} fill={hexA(p.accent, 0.12)} stroke={p.accent} strokeWidth="3" opacity={clamp(1 - age / 100) * 0.9} />;
            })}
          <Clam x={x} y={y + 30 * thud} s={s} sy={1 - thud * 0.13} open={open} glow={glow} ring={clamp(ring)} leak={leak} tilt={tilt} c={c} />
          {/* Sand kicked up on landing. */}
          {frame >= LAND &&
            frame < LAND + 60 &&
            Array.from({ length: 22 }, (_, i) => {
              const t = prog(frame, LAND, 40 + rand(i * 2.1) * 20);
              const side = i % 2 ? 1 : -1;
              return <circle key={i} cx={W / 2 + side * (250 + t * (130 + rand(i * 7) * 210))} cy={bed + 6 - Math.sin(t * Math.PI * 0.75) * (30 + rand(i * 3) * 120)} r={mix(26, 5, t) * (0.4 + rand(i))} fill={blend(p.surface, p.accent2, 0.55)} opacity={(1 - t) * 0.75} />;
            })}
          {[OPEN, OPEN + 7, OFFER].map((at, i) => {
            const t = prog(frame, at, 62);
            const cy = i === 2 ? 620 : y - 130;
            return frame >= at && <circle key={i} cx={W / 2} cy={cy} r={(i === 2 ? 470 : 380) + t * 800} fill="none" stroke={i === 1 ? p.ink : p.accent} strokeWidth={mix(11, 1, t)} opacity={(1 - t) * 0.6} />;
          })}
        </svg>
        <Streaks frame={frame} start={OPEN} dur={46} direction="out" count={150} width={W} height={H} cy={y - 130} seed={6} color={p.accent} highlight={p.ink} />
        <Streaks frame={frame} start={OFFER} dur={44} direction="out" count={130} width={W} height={H} cy={620} seed={9} color={p.accent} highlight={p.pop} />

        {/* Phone, clipped at the cushion so it really comes out of the shell. */}
        {rise > 0.002 && (
          <div style={{ position: 'absolute', left: 0, top: 0, width: W, height: cushion, overflow: 'hidden' }}>
            <div style={{ position: 'absolute', left: W / 2 - PW / 2, top: cushion - (PH + 26) * rise + Math.sin(frame / 24) * 7, width: PW, height: PH, rotate: `${Math.sin(frame / 36) * 1.3}deg` }}>
              <Phone p={p} frame={frame} />
            </div>
          </div>
        )}
        {rise > 0.002 && <div style={{ position: 'absolute', left: W / 2 - 270, top: cushion - 34, width: 540, height: 62, borderRadius: '50%', background: `radial-gradient(ellipse, ${hexA(p.ink, 0.95)} 0%, ${hexA(p.accent, 0.55)} 40%, transparent 70%)`, opacity: clamp(rise * 1.6) }} />}

        {/* Hearts: from the yes button, then from the offer. */}
        {[TAP, OFFER, CTA + T.beats(2)].flatMap((at0, g) =>
          Array.from({ length: 13 }, (_, i) => {
            const at = at0 + (i % 4) * 3;
            const t = prog(frame, at, 84, ease.outSoft);
            if (frame < at || t >= 1) return null;
            const a = (i / 13) * Math.PI * 2 + rand(i + g * 20) * 0.5;
            const d = (g === 0 ? 260 : 500) + t * (190 + rand(i * 3.7 + g) * 200);
            return (
              <div key={`${g}-${i}`} style={{ position: 'absolute', left: W / 2 + Math.cos(a) * d - 24, top: (g === 0 ? cushion - 240 : 620) + Math.sin(a) * d * 0.9 - t * 90 - 20, opacity: clamp((1 - t) * 2.6), scale: String(prog(frame, at, 14, ease.backOut)), rotate: `${(rand(i * 9) - 0.5) * 40}deg` }}>
                <PixelHeart size={34 + rand(i * 5.1) * 38} color={i % 4 ? p.pop : p.accent} shine={p.ink} />
              </div>
            );
          }),
        )}

        {/* ── Copy ── */}
        <div style={{ ...centre, top: 150, flexDirection: 'row', justifyContent: 'center', gap: 20, fontFamily: FONTS.rubikmono, fontSize: Math.min(42, 800 / (p.brand.length * 0.86)), lineHeight: 1, textTransform: 'uppercase', opacity: prog(frame, 6, 24) }}>
          <span style={{ width: 36, height: 36, borderRadius: '50%', background: `radial-gradient(circle at 35% 32%, #FFFFFF, ${p.accent} 75%)`, boxShadow: `0 0 26px ${p.accent}` }} />
          {p.brand}
        </div>

        <div style={{ ...centre, top: 420, fontFamily: FONTS.rubikmono, fontSize: Math.min(92, 940 / (p.hook.length * 0.86)), lineHeight: 1.05, textTransform: 'uppercase', whiteSpace: 'nowrap', opacity: clamp(prog(frame, T.beats(2) - 4, 14) * 1.4) * (1 - prog(frame, OPEN - 4, 8, ease.in)), translate: `0 ${mix(-60, 0, prog(frame, T.beats(2) - 4, 26))}px` }}>{p.hook}</div>

        {frame >= OPEN && frame < PHONE + 30 && (
          <div style={{ ...centre, top: 300, translate: `0 ${-90 * prog(frame, PHONE - 6, 20, ease.in)}px` }}>
            <Slam rows={title} at={OPEN + 3} size={() => titleSize} p={p} frame={frame} gone={prog(frame, PHONE - 6, 20, ease.in)} glints={[OPEN + T.beats(2)]} />
          </div>
        )}

        {frame >= PHONE && frame < OFFER + 10 && (
          <div style={{ ...centre, top: 280, fontFamily: FONTS.rubikmono, fontSize: pitchSize, lineHeight: 1.24, textTransform: 'uppercase', opacity: 1 - prog(frame, OFFER - 18, 16, ease.in) }}>
            {pitch.map((l, r) => (
              <div key={r} style={{ display: 'flex', gap: pitchSize * 0.68, whiteSpace: 'nowrap' }}>
                {l.split(' ').map((w, i) => {
                  const t = prog(frame, PHONE + 10 + r * 14 + i * 5, 24);
                  return (
                    <span key={i} style={{ opacity: clamp(t * 1.5), translate: `0 ${(1 - t) * 36}px`, filter: t < 1 ? `blur(${(1 - t) * 8}px)` : undefined }}>
                      {w}
                    </span>
                  );
                })}
              </div>
            ))}
          </div>
        )}

        {frame >= OFFER && (
          <div style={{ ...centre, top: 232, height: 730, justifyContent: 'center' }}>
            <Slam rows={offer} at={OFFER} size={offerSize} p={p} frame={frame} glints={[OFFER + T.beats(3), CTA + T.beats(2)]} />
            <div style={{ fontFamily: FONTS.rubikmono, fontSize: Math.min(56, 920 / (p.offerLine.length * 0.86)), lineHeight: 1, textTransform: 'uppercase', whiteSpace: 'nowrap', marginTop: 34, opacity: prog(frame, OFFER + T.beat, 16), translate: `0 ${mix(34, 0, prog(frame, OFFER + T.beat, 26))}px` }}>{p.offerLine}</div>
          </div>
        )}

        {/* Code, button and deadline, one per beat, over the glow of the shell. */}
        {frame >= OFFER + T.beats(2) && (
          <div style={{ ...centre, top: 980 }}>
            {p.code && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 26, padding: '26px 38px', border: `6px dashed ${p.accent}`, borderRadius: 22, background: hexA(p.background, 0.82), fontFamily: FONTS.pressstart, whiteSpace: 'nowrap', scale: String(prog(frame, OFFER + T.beats(2), 26, ease.backOut)) }}>
                <span style={{ fontSize: 28 }}>CODE</span>
                <span style={{ fontSize: Math.min(54, 560 / p.code.length), color: p.accent }}>{p.code}</span>
              </div>
            )}
          </div>
        )}
        {frame >= CTA && (
          <div style={{ ...centre, top: 1660 }}>
            <div style={{ padding: '36px 58px', borderRadius: 26, background: p.accent, color: p.background, fontFamily: FONTS.rubikmono, fontSize: Math.min(58, 720 / (p.cta.length * 0.86)), lineHeight: 1, textTransform: 'uppercase', whiteSpace: 'nowrap', boxShadow: `0 14px 0 ${blend(p.accent, p.background, 0.55)}, 0 0 90px ${hexA(p.accent, 0.5)}`, scale: String(prog(frame, CTA, 26, ease.backOut) * (1 + 0.025 * Math.sin(((frame - CTA) / T.beat) * Math.PI))) }}>{p.cta}</div>
          </div>
        )}
        {frame >= CTA && p.deadline && (
          <div style={{ ...centre, top: 1822, fontFamily: FONTS.pressstart, fontSize: Math.min(32, 900 / p.deadline.length), lineHeight: 1, whiteSpace: 'nowrap', opacity: prog(frame, CTA + T.beat, 18), translate: `0 ${mix(24, 0, prog(frame, CTA + T.beat, 24))}px` }}>{p.deadline}</div>
        )}
      </AbsoluteFill>

      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% ${((y - 130) / H) * 100}%, ${hexA(p.ink, flash)} 0%, ${hexA(p.accent, flash * 0.6)} 24%, transparent 62%)`, mixBlendMode: 'screen' }} />
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 33%, ${hexA(p.ink, flash2 * 0.9)} 0%, ${hexA(p.accent, flash2 * 0.55)} 24%, transparent 60%)`, mixBlendMode: 'screen' }} />
      <FilmOverlay grain={0.06} vignette={0.42} frame={frame} />
    </AbsoluteFill>
  );
}
