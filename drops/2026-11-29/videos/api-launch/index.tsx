import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, font, image, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, Dust, FilmOverlay, Glint, Streaks, SweepReveal, WordsIn, clamp, displayFace, ease, gradientText, hexA, inOut, keys, mix, prog, rand, tempo, typed } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'API Launch',
  category: 'announcement',
  description:
    'Announcement film for a text-to-speech API: a PDF page is scanned, its lines peel off into a glowing waveform, the product name hits on the downbeat, a request types into a glass terminal, stats land on the beat and the CTA closes.',
  tags: ['fathom', 'announcement', 'api', 'launch', 'audio', 'developer'],
};

const FPS = 60;
const T = tempo(FPS, 120); // beat = 30 frames, bar = 120
export const video: VideoConfig = { width: 1920, height: 1080, fps: FPS, durationInFrames: T.bars(5) };

export const schema = z.object({
  eyebrow: text().default('Now in public beta'),
  title: text('Title').default('FATHOM API'),
  tagline: text().default('Any text or PDF, spoken naturally. One call.'),
  endpoint: text('Endpoint').default('POST /v1/speak'),
  voice: text('Voice id').default('marlow'),
  input: text('Request text').default('Q3 revenue grew 41% on API usage.'),
  response: text('Response chip').default('200 OK · audio/mpeg · first byte 0.4 s'),
  stat1: text('Stat 1 value').default('40'),
  stat1Label: text('Stat 1 label').default('voices'),
  stat2: text('Stat 2 value').default('29'),
  stat2Label: text('Stat 2 label').default('languages'),
  stat3: text('Stat 3 value').default('$0.12'),
  stat3Label: text('Stat 3 label').default('per 1k characters'),
  cta: text('Call to action').default('Get your API key'),
  url: text('URL').default('fathom.fm/api'),
  logo: image('Logo or screenshot (optional)').default(''),
  font: font('Display font').default('unbounded'),
  background: color().default('#021B26'),
  surface: color('Panels').default('#06303F'),
  accent: color('Waveform').default('#2EF2C4'),
  accent2: color('Sonar').default('#1B7FA6'),
  pop: color('Play head').default('#FF7A59'),
  textColor: color('Text').default('#E6FFFA'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'studio-launch': {
    eyebrow: 'Out today',
    title: 'FATHOM STUDIO',
    tagline: 'Drop in a PDF. Press play. Done.',
    endpoint: 'UPLOAD board_deck.pdf',
    input: '42 pages · narrated by Marlow',
    response: 'Ready · 31:08 · MP3 + chapters',
    stat1: '42',
    stat1Label: 'pages in 9 s',
    stat3: 'Free',
    stat3Label: '3 hours / month',
    cta: 'Start listening',
    url: 'fathom.fm',
  },
  reef: { background: '#2B1B2E', surface: '#45293F', textColor: '#FFE9D6', accent: '#FF8E5E', accent2: '#E5487A', pop: '#FFD27F' },
  blueprint: { background: '#0F3B8C', surface: '#134AA8', textColor: '#EAF2FF', accent: '#FFFFFF', accent2: '#7FB2FF', pop: '#FFDD00', font: 'chakra' },
};

type P = z.infer<typeof schema>;

const W = 1920;
const H = 1080;
const IMPACT = T.bars(1); // 120: lines peel into sound
const CODE = T.bars(2); // 240: terminal
const STATS = T.bars(3); // 360: stat chips
const CTA = T.bars(4); // 480: CTA
const END = T.bars(5);

// The waveform band.
const N = 60;
const WX0 = 170;
const WX1 = W - 170;
const WY = 838;
const BAR = (WX1 - WX0) / N;
const ENV = Array.from({ length: N }, (_, i) => {
  const t = i / (N - 1);
  return (0.3 + 0.7 * Math.sin(Math.PI * t) ** 0.6) * (0.45 + rand(i * 3.3 + 1) * 0.55);
});

// The page and its seven lines, before they peel.
const PAGE = { x: W / 2 - 220, y: 250, w: 440, h: 572 };
const LINES = Array.from({ length: 7 }, (_, i) => ({ x: PAGE.x + 52, y: PAGE.y + 170 + i * 50, w: [330, 300, 336, 280, 320, 296, 190][i] }));
const TARGET = [18, 23, 27, 30, 33, 37, 42]; // bars the lines become

const fill = { position: 'absolute' as const, inset: 0 };

export default function ApiLaunch(p: P) {
  const frame = useCurrentFrame();
  useVideoConfig();
  const dark = parseInt(p.background.slice(1, 3), 16) < 140;

  const push = mix(1, 1.04, prog(frame, 0, END, ease.inOutSoft));
  const flash = keys(frame, [IMPACT - 2, IMPACT + 2, IMPACT + 28], [0, 1, 0], [ease.out, ease.outSoft]);
  const shock = prog(frame, IMPACT, 70, ease.out);
  const shake = frame >= IMPACT && frame < IMPACT + 14 ? Math.sin(frame * 2.1) * (1 - (frame - IMPACT) / 14) * 8 : 0;
  const outro = prog(frame, END - 30, 30, ease.inOut);

  // Page: rises in bar 1, scan line reads, then dissolves as its lines fly into the waveform.
  const pageIn = prog(frame, 6, 40, ease.out);
  const pageOut = prog(frame, IMPACT - 6, 26, ease.in);
  const scan = prog(frame, 40, 70, ease.inOutSoft);
  const peel = (i: number) => prog(frame, IMPACT - 8 + i * 3, 30, ease.inOutSoft);

  // Waveform liveliness; louder while "speaking" (after impact), brightest around the stats.
  const loud = clamp(prog(frame, IMPACT, 40) * 0.8 + inOut(frame, CODE + 40, 30, 60, 30) * 0.3);
  const head = WX0 + (WX1 - WX0) * mix(0.05, 0.95, prog(frame, IMPACT, END - IMPACT - 20, ease.linear));

  // Section envelopes.
  const titleOn = inOut(frame, IMPACT + 4, 30, CODE - IMPACT - 48, 22);
  const codeOn = inOut(frame, CODE - 6, 26, STATS - CODE - 34, 20);
  const statsOn = inOut(frame, STATS - 4, 24, CTA - STATS - 30, 18);
  const ctaOn = prog(frame, CTA, 30, ease.out);

  const TITLE = p.title.length > 12 ? 140 : 176;
  const titleStyle = {
    position: 'absolute' as const,
    left: 0,
    width: W,
    top: 290,
    textAlign: 'center' as const,
    ...displayFace(p.font),
    fontSize: TITLE,
    lineHeight: 1,
    letterSpacing: '-0.04em',
    whiteSpace: 'nowrap' as const,
  };
  const grad = `linear-gradient(160deg, #FFFFFF 0%, ${p.textColor} 45%, ${p.accent} 125%)`;

  const req1 = `{ "voice": "${p.voice}", "format": "mp3",`;
  const req2 = `  "input": "${p.input}" }`;
  const t0 = CODE + 14;
  const ep = typed(frame, t0, FPS, 34, p.endpoint);
  const l1 = typed(frame, t0 + 24, FPS, 70, req1);
  const l2 = typed(frame, t0 + 24 + Math.ceil((req1.length / 70) * FPS), FPS, 70, req2);
  const respAt = CODE + T.beats(2) + 15; // lands on beat 3 of the bar (+ half)
  const caret = Math.floor(frame / 15) % 2 === 0;

  const stats = [
    { v: p.stat1, l: p.stat1Label },
    { v: p.stat2, l: p.stat2Label },
    { v: p.stat3, l: p.stat3Label },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, color: p.textColor, fontFamily: FONTS.sora }}>
      <Backdrop
        base={p.background}
        frame={frame}
        grid={{ opacity: 0.07, size: 44, y: -frame * 0.15, color: '230,255,250' }}
        lift={hexA(p.accent, 0.06)}
        glows={[
          { x: W / 2, y: WY, size: 1700, color: hexA(p.accent, 0.3), opacity: 0.4 + loud * 0.5 + 0.08 * Math.sin(frame / 40) },
          { x: 260, y: 160, size: 1200, color: hexA(p.accent2, 0.45), opacity: 0.6 + 0.2 * Math.sin(frame / 50) },
          { x: W - 200, y: 260, size: 1000, color: hexA(p.accent2, 0.3), opacity: 0.5 },
        ]}
        grain={0}
        vignette={0.55}
      />

      <AbsoluteFill style={{ scale: String(push), translate: `${shake}px ${shake * 0.4}px`, opacity: 1 - outro }}>
        <Dust frame={frame} width={W} height={H} count={60} color={p.accent} seed={9} speed={0.8} opacity={0.4} maxSize={5} />

        {/* Sonar rings behind everything after the hit */}
        <svg style={fill} width={W} height={H}>
          {[0, 1, 2].map((k) => {
            const u = ((frame - IMPACT + k * 40) % 120) / 120;
            if (frame < IMPACT) return null;
            return <circle key={k} cx={W / 2} cy={WY} r={180 + u * 900} fill="none" stroke={p.accent2} strokeWidth={2} opacity={(1 - u) * 0.35} />;
          })}
          <circle cx={W / 2} cy={WY - 200} r={240 + shock * 1200} fill="none" stroke={p.accent} strokeWidth={mix(10, 1, shock)} opacity={frame >= IMPACT ? (1 - shock) * 0.8 : 0} />
        </svg>
        <Streaks frame={frame} start={IMPACT - 60} dur={60} direction="in" count={110} width={W} height={H} cx={W / 2} cy={PAGE.y + PAGE.h / 2} seed={4} intensity={0.6} color={p.accent} highlight="#ffffff" />
        <Streaks frame={frame} start={IMPACT} dur={46} direction="out" count={160} width={W} height={H} cx={W / 2} cy={WY - 120} seed={12} intensity={1} color={p.accent} highlight="#ffffff" />

        {/* ── Bar 1: the page ── */}
        {frame < IMPACT + 30 && (
          <div
            style={{
              position: 'absolute',
              left: PAGE.x,
              top: PAGE.y,
              width: PAGE.w,
              height: PAGE.h,
              borderRadius: 26,
              background: `linear-gradient(155deg, ${hexA('#FFFFFF', 0.18)} 0%, ${hexA(p.surface, 0.9)} 60%)`,
              border: `1.5px solid ${hexA('#FFFFFF', 0.22)}`,
              boxShadow: `0 40px 120px rgba(0,0,0,0.5), 0 0 80px ${hexA(p.accent, 0.2)}, inset 0 1px 0 ${hexA('#FFFFFF', 0.3)}`,
              opacity: pageIn * (1 - pageOut),
              translate: `0 ${mix(160, 0, pageIn)}px`,
              rotate: `${mix(-8, -3, pageIn)}deg`,
              scale: String(mix(1, 0.92, pageOut)),
              filter: pageOut > 0 ? `blur(${pageOut * 12}px)` : undefined,
              overflow: 'hidden',
            }}
          >
            <div style={{ position: 'absolute', right: 0, top: 0, width: 90, height: 90, background: `linear-gradient(225deg, ${p.background} 50%, ${hexA(p.accent, 0.45)} 50%)` }} />
            <div style={{ position: 'absolute', left: 52, top: 56, padding: '6px 16px', borderRadius: 10, background: p.pop, color: p.background, fontFamily: FONTS.spacemono, fontWeight: 700, fontSize: 30, letterSpacing: '0.08em' }}>PDF</div>
            <div style={{ position: 'absolute', left: 170, top: 64, fontFamily: FONTS.spacemono, fontSize: 22, opacity: 0.7 }}>q3_report.pdf</div>
            {/* scan line */}
            <div style={{ position: 'absolute', left: 0, right: 0, top: mix(150, 520, scan), height: 3, background: p.accent, boxShadow: `0 0 30px 8px ${hexA(p.accent, 0.5)}`, opacity: inOut(frame, 40, 8, 54, 8) }} />
          </div>
        )}
        {frame < IMPACT && (
          <div style={{ position: 'absolute', width: W, top: PAGE.y + PAGE.h + 50, textAlign: 'center', fontFamily: FONTS.spacemono, fontSize: 32, letterSpacing: '0.24em', textTransform: 'uppercase', color: p.accent, opacity: prog(frame, 30, 20) * (1 - pageOut) }}>
            Reading · {Math.min(12, Math.max(1, Math.round(scan * 12)))} / 12 pages
          </div>
        )}
        {/* the seven lines live outside the page so they can fly into the waveform */}
        <svg style={fill} width={W} height={H}>
          <defs>
            <filter id="al-glow" x="-20%" y="-50%" width="140%" height="200%">
              <feGaussianBlur stdDeviation="6" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          {frame < IMPACT + 40 &&
            LINES.map((l, i) => {
              const k = peel(i);
              const lit = clamp((mix(150, 520, scan) - (l.y - PAGE.y)) / 30);
              const tb = TARGET[i];
              const th = Math.max(BAR * 0.6, ENV[tb] * 220);
              const x = mix(l.x, WX0 + tb * BAR + BAR * 0.2, k);
              const y = mix(l.y + mix(160, 0, pageIn), WY - th / 2, k);
              const w = mix(l.w, BAR * 0.6, k);
              const h = mix(16, th, k);
              const vis = pageIn * (frame < IMPACT + 30 ? 1 : 1 - prog(frame, IMPACT + 30, 10));
              return <rect key={i} x={x} y={y} width={w} height={h} rx={Math.min(w, h) / 2} fill={lit > 0.5 || k > 0 ? p.accent : hexA(p.textColor, 0.35)} opacity={vis} filter={lit > 0.5 ? 'url(#al-glow)' : undefined} />;
            })}
          {/* the waveform */}
          <g filter="url(#al-glow)">
            {ENV.map((e, i) => {
              const grow = prog(frame, IMPACT + 6 + Math.abs(i - N / 2) * 0.8, 24, ease.out);
              const s = 0.5 + 0.5 * Math.sin(frame / 7 + i * 0.9) * Math.sin(frame / 13 + i * 0.37);
              const h = Math.max(BAR * 0.6, e * (140 + 160 * loud * s) * grow);
              const x = WX0 + i * BAR + BAR * 0.2;
              const played = x < head;
              return <rect key={i} x={x} y={WY - h / 2} width={BAR * 0.6} height={h} rx={BAR * 0.3} fill={played ? p.accent : p.accent2} opacity={(played ? 1 : 0.75) * grow} />;
            })}
          </g>
          {frame >= IMPACT + 10 && (
            <g opacity={prog(frame, IMPACT + 10, 20)}>
              <line x1={head} y1={WY - 150} x2={head} y2={WY + 150} stroke={p.pop} strokeWidth={4} />
              <circle cx={head} cy={WY - 150} r={11} fill={p.pop} />
            </g>
          )}
        </svg>

        {/* ── Bar 2: the title ── */}
        {frame >= IMPACT && titleOn > 0 && (
          <div style={{ ...fill, opacity: titleOn, translate: `0 ${(1 - titleOn) * -30}px` }}>
            <div style={{ position: 'absolute', width: W, top: 214, textAlign: 'center', fontFamily: FONTS.spacemono, fontSize: 34, letterSpacing: '0.34em', textTransform: 'uppercase', color: p.accent, opacity: prog(frame, IMPACT + 8, 20) }}>
              <span style={{ display: 'inline-block', width: 16, height: 16, borderRadius: 99, background: p.pop, marginRight: 20, boxShadow: `0 0 20px ${p.pop}`, translate: '0 -4px' }} />
              {p.eyebrow}
            </div>
            <SweepReveal frame={frame} start={IMPACT + 4} dur={32} style={titleStyle}>
              <span style={gradientText(grad, TITLE)}>{p.title}</span>
            </SweepReveal>
            <Glint frame={frame} start={IMPACT + T.beats(2)} dur={40} style={titleStyle}>
              {p.title}
            </Glint>
            <WordsIn text={p.tagline} frame={frame} start={IMPACT + 30} style={{ position: 'absolute', width: W, top: 520, justifyContent: 'center', fontSize: 50, fontWeight: 600, opacity: 0.9 }} />
          </div>
        )}

        {/* ── Bar 3: the request ── */}
        {codeOn > 0 && (
          <div
            style={{
              position: 'absolute',
              left: 300,
              top: 170,
              width: W - 600,
              height: 360,
              borderRadius: 32,
              background: hexA(p.surface, 0.72),
              border: `1.5px solid ${hexA('#FFFFFF', 0.16)}`,
              boxShadow: `0 40px 120px rgba(0,0,0,0.5), inset 0 1px 0 ${hexA('#FFFFFF', 0.18)}, 0 0 90px ${hexA(p.accent, 0.12)}`,
              backdropFilter: 'blur(18px)',
              opacity: codeOn,
              translate: `0 ${(1 - prog(frame, CODE - 6, 30, ease.out)) * 60}px`,
              scale: String(mix(1.04, 1, prog(frame, CODE - 6, 30, ease.out))),
              filter: codeOn < 1 ? `blur(${(1 - codeOn) * 10}px)` : undefined,
              fontFamily: FONTS.spacemono,
            }}
          >
            <div style={{ display: 'flex', gap: 14, padding: '30px 40px 0' }}>
              {[p.pop, '#FFD27F', p.accent].map((c, i) => (
                <span key={i}style={{ width: 20, height: 20, borderRadius: 99, background: c, opacity: 0.85 }} />
              ))}
              <span style={{ marginLeft: 20, fontSize: 24, opacity: 0.55, letterSpacing: '0.1em' }}>api.fathom.fm</span>
            </div>
            <div style={{ padding: '44px 60px 0', fontSize: 58, fontWeight: 700, color: p.accent, whiteSpace: 'pre' }}>
              {ep}
              {frame < t0 + 24 && caret && <span style={{ opacity: 0.8 }}>▍</span>}
            </div>
            <div style={{ padding: '24px 60px 0', fontSize: 38, lineHeight: 1.55, whiteSpace: 'pre', opacity: 0.92 }}>
              <div>{l1}</div>
              <div>
                {l2}
                {frame >= t0 + 24 && caret && <span style={{ color: p.accent }}>▍</span>}
              </div>
            </div>
          </div>
        )}
        {codeOn > 0 && frame >= respAt - 2 && (
          <div style={{ position: 'absolute', right: 300, top: 500, display: 'flex', opacity: codeOn * clamp(prog(frame, respAt, 8)), scale: String(prog(frame, respAt, 24, ease.backOut)), transformOrigin: 'right center' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 18,
                padding: '20px 34px',
                borderRadius: 999,
                background: p.accent,
                color: p.background,
                fontFamily: FONTS.spacemono,
                fontWeight: 700,
                fontSize: 32,
                boxShadow: `0 20px 60px ${hexA(p.accent, 0.4)}, inset 0 2px 0 rgba(255,255,255,0.6)`,
                whiteSpace: 'nowrap',
              }}
            >
              <span style={{ width: 16, height: 16, borderRadius: 99, background: p.pop }} />
              {p.response}
            </div>
          </div>
        )}

        {/* ── Bar 4: the stats, one per beat ── */}
        {statsOn > 0 && (
          <div style={{ position: 'absolute', left: 170, right: 170, top: 210, display: 'flex', gap: 40, opacity: statsOn }}>
            {stats.map((s, i) => {
              const at = STATS + i * T.beat;
              const k = prog(frame, at, 26, ease.backOut);
              const big = s.v.length > 4 ? 120 : 150;
              return (
                <div
                  key={i}
                  style={{
                    flex: 1,
                    height: 380,
                    borderRadius: 36,
                    padding: '44px 48px',
                    background: `linear-gradient(160deg, ${hexA('#FFFFFF', 0.1)}, ${hexA(p.surface, 0.75)})`,
                    border: `1.5px solid ${hexA('#FFFFFF', 0.16)}`,
                    boxShadow: `0 30px 90px rgba(0,0,0,0.45), inset 0 1px 0 ${hexA('#FFFFFF', 0.2)}`,
                    opacity: clamp(prog(frame, at, 10)),
                    scale: String(mix(0.86, 1, k)),
                    translate: `0 ${(1 - prog(frame, at, 30)) * 50}px`,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                  }}
                >
                  <div style={{ fontFamily: FONTS.spacemono, fontSize: 26, letterSpacing: '0.3em', color: i === 2 ? p.pop : p.accent }}>0{i + 1}</div>
                  <div>
                    <div style={{ ...displayFace(p.font), fontSize: big, lineHeight: 1, letterSpacing: '-0.04em', ...gradientText(grad, big) }}>{s.v}</div>
                    <div style={{ fontSize: 46, fontWeight: 600, marginTop: -6 }}>{s.l}</div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* ── Bar 5: CTA ── */}
        {frame >= CTA - 4 && (
          <div style={{ position: 'absolute', left: 0, width: W, top: p.logo ? 120 : 200, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: ctaOn }}>
            {p.logo ? (
              <Img
                src={p.logo}
                style={{
                  width: 620,
                  height: 300,
                  objectFit: 'contain',
                  borderRadius: 24,
                  translate: `0 ${(1 - ctaOn) * 40 + Math.sin(frame / 30) * 5}px`,
                  filter: `drop-shadow(0 30px 60px ${hexA(p.accent2, 0.5)})`,
                }}
              />
            ) : (
              <SweepReveal frame={frame} start={CTA} dur={30} style={{ ...displayFace(p.font), fontSize: 150, lineHeight: 1, letterSpacing: '-0.04em' }}>
                <span style={gradientText(grad, 150)}>{p.title.split(' ')[0]}</span>
              </SweepReveal>
            )}
            <div style={{ marginTop: 50, display: 'flex', alignItems: 'center', gap: 34, scale: String(prog(frame, CTA + T.beat, 26, ease.backOut)), opacity: clamp(prog(frame, CTA + T.beat, 10)) }}>
              <div
                style={{
                  padding: '26px 52px',
                  borderRadius: 999,
                  fontSize: 46,
                  fontWeight: 800,
                  color: p.background,
                  background: `linear-gradient(180deg, ${p.textColor}, ${p.accent})`,
                  boxShadow: `0 24px 70px ${hexA(p.accent, 0.45)}, inset 0 2px 0 rgba(255,255,255,0.8)`,
                  whiteSpace: 'nowrap',
                }}
              >
                {p.cta} →
              </div>
              <div style={{ fontFamily: FONTS.spacemono, fontSize: 46, letterSpacing: '0.04em', color: p.textColor }}>{p.url}</div>
            </div>
          </div>
        )}
      </AbsoluteFill>

      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 62%, ${hexA('#FFFFFF', flash * 0.9)} 0%, ${hexA(p.accent, flash * 0.5)} 25%, transparent 60%)`, mixBlendMode: dark ? 'screen' : 'normal', pointerEvents: 'none' }} />
      <FilmOverlay grain={0.06} vignette={0.45} frame={frame} />
    </AbsoluteFill>
  );
}
