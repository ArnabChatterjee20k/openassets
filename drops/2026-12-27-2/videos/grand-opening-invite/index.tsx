import { useMemo } from 'react';
import { AbsoluteFill, Img, useCurrentFrame } from 'remotion';
import { z } from 'zod';
import { color, font, image, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Grain, clamp, displayFace, ease, keys, mix, prog, rand, tempo } from '@/kit';
import { Halftone, Jelly, Lid, Plate, burst, type DishColors } from './dish';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Grand Opening Invite',
  category: 'event',
  description: 'Story invite for an opening night: a shut cloche rattles through a one-word-per-beat tease, the lid blows off and floods the paper with day-glo colour, then the name, date, offer and booking link slam in like bill strips.',
  tags: ['event', 'restaurant', 'grand opening', 'invite', 'story', 'vertical'],
};

// 60 fps at 120 BPM: a beat is 30 frames, a bar 120.
const T = tempo(60, 120);
export const video: VideoConfig = { width: 1080, height: 1920, fps: 60, durationInFrames: T.bars(5) };

export const schema = z.object({
  tease: text('Tease (one word per beat)').default('What\'s under the lid?'),
  eyebrow: text('Occasion').default('Grand opening'),
  name1: text('Name line 1').default('Big'),
  name2: text('Name line 2').default('Spoon'),
  date: text('Date').default('Fri 22 Jan'),
  time: text('Time').default('Doors 6 PM'),
  address: text('Address').default('218 Alder Street'),
  cta: text('Call to action').default('Book: bigspoon.example'),
  offerTop: text('Offer: big (empty to hide)').default('Free jelly'),
  offerSub: text('Offer: small').default('First 100 guests'),
  dishPhoto: image('Dish photo (replaces the jelly)').default(''),
  font: font('Headline font').default('anton'),
  paper: color('Paper').default('#FDF3F8'),
  ink: color('Ink').default('#3A1F4A'),
  fountain1: color('Fountain: top').default('#FF6BAE'),
  fountain2: color('Fountain: middle').default('#B7A8FF'),
  fountain3: color('Fountain: bottom').default('#7FE3D8'),
  tag: color('Offer burst').default('#FFF3A6'),
  jelly: color('Jelly').default('#FF3D93'),
  lid: color('Lid').default('#B9ADFF'),
  trim: color('Plate trim').default('#4FD1C5'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  citrus: { tease: 'Who wants brunch?', eyebrow: 'Now open', name1: 'Pip &', name2: 'Pith', date: 'Sat 6 Feb', time: 'From 9 AM', address: '40 Canal Row', cta: 'Walk right in', offerTop: 'Free juice', offerSub: 'All opening day', paper: '#FFF8E1', ink: '#1C2B1A', fountain1: '#FF7A00', fountain2: '#FFC62E', fountain3: '#8BD450', tag: '#FFFFFF', jelly: '#FF5A1F', lid: '#FFD27A', trim: '#2BB24C' },
  cherry: { tease: 'Guess who\'s back?', eyebrow: 'Reopening night', name1: 'Lucille\'s', name2: 'Diner', date: 'Thu 4 Mar', time: 'From 7 AM', address: '9 Station Road', cta: 'Call 555 0142', offerTop: 'Free pie', offerSub: 'Until it runs out', font: 'bebas', paper: '#FFE8E0', ink: '#2A0A10', fountain1: '#F2334F', fountain2: '#FF8A5C', fountain3: '#FFCF6B', tag: '#FFF6E8', jelly: '#D3122F', lid: '#F5C6AA', trim: '#F7B32B' },
  'supper-club': { tease: 'Eight seats. One night.', eyebrow: 'Chef\'s counter', name1: 'Supper', name2: 'Club', date: 'Wed 10 Feb', time: 'Seated 8 PM', cta: 'Reserve: bigspoon.example', offerTop: '', offerSub: '', paper: '#1E1030', ink: '#1E1030', fountain1: '#B9A5FF', fountain2: '#FF8CC3', fountain3: '#FFC9A3', jelly: '#7A5CFF', lid: '#FFD0E6', trim: '#FFD600' },
};

type P = z.infer<typeof schema>;

const HIT = T.bars(1);
const STRIPS = T.bars(2);
const OFFER = T.bars(3);
const LAST = T.bars(4);
const CLOSE = LAST + T.beats(2.5); // lid lands
const EM: Partial<Record<P['font'], number>> = { anton: 0.455, bebas: 0.41, archivo: 0.74, shoulders: 0.44 };
const fit = (s: string, f: P['font'], w: number, max: number) => Math.min(max, w / (Math.max(1, s.length) * (EM[f] ?? 0.62)));

/** Damped jelly wobble summed over every hit so far. */
const wobble = (frame: number, hits: [number, number][]) =>
  hits.reduce((sum, [at, amp]) => (frame < at ? sum : sum + amp * Math.exp(-(frame - at) / 26) * Math.sin((frame - at) / 4.4)), 0) + Math.sin(frame / 17) * 5;

const W = 1080;
const H = 1920;
const M = 34; // unprinted margin

export default function GrandOpeningInvite(p: P) {
  const frame = useCurrentFrame();
  const c: DishColors = { jelly: p.jelly, lid: p.lid, lining: p.fountain1, plate: '#FFF9FC', trim: p.trim, cherry: '#D9143A' };
  const dark = parseInt(p.paper.slice(1, 3), 16) < 90;
  const quiet = dark ? p.fountain1 : p.ink; // type on bare paper

  // Dish placement: centre stage, then up to make room for the strips.
  const move = prog(frame, STRIPS - 24, 28, ease.inOut);
  const back = prog(frame, CLOSE - 26, 22, ease.in);
  const k = mix(mix(1.24, 1.3, prog(frame, 0, HIT, ease.linear)), 0.92, move);
  const dy = mix(1450, 1246, move);
  const centre = dy - 170 * k;

  // Colour floods out from under the lid, and is sucked back in when it lands.
  const flood = prog(frame, HIT - 2, 26, ease.out) * (1 - prog(frame, CLOSE - 20, 24, ease.inOut));
  const R = flood * 1750;

  const words = p.tease.split(' ').filter(Boolean);
  const step = HIT / Math.max(1, words.length);
  const wi = Math.min(words.length - 1, Math.floor(frame / step));

  const lean = wobble(frame, [[HIT, 74], [STRIPS, 40], [STRIPS + T.beat, 30], [OFFER, 46], [LAST, 56]]);
  const squash = 1 + 0.05 * Math.sin(frame / 5) * Math.exp(-Math.max(0, frame - HIT) / 40) * (frame > HIT ? 1 : 0);

  // Lid: hops on the beat, flies, then drops back at the end.
  const beatT = (frame % T.beat) / T.beat;
  const hop = frame < HIT ? Math.sin(Math.min(1, beatT / 0.55) * Math.PI) * (14 + 26 * (frame / HIT)) : 0;
  const tip = frame < HIT ? Math.sin(Math.min(1, beatT / 0.55) * Math.PI) * (Math.floor(frame / T.beat) % 2 ? 5 : -5) : 0;
  const fly = clamp((frame - HIT) / 34);
  const landed = frame >= CLOSE;
  const lidY = landed ? -12 * Math.exp(-(frame - CLOSE) / 6) * Math.abs(Math.sin((frame - CLOSE) / 4)) : back > 0 ? mix(-1500, 0, back) : -hop - Math.pow(fly, 0.72) * 1750;
  const lidX = back > 0 || landed ? 0 : fly * 380;
  const lidRot = back > 0 || landed ? mix(-14, 0, back) : tip + fly * 118;
  const lidOn = frame < HIT + 36 || back > 0 || landed;

  const shake = [HIT, STRIPS, STRIPS + T.beat, CLOSE].reduce((s, at) => (frame >= at && frame < at + 18 ? s + Math.exp(-(frame - at) / 5) * Math.sin((frame - at) * 1.9) * (at === HIT ? 20 : 11) : s), 0);
  const push = mix(1, 1.035, prog(frame, STRIPS, T.bars(3), ease.linear));

  const slam = (at: number, dur = 11) => prog(frame, at - 4, dur, ease.out);
  const nameSize = Math.min(fit(p.name1, p.font, 900, 325), fit(p.name2, p.font, 900, 325));
  const anyFont = displayFace(p.font);
  const halftone = useMemo(() => <Halftone w={W} h={H} step={30} color={p.fountain1} from={0.95} to={0.1} max={0.6} />, [p.fountain1]);

  const strip = (label: string, at: number, o: { y: number; h: number; bg: string; fg: string; rot: number; from: number; w: number; x: number }) => {
    const t = slam(at, 16);
    if (frame < at - 4) return null;
    const glint = prog(frame, LAST + (at - STRIPS) * 0.5, 34, ease.inOut);
    return (
      <div style={{ position: 'absolute', left: o.x, top: o.y, width: o.w, height: o.h, rotate: `${o.rot * t}deg`, translate: `${(1 - t) * o.from}px 0`, background: o.bg, color: o.fg, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', boxShadow: `10px 12px 0 ${dark ? 'rgba(0,0,0,0.35)' : 'rgba(58,31,74,0.22)'}` }}>
        <div style={{ ...anyFont, fontSize: fit(label, p.font, o.w * 0.88, o.h * 0.8), lineHeight: 1, textTransform: 'uppercase', whiteSpace: 'nowrap', letterSpacing: '0.005em' }}>{label}</div>
        <div style={{ position: 'absolute', top: -40, bottom: -40, width: 120, left: mix(-200, o.w + 120, glint), rotate: '14deg', background: 'rgba(255,255,255,0.4)', mixBlendMode: 'overlay' }} />
      </div>
    );
  };

  const offer = prog(frame, OFFER - 3, 20, ease.backOut);
  const ctaT = prog(frame, OFFER + T.beat - 3, 22, ease.backOut);
  const addr = prog(frame, STRIPS + T.beats(2) - 3, 18, ease.out);
  const eyebrowT = prog(frame, HIT + 12, 18, ease.out);

  return (
    <AbsoluteFill style={{ background: p.paper, color: p.ink, overflow: 'hidden' }}>
      <AbsoluteFill style={{ translate: `${shake * 0.5}px ${shake}px`, scale: String(push) }}>
        {/* Bare stock: only a faint halftone before the lid lifts. */}
        <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }} opacity={0.2}>{halftone}</svg>

        {/* The split fountain, inside a growing circle. */}
        {flood > 0 && (
          <div style={{ position: 'absolute', left: M, top: M, right: M, bottom: M, clipPath: `circle(${R}px at ${W / 2 - M}px ${centre - M}px)`, background: `linear-gradient(${176 + Math.sin(frame / 50) * 6}deg, ${p.fountain1} 6%, ${p.fountain2} ${54 + Math.sin(frame / 38) * 6}%, ${p.fountain3} 96%)` }}>
            <svg width={W - M * 2} height={H - M * 2} viewBox={`${M} ${M} ${W - M * 2} ${H - M * 2}`} style={{ position: 'absolute', inset: 0 }}>
              <g transform={`translate(${W / 2} ${centre}) rotate(${frame * 0.16})`} opacity="0.2">
                {Array.from({ length: 16 }, (_, i) => {
                  const a = (i / 16) * Math.PI * 2;
                  return <path key={i} d={`M0 0L${Math.cos(a) * 1900} ${Math.sin(a) * 1900}L${Math.cos(a + 0.19) * 1900} ${Math.sin(a + 0.19) * 1900}Z`} fill="#FFFFFF" />;
                })}
              </g>
              <g opacity="0.5">{halftone}</g>
              <circle cx={W / 2} cy={centre} r={360 * k + Math.sin(frame / 24) * 10} fill="#FFFFFF" opacity="0.34" />
            </svg>
          </div>
        )}
        {/* Edge of the flood: two rings running ahead of the colour. */}
        <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
          {frame >= HIT - 2 && frame < HIT + 44 &&
            [0, 7].map((d, i) => {
              const t = prog(frame, HIT - 2 + d, 36, ease.out);
              return <circle key={d} cx={W / 2} cy={centre} r={300 + t * 1300} fill="none" stroke={i ? p.trim : p.paper} strokeWidth={mix(46, 2, t)} opacity={1 - t} />;
            })}
        </svg>

        {/* Bar 1: one word per beat */}
        {frame < HIT && (
          <div style={{ position: 'absolute', left: 0, right: 0, top: 150, height: 720, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {words.map((w, i) => {
              if (i !== wi) return null;
              const t = prog(frame, i * step, 9, ease.out);
              return (
                <div key={i} style={{ ...anyFont, fontSize: fit(w, p.font, 830, 640), lineHeight: 1, textTransform: 'uppercase', color: quiet, whiteSpace: 'nowrap', letterSpacing: '-0.01em', scale: String(mix(1.22, 1, t) * mix(1, 1.03, clamp((frame - i * step) / step))), rotate: `${mix(i % 2 ? 5 : -5, i % 2 ? 1.2 : -1.2, t)}deg` }}>
                  {w}
                </div>
              );
            })}
          </div>
        )}

        {/* Name */}
        {frame >= HIT && (
          <div style={{ position: 'absolute', left: 90, right: 90, top: 128 }}>
            <div style={{ fontFamily: FONTS.mono, fontWeight: 700, fontSize: 46, letterSpacing: '0.12em', textTransform: 'uppercase', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 26, opacity: eyebrowT, translate: `${(1 - eyebrowT) * -50}px 0`, color: landed && dark ? quiet : p.ink }}>
              {p.eyebrow}
              <div style={{ flex: 1, height: 7, background: 'currentColor', scale: `${prog(frame, HIT + 16, 30, ease.out)} 1`, transformOrigin: '0 0' }} />
            </div>
            {[p.name1, p.name2].map((l, i) => {
              const t = slam(HIT + 4 + i * 7, 14);
              return (
                <div key={i} style={{ ...anyFont, fontSize: nameSize, lineHeight: 1.03, textTransform: 'uppercase', whiteSpace: 'nowrap', letterSpacing: '-0.012em', marginTop: i ? 0 : 14, opacity: clamp(t * 3), scale: String(mix(1.5, 1, t)), transformOrigin: '0 60%', translate: `0 ${mix(i ? 60 : -60, 0, t)}px`, color: landed && dark ? quiet : p.ink }}>
                  {l}
                </div>
              );
            })}
          </div>
        )}

        {/* Dish */}
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
          <g transform={`translate(${W / 2} ${dy}) scale(${k})`}>
            <Plate c={c} id="gi-p" shadow={p.ink} />
            {/* Only once the lid is clear of it */}
            {frame >= HIT + 2 && !landed && !p.dishPhoto && <Jelly c={c} id="gi-j" lean={lean} squash={squash * mix(0.7, 1, prog(frame, HIT, 14, ease.backOut))} />}
            {/* Drops thrown out by the lid */}
            {frame >= HIT && frame < HIT + 80 &&
              Array.from({ length: 22 }, (_, i) => {
                const u = (frame - HIT) / 60;
                const a = -Math.PI * (0.08 + 0.84 * rand(i * 2.7));
                const v = 520 + rand(i * 5.1) * 520;
                const drag = 1 - Math.exp(-u * 3.2);
                const size = (10 + rand(i * 8.3) * 20) * (1 - clamp((u - 0.7) / 0.6));
                return <circle key={i} cx={Math.cos(a) * v * drag} cy={-160 + Math.sin(a) * v * drag + u * u * 420} r={Math.max(0, size)} fill={[p.jelly, p.trim, p.paper, p.tag][i % 4]} />;
              })}
            {lidOn && (
              <g transform={`translate(${lidX} ${-8 + lidY}) rotate(${lidRot})`}>
                <Lid c={c} id="gi-l" view={fly > 0.12 && !landed && back === 0 ? 0.8 : -1} />
              </g>
            )}
            {/* Steam puffs squeezed out as it lands or hops */}
            {(frame < HIT || (landed && frame < CLOSE + 40)) &&
              [-1, 1].map((s) => {
                const u = landed ? (frame - CLOSE) / 34 : clamp(beatT / 0.8);
                return [0, 1, 2].map((i) => <circle key={`${s}${i}`} cx={s * (262 + u * (70 + i * 46))} cy={6 - i * 22 - u * 36} r={Math.max(0, (24 - i * 5) * Math.sin(Math.PI * clamp(u)))} fill={p.fountain1} opacity={0.55} />);
              })}
          </g>
        </svg>

        {/* Optional photo: served standing on the plate */}
        {p.dishPhoto && frame >= HIT - 4 && !landed && (
          <Img src={p.dishPhoto} style={{ position: 'absolute', left: W / 2 - 235 * k, top: dy - 450 * k, width: 470 * k, height: 470 * k, objectFit: 'cover', borderRadius: '50%', border: `${14 * k}px solid ${p.paper}`, boxShadow: `0 0 0 ${7 * k}px ${p.trim}, 0 26px 50px rgba(30,10,40,0.35)`, scale: String(prog(frame, HIT - 4, 26, ease.backOut) * (1 - back)), rotate: `${lean * 0.09}deg` }} />
        )}

        {/* Bar 3: the bill strips */}
        {strip(p.date, STRIPS, { y: 1336, h: 190, bg: dark ? '#120820' : p.ink, fg: p.fountain1, rot: -2.4, from: -1200, w: 1130, x: -25 })}
        {strip(p.time, STRIPS + T.beat, { y: 1534, h: 132, bg: p.trim, fg: p.ink, rot: 1.6, from: 1200, w: 700, x: 316 })}

        <div style={{ position: 'absolute', left: 90, top: 1682, fontFamily: FONTS.familjen, fontWeight: 700, fontSize: Math.min(58, 1500 / Math.max(1, p.address.length)), lineHeight: 1, letterSpacing: '-0.01em', whiteSpace: 'nowrap', opacity: addr, translate: `0 ${(1 - addr) * 34}px`, color: landed && dark ? quiet : p.ink }}>{p.address}</div>
        <div style={{ position: 'absolute', left: 90, top: 1768, scale: String(ctaT * (1 + 0.025 * Math.sin((frame / T.beat) * Math.PI * 2) * (frame > LAST ? 1 : 0))), transformOrigin: '0 50%', opacity: clamp(ctaT * 2), background: dark ? '#120820' : p.ink, color: p.tag, fontFamily: FONTS.mono, fontWeight: 700, fontSize: Math.min(44, 1360 / Math.max(1, p.cta.length)), lineHeight: 1, padding: '21px 34px', borderRadius: 999, whiteSpace: 'nowrap' }}>{p.cta}</div>

        {/* Offer burst */}
        {p.offerTop && frame >= OFFER - 3 && (
          <div style={{ position: 'absolute', left: 868 - 170, top: 1030 - 170, width: 340, height: 340, scale: String(offer), rotate: `${mix(-70, -10, offer) + Math.sin(frame / 14) * 2.4}deg` }}>
            <svg viewBox="-170 -170 340 340" width={340} height={340} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
              <polygon points={burst(166, 134, 16)} fill={p.ink} transform="translate(9 12)" />
              <polygon points={burst(166, 134, 16)} fill={p.tag} />
            </svg>
            <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', color: p.ink }}>
              <div style={{ ...displayFace('anton'), fontSize: Math.min(88, 440 / Math.max(3, ...p.offerTop.split(' ').map((w) => w.length))), lineHeight: 1.03, textTransform: 'uppercase', maxWidth: 230 }}>{p.offerTop}</div>
              <div style={{ fontFamily: FONTS.familjen, fontWeight: 700, fontSize: 32, lineHeight: 1.02, marginTop: 6, maxWidth: 190}}>{p.offerSub}</div>
            </div>
          </div>
        )}
      </AbsoluteFill>

      {/* Flash on the hit */}
      <AbsoluteFill style={{ background: '#FFFFFF', opacity: keys(frame, [HIT - 3, HIT, HIT + 14], [0, 0.75, 0]) }} />
      <Grain opacity={0.24} frame={frame} />
    </AbsoluteFill>
  );
}
