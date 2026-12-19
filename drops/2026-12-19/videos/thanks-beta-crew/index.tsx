import type { CSSProperties } from 'react';
import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, image, num, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { FilmOverlay, WordsIn, clamp, ease, hexA, keys, mix, prog, rand, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Thanks, Beta Crew',
  category: 'thank-you',
  description:
    'Square thank-you post for beta users: deploy logs tick a counter up, THANK YOU stamps in off-register with riso sparks on the downbeat, then the message, the signer and a promo-code chip with a glint.',
  tags: ['thank you', 'community', 'beta', 'milestone', 'square', 'riso', 'terminal'],
};

const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1080, height: 1080, fps: FPS, durationInFrames: T.bars(4) };

export const schema = z.object({
  log1: text('Log line 1').default('$ punt stats --beta'),
  log2: text('Log line 2').default('› 1,312 testers · 6 regions'),
  log3: text('Log line 3').default('› 0 Dockerfiles written'),
  deploys: num(0, 999999, 1, 'Counter value').default(10482),
  counterLabel: text('Counter label').default('deploys shipped'),
  title: text('Big word').default('THANK YOU'),
  message: textarea().default('to every beta tester who punted a binary to prod with us.'),
  signer: text('Signed').default('— Ines & the Punt crew'),
  avatar: image('Avatar or logo (optional)').default(''),
  code: text('Promo code (empty to hide)').default('BETA50'),
  codeNote: text('Code note').default('50% off for a year'),
  paper: color('Paper').default('#F4EFE6'),
  ink: color('Ink').default('#1F2A6B'),
  accent: color('Fluoro pink').default('#FF48B0'),
  accent2: color('Riso blue').default('#0078BF'),
  pop: color('Yellow').default('#FFE800'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'ink night': { paper: '#1F2A6B', ink: '#F4EFE6', accent: '#FF48B0', accent2: '#4FC3FF', pop: '#FFE800' },
  terracotta: { paper: '#F1E4D3', ink: '#3B1F14', accent: '#C8553D', accent2: '#4F6D58', pop: '#F2A541' },
  'open source': {
    log1: '$ git log --author=community',
    log2: '› 214 contributors · 1,906 PRs',
    log3: '› 38 new targets incl. riscv64',
    deploys: 1906,
    counterLabel: 'pull requests merged',
    title: 'THANKS, OSS',
    message: 'for every patch, issue and late-night review on punt-cli.',
    signer: '— the maintainers',
    code: '',
  },
};

type P = z.infer<typeof schema>;

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 120;
};

/** Four-point riso spark that pops out from the title and spins down. */
function Spark({ x, y, s, c, rot, ink }: { x: number; y: number; s: number; c: string; rot: number; ink: string }) {
  return (
    <svg viewBox="-50 -50 100 100" style={{ position: 'absolute', left: x - s / 2, top: y - s / 2, width: s, height: s, rotate: `${rot}deg`, overflow: 'visible' }}>
      <path d="M0 -48 C6 -10 10 -6 48 0 C10 6 6 10 0 48 C-6 10 -10 6 -48 0 C-10 -6 -6 -10 0 -48 Z" fill={c} stroke={ink} strokeWidth="5" strokeLinejoin="round" />
    </svg>
  );
}

export default function ThanksBetaCrew(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const end = video.durationInFrames;
  const dark = isDark(p.paper);
  const blend: CSSProperties['mixBlendMode'] = dark ? 'screen' : 'multiply';

  const HIT = T.bars(1);
  const MSG = T.bars(2);
  const CODE = T.bars(3);
  const OUT = end - 36;

  // Bar 1: terminal with lines on beats, counter rolling up.
  const termOut = prog(frame, HIT - 14, 18, ease.in);
  const count = Math.round(p.deploys * prog(frame, 20, T.bars(1) - 30, ease.outSoft));
  const lines = [p.log1, p.log2, p.log3];

  // Bar 2: the stamp.
  const stamp = prog(frame, HIT - 2, 16, ease.backOut);
  const settle = prog(frame, HIT, 30, ease.out);
  const spread = mix(46, 6, settle) + Math.sin(frame / 12) * 1.2 * settle;
  const kick = keys(frame, [HIT - 1, HIT + 2, HIT + 16], [0, 1, 0], [ease.out, ease.outSoft]);
  const shake = kick * 10;
  const words = p.title.split(' ');
  const longest = Math.max(...words.map((w) => w.length), 3);
  const TITLE = Math.round(Math.min(236, 900 / (longest * 0.41)));
  const titleTop = 196;
  const titleH = words.length * TITLE * 0.82;

  const codeIn = prog(frame, CODE, 22, ease.backOut);
  const glint = mix(-30, 130, prog(frame, CODE + T.beats(2), 44, ease.inOut));
  const exit = prog(frame, OUT, 36, ease.inOut);
  const push = mix(1, 1.035, prog(frame, 0, end, ease.inOutSoft));
  const cursorOn = Math.floor(frame / 15) % 2 === 0;

  const termStyle: CSSProperties = { fontFamily: FONTS.mono, fontSize: 44, lineHeight: 1.45, whiteSpace: 'nowrap' };

  return (
    <AbsoluteFill style={{ background: p.paper, color: p.ink, overflow: 'hidden' }}>
      {/* paper grain grid + halftone corners that breathe */}
      <AbsoluteFill style={{ backgroundImage: `radial-gradient(circle, ${hexA(p.ink, dark ? 0.16 : 0.1)} 1.5px, transparent 2px)`, backgroundSize: '30px 30px', backgroundPosition: `0 ${-frame * 0.12}px` }} />
      {[
        { x: W * 0.95, y: H * 0.05, c: p.accent, r: 420 },
        { x: W * 0.02, y: H * 1.0, c: p.accent2, r: 460 },
      ].map((b, i) => {
        const r = b.r * (1 + Math.sin(frame / 45 + i * 2) * 0.05);
        const mask = 'radial-gradient(circle, black 0%, rgba(0,0,0,0.5) 45%, transparent 70%)';
        return (
          <div key={i} style={{ position: 'absolute', left: b.x - r, top: b.y - r, width: r * 2, height: r * 2, backgroundImage: `radial-gradient(circle, ${b.c} 6px, transparent 7px)`, backgroundSize: '20px 20px', maskImage: mask, WebkitMaskImage: mask, opacity: dark ? 0.5 : 0.65, mixBlendMode: blend }} />
        );
      })}

      <AbsoluteFill style={{ scale: String(push * mix(1, 0.94, exit)), opacity: 1 - exit, translate: `${(rand(frame) - 0.5) * shake}px ${(rand(frame + 3) - 0.5) * shake}px` }}>
        {/* Bar 1: terminal + counter */}
        {frame < HIT + 6 && (
          <div style={{ position: 'absolute', left: 100, top: 300, width: W - 200, opacity: 1 - termOut, translate: `0 ${mix(0, -140, termOut)}px`, filter: termOut > 0 ? `blur(${termOut * 10}px)` : undefined }}>
            <div style={{ position: 'absolute', inset: 0, translate: '16px 16px', background: p.accent, mixBlendMode: blend }} />
            <div style={{ position: 'relative', background: dark ? hexA('#000000', 0.25) : p.paper, border: `5px solid ${p.ink}`, padding: '26px 34px', opacity: prog(frame, 0, 14), scale: String(mix(0.96, 1, prog(frame, 0, 24))) }}>
              {lines.map((l, i) => {
                const t = prog(frame, 8 + i * T.beat * 0.75, 16, ease.out);
                return (
                  <div key={i} style={{ ...termStyle, fontWeight: i === 0 ? 700 : 400, opacity: t, translate: `${mix(-24, 0, t)}px 0`, overflow: 'hidden' }}>
                    {l.startsWith('$') ? (
                      <>
                        <span style={{ color: p.accent }}>$</span>
                        {l.slice(1)}
                      </>
                    ) : (
                      l
                    )}
                  </div>
                );
              })}
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 22, marginTop: 18, borderTop: `4px dashed ${hexA(p.ink, 0.4)}`, paddingTop: 14 }}>
                <span style={{ fontFamily: FONTS.vt323, fontSize: 170, lineHeight: 0.9, color: p.ink, background: p.pop, padding: '0 14px', fontVariantNumeric: 'tabular-nums' }}>{count.toLocaleString('en-US')}</span>
                <span style={{ width: 22, height: 70, background: p.ink, opacity: cursorOn ? 1 : 0, alignSelf: 'center' }} />
              </div>
              <div style={{ fontFamily: FONTS.silkscreen, fontSize: 34, letterSpacing: '0.16em', marginTop: 10, textTransform: 'uppercase' }}>{p.counterLabel}</div>
            </div>
          </div>
        )}

        {/* Bar 2: the stamp, with sparks thrown out on the hit */}
        {frame >= HIT - 2 && (
          <>
            {Array.from({ length: 9 }, (_, i) => {
              const a = (i / 9) * Math.PI * 2 + rand(i) * 0.5;
              const t = prog(frame, HIT + (i % 3) * 2, 46, ease.out);
              const dist = mix(80, 330 + rand(i + 4) * 160, t);
              const size = mix(10, 46 + rand(i + 8) * 34, Math.min(1, t * 2)) * (1 - prog(frame, HIT + 90 + i * 6, 40, ease.in) * 0.55);
              return (
                <Spark key={i} x={W / 2 + Math.cos(a) * dist * 1.25} y={titleTop + titleH / 2 + Math.sin(a) * dist * 0.75} s={size} c={[p.pop, p.accent, p.accent2][i % 3]} rot={frame * (i % 2 ? 1.2 : -1.2) + i * 40} ink={p.ink} />
              );
            })}
            <div
              style={{
                position: 'absolute',
                left: 0,
                width: W,
                top: titleTop,
                textAlign: 'center',
                fontFamily: FONTS.vt323,
                fontSize: TITLE,
                lineHeight: 0.82,
                letterSpacing: '-0.01em',
                opacity: clamp(stamp * 3),
                scale: String(mix(1.35, 1, stamp)),
                rotate: `${mix(-6, -2, settle)}deg`,
              }}
            >
              {words.map((w, i) => (
                <div key={i} style={{ position: 'relative', whiteSpace: 'nowrap' }}>
                  <div style={{ position: 'absolute', inset: 0, color: p.accent2, translate: `${-spread}px ${spread * 0.5}px`, mixBlendMode: blend }}>{w}</div>
                  <div style={{ position: 'absolute', inset: 0, color: p.accent, translate: `${spread * 0.8}px ${-spread * 0.6}px`, mixBlendMode: blend }}>{w}</div>
                  <div style={{ position: 'relative', color: p.ink }}>{w}</div>
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      color: p.pop,
                      maskImage: `linear-gradient(105deg, transparent ${glint - 8}%, black ${glint}%, transparent ${glint + 8}%)`,
                      WebkitMaskImage: `linear-gradient(105deg, transparent ${glint - 8}%, black ${glint}%, transparent ${glint + 8}%)`,
                    }}
                  >
                    {w}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* Bar 3: message + signer */}
        <WordsIn
          text={p.message}
          frame={frame}
          start={MSG}
          stagger={4}
          style={{ position: 'absolute', left: 110, width: W - 220, top: titleTop + titleH + 50, justifyContent: 'center', textAlign: 'center', fontFamily: FONTS.mono, fontWeight: 700, fontSize: 46, lineHeight: 1.3, color: p.ink }}
        />
        <div
          style={{
            position: 'absolute',
            left: 0,
            width: W,
            top: titleTop + titleH + 196,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: 20,
            opacity: prog(frame, MSG + T.beats(2), 20),
            translate: `0 ${mix(20, 0, prog(frame, MSG + T.beats(2), 30))}px`,
          }}
        >
          {p.avatar && (
            <div style={{ width: 84, height: 84, borderRadius: '50%', overflow: 'hidden', border: `4px solid ${p.ink}`, boxShadow: `6px 6px 0 ${p.accent}`, background: p.paper }}>
              <Img src={p.avatar} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
          )}
          <span style={{ fontFamily: FONTS.silkscreen, fontSize: 40, letterSpacing: '0.04em' }}>{p.signer}</span>
        </div>

        {/* Bar 4: promo code chip */}
        {p.code && (
          <div
            style={{
              position: 'absolute',
              left: 0,
              width: W,
              bottom: 96,
              display: 'flex',
              justifyContent: 'center',
              opacity: clamp(codeIn * 3),
              scale: String(mix(0.5, 1, codeIn)),
              rotate: `${mix(10, -2, codeIn)}deg`,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 22, background: p.pop, border: `5px dashed ${p.ink}`, padding: '16px 30px', boxShadow: `10px 10px 0 ${p.ink}` }}>
              <span style={{ fontFamily: FONTS.vt323, fontSize: 84, lineHeight: 0.9, color: p.ink }}>{p.code}</span>
              <span style={{ fontFamily: FONTS.mono, fontWeight: 700, fontSize: 36, color: p.ink }}>{p.codeNote}</span>
            </div>
          </div>
        )}
      </AbsoluteFill>

      {/* hit wash */}
      <AbsoluteFill style={{ background: p.pop, mixBlendMode: blend, opacity: keys(frame, [HIT - 1, HIT + 1, HIT + 20], [0, 0.6, 0], [ease.out, ease.outSoft]) }} />
      <FilmOverlay grain={0.08} vignette={dark ? 0.4 : 0.1} frame={frame} />
    </AbsoluteFill>
  );
}
