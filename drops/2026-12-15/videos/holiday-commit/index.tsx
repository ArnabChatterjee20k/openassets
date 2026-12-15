import { AbsoluteFill, Img, useCurrentFrame } from 'remotion';
import { z } from 'zod';
import { color, font, image, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, FilmOverlay, Glint, SweepReveal, WordsIn, clamp, displayFace, ease, hexA, keys, mix, prog, rand, tempo, typed } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Holiday Commit',
  category: 'greeting',
  description: 'A season’s-greetings story for developer communities: a terminal commits "happy holidays", then chrome Y2K type lands in a burst of ASCII snow, with your message, a team photo (or a glowing contribution graph) and a signature.',
  tags: ['greeting', 'holidays', 'developer', 'community', 'story', 'terminal'],
};

// 60 fps, 120 BPM: beat = 30 frames, bar = 120. 4 bars = 8 s.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1080, height: 1920, fps: FPS, durationInFrames: T.bars(4) };

export const schema = z.object({
  commit: text('Commit message').default('happy holidays'),
  hash: text('Commit hash').default('2f6c1a9'),
  line1: text('Greeting line 1').default('Happy'),
  line2: text('Greeting line 2').default('Holidays'),
  message: textarea().default('Thanks for every issue, PR and star in 2026. See you in v3.'),
  caption: text('Graph / photo caption').default('1,284 releases shipped together'),
  signature: text().default('— the Burnish team'),
  sub: text('Small print').default('burnish.dev · v2026.12'),
  font: font('Display font').default('unbounded'),
  background: color().default('#DADDE3'),
  screen: color('Terminal screen').default('#0E1120'),
  accent: color().default('#3D5AFE'),
  pop: color('Pop').default('#FF3DB4'),
  textColor: color('Text').default('#101219'),
  photo: image('Team photo (optional)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'new-year': { commit: 'ship 2027', hash: '0a2027f', line1: 'Happy', line2: 'New Year', message: 'One command, twelve months, zero broken releases. Here’s to 2027.', caption: '2026 in commits' },
  midnight: { background: '#101219', textColor: '#E9ECF2', screen: '#05060B', accent: '#5C78FF', pop: '#FF3DB4' },
  candy: { background: '#FDF3F8', textColor: '#3A1F4A', accent: '#8A7BFF', pop: '#FF7EB6', screen: '#2A1838' },
};

type P = z.infer<typeof schema>;

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 140;
};
const CHROME = 'linear-gradient(165deg, #FFFFFF 0%, #CDD2DB 30%, #F5F6F9 52%, #A7AEBB 78%, #E4E7EC 100%)';
const CHROME_TEXT = 'linear-gradient(180deg, #FFFFFF 0%, #DDE1E8 38%, #8E97A8 50%, #F2F4F8 64%, #B4BBC8 100%)';

const HIT = T.bars(1);
const W = 1080;
const H = 1920;

/** ASCII snow: a burst from the title on the downbeat (drag + terminal velocity), plus steady ambient fall. */
function Snow({ frame, cx, cy, color }: { frame: number; cx: number; cy: number; color: string }) {
  const glyphs = ['*', '+', '·', '*', '✳', '.'];
  const out = [];
  for (let i = 0; i < 70; i++) {
    const t = frame - HIT;
    if (t < 0) break;
    const a = rand(i * 3.3) * Math.PI * 2;
    const v0 = 10 + rand(i * 5.1) * 26;
    const k = 0.06;
    const dragged = (1 - Math.exp(-k * t)) / k;
    const term = 1.2 + rand(i * 2.2) * 1.6;
    const x = cx + Math.cos(a) * v0 * dragged + Math.sin(t / 30 + i) * 14;
    const y = cy + Math.sin(a) * v0 * dragged * 0.8 + term * Math.max(0, t - dragged);
    const o = clamp(t / 6) * (y > H + 40 ? 0 : 1);
    out.push(
      <span key={`b${i}`} style={{ position: 'absolute', left: x, top: y, fontFamily: FONTS.spacemono, fontWeight: 700, fontSize: 26 + rand(i * 7.7) * 34, color: i % 6 === 0 ? color : undefined, opacity: o, rotate: `${t * (rand(i) - 0.5) * 4}deg` }}>
        {glyphs[i % glyphs.length]}
      </span>,
    );
  }
  for (let i = 0; i < 46; i++) {
    const sp = 0.8 + rand(i * 9.1) * 1.4;
    const y = ((rand(i * 4.4) * (H + 200) + frame * sp) % (H + 200)) - 100;
    const x = rand(i * 6.6) * W + Math.sin(frame / 45 + i) * 18;
    out.push(
      <span key={`a${i}`} style={{ position: 'absolute', left: x, top: y, fontFamily: FONTS.spacemono, fontSize: 18 + rand(i * 1.7) * 18, opacity: 0.35 + rand(i * 2.9) * 0.35 }}>
        {glyphs[(i + 2) % glyphs.length]}
      </span>,
    );
  }
  return <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>{out}</div>;
}

/** A GitHub-style contribution graph whose squares light up in a sweep. */
function Graph({ frame, start, p }: { frame: number; start: number; p: P }) {
  const cols = 20;
  const rows = 7;
  const c = 36;
  const g = 8;
  const dark = isDark(p.background);
  return (
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, ${c}px)`, gap: g, padding: 26, borderRadius: 30, background: dark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.55)', border: `1px solid ${hexA(p.textColor, 0.12)}`, boxShadow: `0 24px 60px ${hexA('#0B1030', 0.18)}` }}>
      {Array.from({ length: cols * rows }, (_, i) => {
        const col = Math.floor(i / rows);
        const row = i % rows;
        const idx = row * cols + col;
        const level = Math.floor(rand(idx * 1.37 + 4) * 5);
        const on = prog(frame, start + col * 2 + row, 14, ease.out);
        const pulse = 0.5 + 0.5 * Math.sin((frame - col * 6) / 18);
        const isStar = col === cols - 2 && row === 3;
        const base = level === 0 ? hexA(p.textColor, 0.08) : hexA(p.accent, 0.25 + level * 0.18);
        return (
          <div
            key={i}
            style={{
              width: c,
              height: c,
              borderRadius: 8,
              background: isStar ? p.pop : base,
              opacity: on,
              scale: String(mix(0.4, 1, on)),
              boxShadow: isStar ? `0 0 ${20 + pulse * 20}px ${p.pop}` : level >= 4 ? `0 0 ${pulse * 14}px ${hexA(p.accent, 0.6)}` : undefined,
            }}
          />
        );
      })}
    </div>
  );
}

export default function HolidayCommit(p: P) {
  const frame = useCurrentFrame();
  const end = video.durationInFrames;
  const dark = isDark(p.background);

  // Bar 1: the commit is typed, the hash lands on beat 3.
  const cmd = `git commit -m "${p.commit}"`;
  const typeEnd = 12 + Math.ceil((cmd.length / 26) * FPS);
  const hashAt = T.beats(3);
  const blinkOn = Math.floor(frame / 15) % 2 === 0;

  // Downbeat of bar 2: terminal lifts to the top, flash, title lands, snow bursts.
  const lift = prog(frame, HIT - 6, 40, ease.inOutSoft);
  const termScale = mix(1.0, 0.78, lift) * mix(0.96, 1, prog(frame, 0, 30, ease.out));
  const termY = mix(760, 140, lift);
  const flash = keys(frame, [HIT - 2, HIT + 2, HIT + 26], [0, 1, 0], [ease.out, ease.outSoft]);
  const push = mix(1, 1.04, prog(frame, HIT, end - HIT, ease.inOutSoft));
  const outro = prog(frame, end - 36, 36, ease.inOut);

  const longest = Math.max(p.line1.length, p.line2.length);
  const TITLE = Math.min(200, 880 / (longest * 0.72));
  const titleTop = 500;
  const B3 = T.bars(2);

  const titleLine = (s: string, i: number) => {
    const style = { position: 'absolute' as const, left: 0, width: W, top: titleTop + i * TITLE * 0.98, textAlign: 'center' as const, ...displayFace(p.font), fontSize: TITLE, lineHeight: 1, letterSpacing: '-0.04em', whiteSpace: 'nowrap' as const };
    return (
      <div key={i}>
        <SweepReveal frame={frame} start={HIT + 4 + i * 6} dur={34} style={{ ...style, color: p.accent, translate: `${TITLE * 0.05}px ${TITLE * 0.06}px` }}>
          {s}
        </SweepReveal>
        <SweepReveal frame={frame} start={HIT + 4 + i * 6} dur={34} style={style}>
          <span style={{ backgroundImage: CHROME_TEXT, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', WebkitTextStroke: `3px ${p.textColor}`, paddingBottom: TITLE * 0.2 }}>{s}</span>
        </SweepReveal>
        <Glint frame={frame} start={T.bars(3) + i * 8} dur={44} style={style}>
          {s}
        </Glint>
      </div>
    );
  };

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, color: p.textColor, fontFamily: FONTS.sora }}>
      <Backdrop
        base={p.background}
        frame={frame}
        grid={{ opacity: dark ? 0.08 : 0.16, size: 40, y: -frame * 0.15, color: dark ? '255,255,255' : '16,18,25' }}
        lift={dark ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.8)'}
        glows={[
          { x: W / 2, y: titleTop + TITLE, size: 1500, color: hexA(p.accent, dark ? 0.45 : 0.32), opacity: 0.4 + 0.5 * prog(frame, HIT, 40) + 0.1 * Math.sin(frame / 40) },
          { x: W * 0.85, y: 200, size: 900, color: hexA(p.pop, 0.28), opacity: 0.7 },
        ]}
        grain={0}
        vignette={dark ? 0.45 : 0.12}
      />

      <AbsoluteFill style={{ scale: String(push * mix(1, 0.97, outro)), opacity: 1 - outro, filter: outro > 0.01 ? `blur(${outro * 10}px)` : undefined }}>
        <div style={{ color: dark ? '#E9ECF2' : p.accent, opacity: dark ? 0.7 : 0.55 }}>
          <Snow frame={frame} cx={W / 2} cy={titleTop + TITLE} color={p.pop} />
        </div>

        {/* terminal */}
        <div style={{ position: 'absolute', left: 90, top: termY, width: 900, scale: String(termScale), transformOrigin: '50% 0' }}>
          <div style={{ borderRadius: 38, padding: 18, background: CHROME, boxShadow: `16px 20px 0 ${hexA(p.textColor, dark ? 0 : 0.85)}, 0 40px 100px rgba(11,16,48,0.3), inset 0 3px 0 rgba(255,255,255,0.9)` }}>
            <div style={{ height: 46, display: 'flex', alignItems: 'center', gap: 12, paddingLeft: 12 }}>
              {[p.pop, '#9AA2B1', '#9AA2B1'].map((c, i) => (
                <span key={i} style={{ width: 18, height: 18, borderRadius: '50%', background: c, boxShadow: 'inset 0 -2px 3px rgba(0,0,0,0.3)' }} />
              ))}
            </div>
            <div style={{ borderRadius: 24, padding: '28px 34px', background: `radial-gradient(ellipse 90% 80% at 20% 0%, ${hexA(p.accent, 0.25)} 0%, transparent 70%), ${p.screen}`, fontFamily: FONTS.spacemono, fontSize: 38, lineHeight: 1.6, color: '#C9D0E0', whiteSpace: 'pre-wrap', minHeight: 3 * 38 * 1.6 }}>
              <div>
                <span style={{ color: p.pop }}>❯ </span>
                <span style={{ color: '#FFFFFF' }}>{typed(frame, 12, FPS, 26, cmd)}</span>
                {frame < hashAt && <span style={{ display: 'inline-block', width: 20, height: 36, verticalAlign: 'middle', background: blinkOn ? '#7C93FF' : 'transparent' }} />}
              </div>
              {frame >= hashAt && (
                <div style={{ opacity: prog(frame, hashAt, 10), translate: `${mix(-14, 0, prog(frame, hashAt, 14))}px 0` }}>
                  <span style={{ color: '#7C93FF' }}>[main </span>
                  <span style={{ color: p.pop, fontWeight: 700 }}>{p.hash}</span>
                  <span style={{ color: '#7C93FF' }}>]</span> {p.commit}
                </div>
              )}
              {frame >= hashAt + 10 && (
                <div>
                  <span style={{ color: p.pop }}>❯ </span>
                  <span style={{ display: 'inline-block', width: 20, height: 36, verticalAlign: 'middle', background: blinkOn ? '#7C93FF' : 'transparent' }} />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* greeting */}
        {frame >= HIT && (
          <>
            {titleLine(p.line1, 0)}
            {titleLine(p.line2, 1)}
            <WordsIn
              text={p.message}
              frame={frame}
              start={HIT + T.beats(1.5)}
              stagger={3}
              style={{ position: 'absolute', left: 110, width: W - 220, top: titleTop + TITLE * 2.38, justifyContent: 'center', textAlign: 'center', fontSize: 48, lineHeight: 1.35, fontWeight: 600, letterSpacing: '-0.01em' }}
            />
          </>
        )}

        {/* bar 3: photo or contribution graph, then the signature */}
        {frame >= B3 - 2 && (
          <div style={{ position: 'absolute', left: 0, width: W, top: 1140, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22 }}>
            <div style={{ opacity: prog(frame, B3, 16), translate: `0 ${mix(40, 0, prog(frame, B3, 30, ease.out))}px` }}>
              {p.photo ? (
                <div style={{ padding: 14, borderRadius: 36, background: CHROME, boxShadow: `12px 14px 0 ${hexA(p.textColor, dark ? 0 : 0.85)}, 0 30px 80px rgba(11,16,48,0.3)`, rotate: `${mix(-6, -2, prog(frame, B3, 40, ease.out))}deg` }}>
                  <Img src={p.photo} style={{ width: 620, height: 300, objectFit: 'cover', borderRadius: 24, display: 'block' }} />
                </div>
              ) : (
                <Graph frame={frame} start={B3} p={p} />
              )}
            </div>
            <div style={{ fontFamily: FONTS.spacemono, fontSize: 30, letterSpacing: '0.06em', opacity: prog(frame, B3 + 20, 20) * 0.85 }}>{p.caption}</div>
          </div>
        )}
        <div style={{ position: 'absolute', left: 0, width: W, top: 1650, textAlign: 'center', opacity: prog(frame, B3 + T.beats(2), 24), translate: `0 ${mix(18, 0, prog(frame, B3 + T.beats(2), 24))}px` }}>
          <div style={{ fontSize: 50, fontWeight: 600, letterSpacing: '-0.01em' }}>{p.signature}</div>
          <div style={{ marginTop: 12, fontFamily: FONTS.spacemono, fontSize: 26, letterSpacing: '0.3em', textTransform: 'uppercase', opacity: 0.7 }}>
            <span style={{ color: p.pop }}>● </span>
            {p.sub}
          </div>
        </div>
      </AbsoluteFill>

      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% ${((titleTop + TITLE) / H) * 100}%, ${hexA('#ffffff', flash)} 0%, ${hexA(p.accent, flash * 0.5)} 25%, transparent 60%)`, mixBlendMode: 'screen', pointerEvents: 'none' }} />
      <FilmOverlay grain={0.045} vignette={dark ? 0.4 : 0.12} frame={frame} />
    </AbsoluteFill>
  );
}
