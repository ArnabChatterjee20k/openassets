import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, font, image, num, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, Dust, FilmOverlay, Glint, Streaks, SweepReveal, WordsIn, clamp, displayFace, ease, gradientText, hexA, keys, mix, prog, rand, tempo, typed } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Markdown Explainer',
  category: 'tech',
  description:
    'Feature explainer: a bloated HTML page and its byte counter, an AI agent asks for text/markdown, the tag soup collapses into a gold MARKDOWN slogan bar and a clean .md page, the counter slams from 84 KB to 6 KB, proof points land on beats, end card with CTA.',
  tags: ['tech', 'explainer', 'markdown', 'agents', 'feature', 'developer'],
};

// 60 fps on a 120 BPM grid: 1 beat = 30 frames, 1 bar = 120. Five bars = 10 s.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1920, height: 1080, fps: FPS, durationInFrames: T.bars(5) };

export const schema = z.object({
  eyebrowBefore: text('Eyebrow (before)').default('What agents get today'),
  eyebrowAfter: text('Eyebrow (after)').default('What Hashmark serves'),
  captionBefore: text('Counter caption').default('of HTML and scripts per page'),
  agent: text('Agent name').default('ClaudeBot'),
  path: text('Page path').default('/pricing'),
  beforeKB: num(10, 999, 1, 'Page size before (KB)').default(84),
  afterKB: num(1, 200, 1, 'Markdown size (KB)').default(6),
  markdown: textarea('Markdown page').default('# Pricing\nPlans for teams of every size.\n## Pro · $49/mo\n- 5 sites · 1M agent visits\n- Markdown for every page\n## Scale · $199/mo\n- Unlimited sites · SSO'),
  slogan: text('Slogan bar').default('Markdown'),
  proof1: text('Proof 1').default('Spots 40+ AI agents by name'),
  proof2: text('Proof 2').default('Serves .md at the edge'),
  proof3: text('Proof 3').default('One DNS record, no code'),
  product: text('Product name').default('Hashmark'),
  tagline: text().default('See which agents visit. Serve them markdown.'),
  cta: text('Call to action').default('Free for one site  →  hashmark.dev'),
  screenshot: image('Page screenshot (optional)').default(''),
  display: font('Display font').default('climate'),
  background: color().default('#0D0D0F'),
  surface: color('Panel').default('#1C1C20'),
  accent: color().default('#C9A45C'),
  muted: color('Secondary').default('#6E6A62'),
  pop: color('Highlight').default('#E8D9B5'),
  textColor: color('Text').default('#F3EDE2'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  swiss: { background: '#F5F5F0', surface: '#FFFFFF', textColor: '#0A0A0A', accent: '#E3000F', muted: '#8C8C88', pop: '#E3000F' },
  blueprint: { background: '#0F3B8C', surface: '#134AA8', textColor: '#EAF2FF', accent: '#FFDD00', muted: '#7FB2FF', pop: '#FFFFFF', display: 'archivo', agent: 'GPTBot', path: '/docs/api' },
  acid: { background: '#0B0B0B', surface: '#1A1A1A', textColor: '#F0FFE0', accent: '#C6FF00', muted: '#FF00E5', pop: '#00F0FF', beforeKB: 142, afterKB: 9, agent: 'PerplexityBot' },
};

type P = z.infer<typeof schema>;

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 140;
};

// Beat map
const REQ = T.beats(2); // the agent's request types in
const HIT = T.bars(1); // soup collapses → markdown
const SLAM = T.bars(2); // counter slams down
const EXIT = T.bars(3) + T.beats(1); // comparison stage leaves
const END = EXIT + 6; // end card overlaps the exit so there's no dead frame
const OUT = T.bars(5) - 36;

const SOUP = [
  '<div class="hero__wrap js-track" data-v="3f9a">',
  '<script src="/_next/static/chunks/8812-a1f.js" async>',
  '<span class="sr-only">Toggle navigation</span>',
  '<svg aria-hidden="true" viewBox="0 0 24 24"><path d=',
  '<link rel="preload" href="/fonts/inter-var.woff2">',
  '<div class="cookie-banner cookie-banner--open">',
  '<button class="btn btn--primary btn--lg js-cta">',
  '<noscript><iframe src="//gtm.example/ns.html',
  '<style>.css-1x9k2{display:flex;gap:var(--s-4)}',
  '<div class="grid grid--3 md:grid--2 sm:grid--1">',
  '<script type="application/ld+json">{"@context"',
  '<nav class="mega-menu" data-state="closed">',
];

function Counter({ value, size, p, scale = 1, blur = 0 }: { value: number; size: number; p: P; scale?: number; blur?: number }) {
  return (
    <div
      style={{
        ...displayFace(p.display),
        fontSize: size,
        lineHeight: 1,
        letterSpacing: '-0.02em',
        whiteSpace: 'nowrap',
        scale: String(scale),
        transformOrigin: 'left center',
        filter: blur > 0.3 ? `blur(${blur}px)` : undefined,
        ...gradientText(`linear-gradient(160deg, ${p.textColor} 30%, ${p.accent} 120%)`, size),
      }}
    >
      {Math.round(value)} KB
    </div>
  );
}

/** One markdown line, styled by its markdown role. */
function MdLine({ line, p, frame, at }: { line: string; p: P; frame: number; at: number }) {
  const t = prog(frame, at, 16, ease.out);
  const h1 = line.startsWith('# ');
  const h2 = line.startsWith('## ');
  const li = line.startsWith('- ');
  const mark = h1 ? '#' : h2 ? '##' : li ? '–' : '';
  const body = h1 ? line.slice(2) : h2 ? line.slice(3) : li ? line.slice(2) : line;
  const size = h1 ? 72 : h2 ? 46 : 38;
  return (
    <div
      style={{
        display: 'flex',
        gap: '0.5em',
        alignItems: 'baseline',
        fontFamily: FONTS.spacemono,
        fontWeight: h1 || h2 ? 700 : 400,
        fontSize: size,
        lineHeight: 1.25,
        marginTop: h2 ? 22 : h1 ? 0 : 4,
        color: h1 || h2 ? p.textColor : hexA(p.textColor, 0.78),
        opacity: t,
        translate: `${mix(-24, 0, t)}px 0`,
        whiteSpace: 'nowrap',
      }}
    >
      {mark && <span style={{ color: p.accent }}>{mark}</span>}
      <span>{body}</span>
    </div>
  );
}

export default function MarkdownExplainer(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const dark = isDark(p.background);

  // Page panel (left) and info column (right)
  const PX = 150, PY = 220, PW = 820, PH = 660;
  const RX = 1070, RW = 700;
  const pcx = PX + PW / 2, pcy = PY + PH / 2;

  const stageIn = prog(frame, 0, 30, ease.out);
  const stageOut = prog(frame, EXIT - 10, 30, ease.in);
  const push = mix(1, 1.04, prog(frame, 0, EXIT, ease.inOutSoft));
  const shake = frame >= HIT && frame < HIT + 14 ? (rand(frame) - 0.5) * 14 * (1 - (frame - HIT) / 14) : 0;
  const flash = keys(frame, [HIT - 2, HIT + 2, HIT + 28], [0, 1, 0], [ease.out, ease.outSoft]);
  const flash2 = keys(frame, [SLAM - 2, SLAM + 2, SLAM + 20], [0, 0.5, 0], [ease.out, ease.outSoft]);
  const shock = prog(frame, HIT, 60, ease.out);

  // Before: tag soup scrolls; at HIT it collapses.
  const collapse = prog(frame, HIT - 4, 14, ease.in);
  const scroll = frame * 1.6;
  // Counter: climbs during bar 1, slams down at SLAM.
  const climb = prog(frame, 6, 90, ease.out);
  const drop = prog(frame, SLAM, 18, ease.out);
  const kb = frame < SLAM ? p.beforeKB * climb : mix(p.beforeKB, p.afterKB, drop);
  const punch = 1 + keys(frame, [SLAM, SLAM + 4, SLAM + 22], [0, 0.12, 0], [ease.out, ease.outSoft]);
  const saved = Math.round((1 - p.afterKB / Math.max(1, p.beforeKB)) * 100);

  const md = p.markdown.split('\n').filter((l) => l.trim()).slice(0, 9);
  const req = [`GET ${p.path} HTTP/2`, 'Accept: text/markdown', `User-Agent: ${p.agent}`];
  const reqText = typed(frame, REQ, FPS, 110, req.join('\n'));
  const okIn = prog(frame, HIT + 20, 14, ease.out);
  const after = frame >= HIT;
  const stamp = prog(frame, HIT + 2, 22, ease.backOut);
  const stampIn = clamp(prog(frame, HIT + 2, 8));

  const endIn = frame >= END - 4;
  const outro = prog(frame, OUT, 36, ease.inOut);
  const TITLE = p.product.length > 10 ? 150 : 200;
  const titleTop = 330;
  const titleBlock = {
    position: 'absolute' as const,
    left: 0,
    width: W,
    top: titleTop,
    textAlign: 'center' as const,
    ...displayFace(p.display),
    fontSize: TITLE,
    lineHeight: 1.05,
    letterSpacing: '-0.02em',
    whiteSpace: 'nowrap' as const,
    textTransform: 'uppercase' as const,
  };

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, color: p.textColor, fontFamily: FONTS.familjen }}>
      <Backdrop
        base={p.background}
        frame={frame}
        grid={{ opacity: dark ? 0.05 : 0.09, size: 44, y: -frame * 0.15, color: dark ? '243,237,226' : '10,10,10' }}
        lift={dark ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.5)'}
        glows={[
          { x: pcx, y: pcy, size: 1500, color: hexA(after ? p.accent : p.muted, dark ? 0.28 : 0.18), opacity: 0.6 + 0.2 * Math.sin(frame / 40) },
          { x: 1500, y: 260, size: 1100, color: hexA(p.accent, dark ? 0.16 : 0.12), opacity: 0.8 },
          { x: W / 2, y: H * 0.55, size: 1700, color: hexA(p.accent, dark ? 0.3 : 0.18), opacity: prog(frame, END, 40) * 0.9 },
        ]}
        grain={0}
        vignette={dark ? 0.5 : 0.1}
      />
      <Dust frame={frame} width={W} height={H} count={50} color={p.pop} seed={9} opacity={dark ? 0.35 : 0.2} speed={0.8} />

      {/* ── Stage 1: before / after comparison ── */}
      {frame < EXIT + 24 && (
        <AbsoluteFill style={{ scale: String(push * mix(1, 0.94, stageOut)), opacity: stageIn * (1 - stageOut), filter: stageOut > 0.01 ? `blur(${stageOut * 14}px)` : undefined, translate: `${shake}px ${shake * 0.5}px` }}>
          {/* Page panel */}
          <div
            style={{
              position: 'absolute',
              left: PX,
              top: PY,
              width: PW,
              height: PH,
              borderRadius: 22,
              overflow: 'hidden',
              background: p.surface,
              border: `1px solid ${hexA(after ? p.accent : p.textColor, after ? 0.5 : 0.14)}`,
              boxShadow: `0 40px 100px rgba(0,0,0,${dark ? 0.55 : 0.14})${after ? `, 0 0 80px ${hexA(p.accent, 0.18)}` : ''}`,
              translate: `0 ${mix(40, 0, stageIn)}px`,
            }}
          >
            {/* window chrome */}
            <div style={{ height: 64, display: 'flex', alignItems: 'center', gap: 12, padding: '0 26px', borderBottom: `1px solid ${hexA(p.textColor, 0.1)}`, fontFamily: FONTS.spacemono, fontSize: 26, color: hexA(p.textColor, 0.6) }}>
              {[0, 1, 2].map((i) => (
                <span key={i} style={{ width: 14, height: 14, borderRadius: '50%', background: hexA(p.textColor, 0.22) }} />
              ))}
              <span style={{ marginLeft: 16 }}>
                {p.path}
                <span style={{ color: after ? p.accent : hexA(p.textColor, 0.6) }}>{after ? '.md' : '.html'}</span>
              </span>
            </div>
            {/* BEFORE: screenshot + scrolling tag soup */}
            {frame < HIT + 14 && (
              <div style={{ position: 'absolute', left: 0, right: 0, top: 64, bottom: 0, overflow: 'hidden', scale: `1 ${mix(1, 0.02, collapse)}`, opacity: 1 - collapse * 0.8, filter: collapse > 0 ? `blur(${collapse * 10}px)` : undefined }}>
                {p.screenshot && <Img src={p.screenshot} style={{ width: '100%', height: 300, objectFit: 'cover', opacity: 0.8, display: 'block' }} />}
                <div style={{ padding: '18px 30px', translate: `0 ${-(scroll % 600)}px`, fontFamily: FONTS.spacemono, fontSize: 25, lineHeight: 1.7 }}>
                  {Array.from({ length: 36 }, (_, i) => {
                    const s = SOUP[Math.floor(rand(i * 3.3) * SOUP.length)];
                    const indent = Math.floor(rand(i * 7.1) * 4) * 22;
                    return (
                      <div key={i} style={{ whiteSpace: 'nowrap', paddingLeft: indent, color: hexA(i % 5 === 0 ? p.accent : p.textColor, i % 5 === 0 ? 0.45 : 0.32) }}>
                        {s}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
            {/* AFTER: clean markdown */}
            {after && (
              <div style={{ position: 'absolute', left: 52, right: 30, top: 120 }}>
                {md.map((l, i) => (
                  <MdLine key={i} line={l} p={p} frame={frame} at={HIT + 14 + i * 6} />
                ))}
              </div>
            )}
          </div>

          {/* Slogan bar stamped across the panel's top edge */}
          {after && (
            <div
              style={{
                position: 'absolute',
                left: PX - 40,
                top: PY - 56,
                rotate: '-4deg',
                scale: String(mix(1.5, 1, stamp)),
                opacity: stampIn,
                background: p.accent,
                color: isDark(p.accent) ? '#FFFFFF' : p.background,
                padding: '16px 30px 8px',
                ...displayFace(p.display),
                fontSize: 96,
                lineHeight: 1,
                textTransform: 'uppercase',
                whiteSpace: 'nowrap',
                boxShadow: `10px 10px 0 ${p.textColor}`,
              }}
            >
              {p.slogan}
            </div>
          )}

          {/* Right column */}
          <div style={{ position: 'absolute', left: RX, top: 190, width: RW }}>
            <div style={{ position: 'relative', height: 40, fontFamily: FONTS.spacemono, fontSize: 30, letterSpacing: '0.28em', textTransform: 'uppercase', color: p.accent }}>
              <div style={{ position: 'absolute', opacity: (1 - prog(frame, HIT, 10)) * prog(frame, 8, 20) }}>{p.eyebrowBefore}</div>
              <div style={{ position: 'absolute', opacity: prog(frame, HIT + 6, 16), translate: `${mix(20, 0, prog(frame, HIT + 6, 20))}px 0` }}>{p.eyebrowAfter}</div>
            </div>
            <div style={{ marginTop: 26, height: 170 }}>
              <Counter value={kb} size={150} p={p} scale={punch} />
            </div>
            <div style={{ position: 'relative', height: 60, marginTop: 6, fontSize: 44, color: hexA(p.textColor, 0.8) }}>
              <div style={{ position: 'absolute', opacity: (1 - prog(frame, SLAM, 10)) * prog(frame, 20, 24) }}>{p.captionBefore}</div>
              <div style={{ position: 'absolute', display: 'flex', alignItems: 'center', gap: 18, opacity: prog(frame, SLAM + 30, 8) }}>
                <span
                  style={{
                    background: p.textColor,
                    color: p.background,
                    padding: '6px 16px 2px',
                    ...displayFace(p.display),
                    fontSize: 46,
                    scale: String(mix(1.4, 1, prog(frame, SLAM + T.beat, 18, ease.backOut))),
                    boxShadow: `6px 6px 0 ${p.accent}`,
                  }}
                >
                  −{saved}%
                </span>
                <span>tokens per page</span>
              </div>
            </div>

            {/* The agent's request, typed on beat 3, answered after the hit */}
            <div
              style={{
                marginTop: 46,
                padding: '24px 30px',
                borderRadius: 16,
                background: hexA(p.surface, 0.85),
                border: `1px solid ${hexA(p.textColor, 0.12)}`,
                fontFamily: FONTS.spacemono,
                fontSize: 30,
                lineHeight: 1.55,
                minHeight: 210,
                opacity: prog(frame, REQ - 10, 14),
                translate: `0 ${mix(24, 0, prog(frame, REQ - 10, 20))}px`,
                whiteSpace: 'pre',
              }}
            >
              <span style={{ color: hexA(p.textColor, 0.85) }}>{reqText}</span>
              {frame < HIT && frame >= REQ && Math.floor(frame / 15) % 2 === 0 && <span style={{ color: p.accent }}>▍</span>}
              <div style={{ color: p.accent, opacity: okIn, translate: `${mix(-16, 0, okIn)}px 0` }}>200 OK · text/markdown · {p.afterKB} KB</div>
            </div>

            {/* Proof points on beats of bar 3 */}
            <div style={{ marginTop: 36, display: 'flex', flexDirection: 'column', gap: 14 }}>
              {[p.proof1, p.proof2, p.proof3].filter(Boolean).map((s, i) => {
                const t = prog(frame, SLAM + T.beats(1.5 + i * 0.5), 18, ease.out);
                return (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 18, fontSize: 44, fontWeight: 500, opacity: t, translate: `${mix(30, 0, t)}px 0`, filter: t < 1 ? `blur(${(1 - t) * 8}px)` : undefined, whiteSpace: 'nowrap' }}>
                    <span style={{ ...displayFace(p.display), color: p.accent, fontSize: 40 }}>#</span>
                    {s}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Impact rings + light burst from the page */}
          <svg style={{ position: 'absolute', inset: 0 }} width={W} height={H}>
            <circle cx={pcx} cy={pcy} r={460 + shock * 900} fill="none" stroke={p.accent} strokeWidth={mix(8, 1, shock)} opacity={frame >= HIT ? (1 - shock) * 0.7 : 0} />
          </svg>
          <Streaks frame={frame} start={HIT} dur={44} direction="out" count={150} width={W} height={H} cx={pcx} cy={pcy} seed={4} intensity={0.9} color={p.accent} highlight={p.pop} />
        </AbsoluteFill>
      )}

      {/* ── End card ── */}
      {endIn && (
        <AbsoluteFill style={{ opacity: 1 - outro, scale: String(mix(1, 1.03, prog(frame, END, OUT - END, ease.inOutSoft))) }}>
          <div
            style={{
              position: 'absolute',
              left: W / 2 - 70,
              top: 160,
              width: 140,
              height: 140,
              borderRadius: '50%',
              display: 'grid',
              placeItems: 'center',
              background: `radial-gradient(circle at 35% 30%, ${p.pop}, ${p.accent} 62%)`,
              boxShadow: `0 0 80px ${hexA(p.accent, 0.5)}`,
              color: isDark(p.accent) ? '#FFFFFF' : p.background,
              ...displayFace(p.display),
              fontSize: 84,
              scale: String(prog(frame, END, 24, ease.backOut)),
              rotate: `${mix(-90, 0, prog(frame, END, 30, ease.out))}deg`,
            }}
          >
            #
          </div>
          <SweepReveal frame={frame} start={END + 6} dur={34} style={titleBlock}>
            <span style={gradientText(`linear-gradient(160deg, ${p.textColor} 0%, ${p.textColor} 45%, ${p.accent} 120%)`, TITLE)}>{p.product}</span>
          </SweepReveal>
          <Glint frame={frame} start={T.bars(4) + T.beats(1)} dur={44} style={titleBlock}>
            {p.product}
          </Glint>
          <WordsIn
            text={p.tagline}
            frame={frame}
            start={END + 26}
            style={{ position: 'absolute', width: W, top: titleTop + TITLE * 1.12 + 20, justifyContent: 'center', fontSize: 54, fontWeight: 500, color: hexA(p.textColor, 0.88) }}
          />
          {/* Agent ticker keeps the hold alive */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              width: W,
              top: H - 130,
              overflow: 'hidden',
              whiteSpace: 'nowrap',
              fontFamily: FONTS.spacemono,
              fontSize: 28,
              letterSpacing: '0.18em',
              textTransform: 'uppercase',
              color: hexA(p.textColor, 0.4),
              opacity: prog(frame, END + 20, 30),
              maskImage: 'linear-gradient(90deg, transparent, black 15%, black 85%, transparent)',
              WebkitMaskImage: 'linear-gradient(90deg, transparent, black 15%, black 85%, transparent)',
            }}
          >
            <div style={{ translate: `${-((frame - END) * 2.2)}px 0` }}>
              {Array.from({ length: 3 }, () => 'GPTBot  #  ClaudeBot  #  PerplexityBot  #  Google-Extended  #  Applebot  #  CCBot  #  Bytespider  #  ').join('')}
            </div>
          </div>
          <div style={{ position: 'absolute', width: W, top: titleTop + TITLE * 1.12 + 130, display: 'flex', justifyContent: 'center' }}>
            <div
              style={{
                fontFamily: FONTS.spacemono,
                fontWeight: 700,
                fontSize: 36,
                padding: '20px 40px',
                color: isDark(p.accent) ? '#FFFFFF' : p.background,
                background: p.accent,
                boxShadow: `8px 8px 0 ${p.textColor}`,
                whiteSpace: 'pre',
                scale: String(prog(frame, END + T.beats(2), 24, ease.backOut)),
                opacity: clamp(prog(frame, END + T.beats(2), 8)),
              }}
            >
              {p.cta}
            </div>
          </div>
        </AbsoluteFill>
      )}

      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at ${(pcx / W) * 100}% 50%, ${hexA('#FFFFFF', Math.max(flash, flash2) * 0.8)} 0%, ${hexA(p.accent, Math.max(flash, flash2) * 0.5)} 25%, transparent 60%)`,
          mixBlendMode: dark ? 'screen' : 'multiply',
          pointerEvents: 'none',
        }}
      />
      <FilmOverlay grain={dark ? 0.06 : 0.035} vignette={dark ? 0.4 : 0.08} frame={frame} />
    </AbsoluteFill>
  );
}
