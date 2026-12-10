import type { CSSProperties, ReactNode } from 'react';
import { AbsoluteFill, Img, useCurrentFrame } from 'remotion';
import { z } from 'zod';
import { color, image, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, Dust, FilmOverlay, Glint, SweepReveal, WordsIn, clamp, displayFace, ease, hexA, keys, mix, prog, rand, tempo, typed } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Ticket to PR',
  category: 'tech',
  description:
    'Product explainer for Chasen: a support ticket lands and its key phrases highlight on the beat, then it tears along the perforation. The stub becomes a draft PR with diff lines typing in, the customer reply writes itself and a hanko seal stamps it. Ends on the product name and CTA.',
  tags: ['explainer', 'product demo', 'support', 'pull request', 'saas', 'tech'],
};

// 60 fps on a 120 BPM grid: beat = 30 frames, bar = 120. Four bars = 8 s.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1920, height: 1080, fps: FPS, durationInFrames: T.bars(4) };

export const schema = z.object({
  ticketId: text('Ticket number').default('#4821'),
  ticketTag: text('Ticket tag').default('P2 · Billing'),
  ticketSubject: text('Ticket subject').default('CSV export drops the last row'),
  ticketBody: textarea('Ticket body (2 sentences, each highlights on a beat)').default('Since v2.14 our monthly export is missing the final invoice. It blocks our month-end close.'),
  ticketFrom: text('Ticket from').default('Dana K. · Northwind Labs'),
  prId: text('PR label').default('Draft PR #1193'),
  prTitle: text('PR title').default('fix(export): include final row'),
  diff1: text('Diff line (removed)').default('rows.slice(0, -1)'),
  diff2: text('Diff line (added)').default('rows'),
  diff3: text('Diff line (added)').default('test: exports all 1,204 rows'),
  reply: textarea('Customer reply').default('Hi Dana, the fix ships in v2.14.1 today and every row is back in your export. Thanks for the clear report!'),
  replyTo: text('Reply label').default('Draft reply → Dana K.'),
  seal: text('Hanko seal').default('READY'),
  product: text('Product name').default('Chasen'),
  tagline: text().default('Support tickets in. Draft PRs and customer updates out.'),
  cta: text('Call to action').default('Try it free → chasen.dev'),
  background: color().default('#EEF1E6'),
  surface: color().default('#DCE3CC'),
  ink: color('Text').default('#1E2A1A'),
  accent: color().default('#6A8D3A'),
  accent2: color('Highlight').default('#C9A227'),
  pop: color('Seal').default('#E85D3F'),
  paper: color('Ticket paper').default('#FAFBF4'),
  logo: image('Logo (optional)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'forest-night': { background: '#0E1A14', surface: '#18291F', ink: '#EAF2DC', accent: '#B5E550', accent2: '#4E8A5B', pop: '#FF9F43', paper: '#EAF2DC' },
  nordic: { background: '#E9EEF1', surface: '#D3DDE3', ink: '#17242E', accent: '#2F6F8F', accent2: '#A7C4D4', pop: '#E4572E', paper: '#F8FAFB' },
  'auth-bug': {
    ticketId: '#5170', ticketTag: 'P1 · Auth', ticketSubject: 'Dark mode resets after every login',
    ticketBody: 'Every time I sign in the app flips back to light mode. My whole team sees it on Safari 18.',
    ticketFrom: 'Priya S. · Fernhill', prId: 'Draft PR #2208', prTitle: 'fix(prefs): persist theme on login',
    diff1: 'theme = defaults.theme', diff2: 'theme = user.prefs.theme', diff3: 'test: theme survives re-login',
    reply: 'Hi Priya, dark mode now sticks across logins. It ships in 3.8.2 this afternoon. Thanks for flagging it!', replyTo: 'Draft reply → Priya S.',
    background: '#F4E9D8', surface: '#E6D3B3', ink: '#2E2A24', accent: '#D96C3D', accent2: '#E9B44C', pop: '#2C7873', paper: '#FFF8EC',
  },
};

type P = z.infer<typeof schema>;

// Beats
const TEAR = T.bars(1); // 120
const REPLY = T.bars(2); // 240
const STAMP = T.bars(2) + T.beats(3); // 330
const OUTRO = T.bars(3); // 360
const END = video.durationInFrames;

// Ticket geometry (card-local px)
const CW = 1240;
const CH = 440;
const CX = (1920 - CW) / 2;
const CY = 300;
const PX = 700; // perforation
const NR = 30;
const R = 30;

const ticketPath = [
  `M${R},0 H${PX - NR} A${NR},${NR} 0 0 0 ${PX + NR},0 H${CW - R} A${R},${R} 0 0 1 ${CW},${R}`,
  `V${CH - R} A${R},${R} 0 0 1 ${CW - R},${CH} H${PX + NR} A${NR},${NR} 0 0 0 ${PX - NR},${CH} H${R} A${R},${R} 0 0 1 0,${CH - R}`,
  `V${R} A${R},${R} 0 0 1 ${R},0 Z`,
].join(' ');

/** Zigzag tear polygon; `torn` 0 keeps a straight cut hidden under the other half. */
function tear(side: -1 | 1) {
  const z: string[] = [];
  for (let y = -40, i = 0; y <= CH + 40; y += 16, i++) z.push(`${PX + (i % 2 ? 8 : -8)},${y}`);
  const far = side < 0 ? -60 : CW + 60;
  return `${far},-40 ${z.join(' ')} ${far},${CH + 40}`;
}

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 120;
};

/** One half of the ticket: shape + hard offset shadow, clipped at the tear. */
function Half({ side, p, fill, style, children }: { side: -1 | 1; p: P; fill: string; style: CSSProperties; children: ReactNode }) {
  const id = side < 0 ? 'ttp-l' : 'ttp-r';
  const shadow = isDark(p.background) ? p.accent2 : p.ink;
  return (
    <div style={{ position: 'absolute', left: CX, top: CY, width: CW, height: CH, transformOrigin: side < 0 ? '35% 50%' : '78% 50%', ...style }}>
      <svg width={CW} height={CH} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
        <defs>
          <clipPath id={id}>
            <polygon points={tear(side)} />
          </clipPath>
        </defs>
        <g clipPath={`url(#${id})`}>
          <path d={ticketPath} transform="translate(14 16)" fill={shadow} />
          <path d={ticketPath} fill={fill} stroke={isDark(p.background) ? p.background : p.ink} strokeWidth={4} />
        </g>
      </svg>
      {children}
    </div>
  );
}

/** A highlighter swipe behind a phrase, drawn left → right from `at`. */
function Mark({ frame, at, color, children }: { frame: number; at: number; color: string; children: ReactNode }) {
  const k = prog(frame, at, 16, ease.out);
  return (
    <span
      style={{
        backgroundImage: `linear-gradient(${color}, ${color})`,
        backgroundRepeat: 'no-repeat',
        backgroundSize: `${k * 100}% 42%`,
        backgroundPosition: '0 88%',
        boxDecorationBreak: 'clone',
        WebkitBoxDecorationBreak: 'clone',
      }}
    >
      {children}
    </span>
  );
}

export default function TicketToPr(p: P) {
  const frame = useCurrentFrame();
  const dark = isDark(p.background);
  const label: CSSProperties = { fontFamily: FONTS.chakra, fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase' };
  const cardText = dark ? p.background : p.ink;

  // Camera: slow push, a kick on the tear and the stamp.
  const kick = Math.max(keys(frame, [TEAR, TEAR + 3, TEAR + 22], [0, 1, 0], [ease.out, ease.outSoft]), 0.6 * keys(frame, [STAMP, STAMP + 3, STAMP + 18], [0, 1, 0], [ease.out, ease.outSoft]));
  const shakeX = (rand(Math.floor(frame / 2)) - 0.5) * 18 * kick;
  const shakeY = (rand(Math.floor(frame / 2) + 50) - 0.5) * 12 * kick;
  const push = mix(1, 1.04, prog(frame, 0, OUTRO, ease.inOutSoft));

  // Ticket entrance and the tear.
  const enter = prog(frame, 0, 26, ease.out);
  const torn = prog(frame, TEAR, 36, ease.out);
  const lift = prog(frame, REPLY - 6, 30, ease.inOut); // cards move up to make room for the reply
  const leave = prog(frame, OUTRO, 30, ease.in);
  const stageStyle: CSSProperties = {
    position: 'absolute',
    inset: 0,
    translate: `${shakeX}px ${mix(0, -215, lift) + mix(0, -90, leave) + shakeY}px`,
    scale: String(mix(1, 0.74, lift) * mix(1, 0.92, leave)),
    transformOrigin: '50% 47%',
    opacity: 1 - leave,
    filter: leave > 0.01 ? `blur(${leave * 14}px)` : undefined,
  };

  // Split on sentence ends followed by a space, so "v2.14" stays intact.
  const parts = p.ticketBody.split(/(?<=[.!?])\s+/);
  const sentences = parts.length > 2 ? [parts[0], parts.slice(1).join(' ')] : parts;
  const prIn = prog(frame, TEAR + 8, 26, ease.out);
  const diffs = [
    { sign: '−', text: p.diff1, c: p.pop, at: TEAR + T.beats(1) },
    { sign: '+', text: p.diff2, c: p.accent, at: TEAR + T.beats(1.5) },
    { sign: '+', text: p.diff3, c: p.accent, at: TEAR + T.beats(2.5) },
  ];

  // Reply bubble + stamp
  const bubbleIn = prog(frame, REPLY, 28, ease.out);
  const replyText = typed(frame, REPLY + 12, FPS, 84, p.reply);
  const stampT = prog(frame, STAMP, 14, ease.backOut);
  const ring = prog(frame, STAMP, 40, ease.out);

  // Paper scraps flying off the tear (drag + gravity, then they drift).
  const scraps = Array.from({ length: 18 }, (_, i) => {
    const age = frame - TEAR;
    if (age < 0 || age > 110) return null;
    let x = CX + PX + (rand(i * 3.3) - 0.5) * 20;
    let y = CY + 30 + rand(i * 7.1) * (CH - 60);
    let vx = (rand(i * 1.7) - 0.5) * 26;
    let vy = -4 - rand(i * 5.9) * 12;
    for (let k = 0; k < age; k++) {
      vx *= 0.94;
      vy = Math.min(vy * 0.95 + 0.55, 5);
      x += vx;
      y += vy;
    }
    const s = 8 + rand(i * 9.2) * 14;
    return (
      <div
        key={i}
        style={{
          position: 'absolute',
          left: x,
          top: y,
          width: s,
          height: s * 0.7,
          background: i % 4 === 0 ? p.accent2 : p.paper,
          border: `2px solid ${p.ink}`,
          rotate: `${age * (rand(i) * 14 - 7)}deg`,
          opacity: 1 - prog(frame, TEAR + 70, 40, ease.in),
          clipPath: 'polygon(0 0, 100% 20%, 80% 100%, 10% 80%)',
        }}
      />
    );
  });

  const steps = ['01 Read', '02 Draft', '03 Reply'];
  const activeStep = frame < TEAR ? 0 : frame < REPLY ? 1 : 2;
  const hudIn = prog(frame, 6, 24, ease.out) * (1 - prog(frame, OUTRO, 20, ease.in));

  // Outro
  const TITLE = p.product.length > 10 ? 170 : 230;
  const titleTop = p.logo ? 400 : 330;
  const titleBlock: CSSProperties = {
    position: 'absolute',
    left: 0,
    width: 1920,
    top: titleTop,
    textAlign: 'center',
    ...displayFace('dela'),
    fontSize: TITLE,
    lineHeight: 1,
    letterSpacing: '-0.03em',
    whiteSpace: 'nowrap',
  };
  const exit = prog(frame, END - 30, 30, ease.inOut);

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, color: p.ink, fontFamily: FONTS.familjen }}>
      <Backdrop
        base={p.background}
        frame={frame}
        grid={{ opacity: dark ? 0.08 : 0.16, size: 40, y: -frame * 0.15, color: dark ? '234,242,220' : '30,42,26' }}
        lift={dark ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.6)'}
        glows={dark ? [{ x: 960, y: 520, size: 1500, color: hexA(p.accent, 0.3), opacity: 0.6 + 0.2 * Math.sin(frame / 40) }] : []}
        grain={0}
        vignette={dark ? 0.5 : 0.08}
      />
      {/* poster sun disc, breathing */}
      <div
        style={{
          position: 'absolute',
          left: 960 - 470,
          top: 540 - 470,
          width: 940,
          height: 940,
          borderRadius: '50%',
          background: p.surface,
          scale: String(mix(0.85, 1, prog(frame, 0, 40, ease.out)) * (1 + 0.012 * Math.sin(frame / 30)) * mix(1, 1.15, prog(frame, OUTRO, 60, ease.out))),
        }}
      />
      <Dust frame={frame} width={1920} height={1080} count={40} color={p.accent} seed={4} speed={0.7} opacity={dark ? 0.5 : 0.35} maxSize={5} />

      {/* top HUD: brand mark + step tracker */}
      <div style={{ position: 'absolute', left: 90, top: 70, display: 'flex', alignItems: 'center', gap: 16, opacity: hudIn, ...label, fontSize: 28 }}>
        {p.logo ? <Img src={p.logo} style={{ height: 44, objectFit: 'contain' }} /> : <span style={{ width: 44, height: 28, borderRadius: 6, background: p.accent, border: `3px solid ${p.ink}` }} />}
        {p.product}
      </div>
      <div style={{ position: 'absolute', right: 90, top: 64, display: 'flex', gap: 14, opacity: hudIn }}>
        {steps.map((s, i) => (
          <div
            key={s}
            style={{
              ...label,
              fontSize: 26,
              padding: '10px 22px',
              borderRadius: 8,
              border: `3px solid ${p.ink}`,
              background: i === activeStep ? p.ink : 'transparent',
              color: i === activeStep ? p.background : p.ink,
              opacity: i <= activeStep ? 1 : 0.45,
            }}
          >
            {s}
          </div>
        ))}
      </div>

      <AbsoluteFill style={{ scale: String(push) }}>
        <div style={stageStyle}>
          {/* ── left half: the ticket as written ── */}
          <Half
            side={-1}
            p={p}
            fill={p.paper}
            style={{
              opacity: clamp(enter * 1.5),
              translate: `${mix(0, -170, torn)}px ${mix(-80, 0, enter)}px`,
              rotate: `${mix(-5, 0, enter) + mix(0, -3, torn)}deg`,
              filter: enter < 1 ? `blur(${(1 - enter) * 12}px)` : undefined,
            }}
          >
            <div style={{ position: 'absolute', left: 60, top: 50, width: PX - 120, color: dark ? p.background : p.ink }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
                <span style={{ ...label, fontSize: 34 }}>{p.ticketId}</span>
                <span style={{ ...label, fontSize: 24, padding: '6px 16px', borderRadius: 99, background: p.accent2, color: p.ink }}>{p.ticketTag}</span>
              </div>
              <div style={{ fontWeight: 700, fontSize: 56, lineHeight: 1.06, letterSpacing: '-0.015em', marginTop: 24 }}>
                <Mark frame={frame} at={T.beats(1)} color={hexA(p.accent2, 0.75)}>{p.ticketSubject}</Mark>
              </div>
              <div style={{ fontSize: 34, lineHeight: 1.32, marginTop: 18 }}>
                {sentences.slice(0, 2).map((s, i) => (
                  <Mark key={i} frame={frame} at={T.beats(2 + i)} color={hexA(p.accent, 0.35)}>{s.trim() + ' '}</Mark>
                ))}
              </div>
            </div>
          </Half>

          {/* ── right half: the stub, which becomes the draft PR ── */}
          <Half
            side={1}
            p={p}
            fill={torn > 0.05 ? (dark ? p.accent : p.surface) : p.paper}
            style={{
              opacity: clamp(enter * 1.5),
              translate: `${mix(0, 150, torn)}px ${mix(-80, 0, enter) + mix(0, 24, torn)}px`,
              rotate: `${mix(-5, 0, enter) + mix(0, 3, torn)}deg`,
              filter: enter < 1 ? `blur(${(1 - enter) * 12}px)` : undefined,
            }}
          >
            {/* pre-tear stub: status + barcode */}
            <div style={{ position: 'absolute', left: PX + 50, top: 56, opacity: 1 - prog(frame, TEAR, 10), color: cardText }}>
              <div style={{ ...label, fontSize: 26 }}>Status</div>
              <div style={{ ...displayFace('dela'), fontSize: 64, marginTop: 6 }}>OPEN</div>
              <div style={{ display: 'flex', gap: 6, marginTop: 40 }}>
                {Array.from({ length: 22 }, (_, i) => (
                  <span key={i} style={{ width: [4, 8, 3, 12][i % 4], height: 110, background: p.ink }} />
                ))}
              </div>
              <div style={{ ...label, fontSize: 22, marginTop: 14 }}>{p.ticketFrom}</div>
            </div>
            {/* post-tear: the draft PR */}
            <div style={{ position: 'absolute', left: PX + 44, top: 46, width: CW - PX - 88, opacity: prIn, translate: `${mix(30, 0, prIn)}px 0`, color: cardText }}>
              <span style={{ ...label, fontSize: 24, padding: '8px 18px', borderRadius: 99, background: dark ? p.background : p.accent, color: dark ? p.accent : p.paper }}>{p.prId}</span>
              <div style={{ fontWeight: 700, fontSize: 44, lineHeight: 1.08, letterSpacing: '-0.01em', marginTop: 20 }}>{p.prTitle}</div>
              <div style={{ marginTop: 22, display: 'flex', flexDirection: 'column', gap: 10 }}>
                {diffs.map((d, i) => {
                  const k = prog(frame, d.at, 14, ease.out);
                  return (
                    <div
                      key={i}
                      style={{
                        fontFamily: FONTS.mono,
                        fontSize: 26,
                        padding: '6px 14px',
                        borderRadius: 6,
                        background: hexA(d.c, dark ? 0.35 : 0.22),
                        borderLeft: `6px solid ${d.c}`,
                        opacity: k,
                        translate: `${mix(-16, 0, k)}px 0`,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                      }}
                    >
                      {d.sign} {typed(frame, d.at, FPS, 40, d.text)}
                    </div>
                  );
                })}
              </div>
            </div>
          </Half>

          {scraps}

          {/* tear shockwave */}
          <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
            {frame >= TEAR && frame < TEAR + 50 && (
              <ellipse cx={CX + PX} cy={CY + CH / 2} rx={60 + torn * 420} ry={240 + torn * 260} fill="none" stroke={p.accent} strokeWidth={mix(10, 1, torn)} opacity={(1 - torn) * 0.8} />
            )}
          </svg>
        </div>

        {/* reply layer: doesn't lift with the cards, only shares the exit */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            translate: `${shakeX}px ${mix(0, -90, leave) + shakeY}px`,
            opacity: 1 - leave,
            filter: leave > 0.01 ? `blur(${leave * 14}px)` : undefined,
          }}
        >
          {/* ── customer reply ── */}
          {frame >= REPLY - 2 && (
            <div
              style={{
                position: 'absolute',
                left: CX,
                top: 690,
                width: CW,
                minHeight: 230,
                padding: '34px 230px 34px 48px', // right side kept clear for the seal
                borderRadius: 36,
                background: dark ? p.paper : p.ink,
                color: dark ? p.ink : p.paper,
                boxShadow: `14px 16px 0 ${dark ? p.accent2 : p.accent}`,
                opacity: bubbleIn,
                translate: `0 ${mix(80, 0, bubbleIn)}px`,
                scale: String(mix(0.96, 1, bubbleIn)),
              }}
            >
              <div style={{ ...label, fontSize: 26, color: dark ? p.accent2 : p.accent2 }}>{p.replyTo}</div>
              <div style={{ fontSize: 46, lineHeight: 1.25, marginTop: 12, minHeight: 116 }}>
                {replyText}
                <span style={{ opacity: Math.floor(frame / 15) % 2 && replyText.length < p.reply.length + 1 ? 1 : 0 }}>▍</span>
              </div>
            </div>
          )}

          {/* ── hanko seal: the one hit of vermilion ── */}
          {frame >= STAMP - 1 && p.seal && (
            <div style={{ position: 'absolute', left: CX + CW - 220, top: 700, width: 220, height: 220 }}>
              <svg width={220} height={220} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
                <circle cx={110} cy={110} r={100 + ring * 120} fill="none" stroke={p.pop} strokeWidth={mix(8, 1, ring)} opacity={(1 - ring) * 0.7} />
              </svg>
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  borderRadius: '50%',
                  border: `10px solid ${p.pop}`,
                  boxShadow: `inset 0 0 0 10px ${hexA(p.pop, 0)}, inset 0 0 0 16px ${p.pop}`,
                  background: hexA(p.pop, 0.14),
                  display: 'grid',
                  placeItems: 'center',
                  ...displayFace('dela'),
                  fontSize: p.seal.length > 6 ? 30 : 42,
                  color: p.pop,
                  rotate: '-14deg',
                  scale: String(mix(1.7, 1, stampT)),
                  opacity: clamp(stampT * 2),
                }}
              >
                {p.seal}
              </div>
            </div>
          )}
        </div>

        {/* ── outro ── */}
        {frame >= OUTRO + 6 && (
          <>
            {p.logo && (
              <Img
                src={p.logo}
                style={{ position: 'absolute', left: 960 - 70, top: 240, width: 140, height: 140, objectFit: 'contain', opacity: prog(frame, OUTRO + 6, 20), translate: `0 ${mix(30, 0, prog(frame, OUTRO + 6, 30))}px` }}
              />
            )}
            <SweepReveal frame={frame} start={OUTRO + 10} dur={30} style={titleBlock}>
              <span style={{ color: p.ink, textShadow: `10px 12px 0 ${p.accent}` }}>{p.product}</span>
            </SweepReveal>
            <Glint frame={frame} start={OUTRO + T.beats(2)} dur={36} style={titleBlock}>
              {p.product}
            </Glint>
            <WordsIn
              text={p.tagline}
              frame={frame}
              start={OUTRO + 26}
              stagger={3}
              style={{ position: 'absolute', left: 240, width: 1440, top: titleTop + TITLE + 40, justifyContent: 'center', fontSize: 52, fontWeight: 500 }}
            />
            <div style={{ position: 'absolute', width: 1920, top: titleTop + TITLE + 150, display: 'flex', justifyContent: 'center' }}>
              <div
                style={{
                  ...label,
                  fontSize: 36,
                  padding: '20px 40px',
                  borderRadius: 12,
                  background: p.ink,
                  color: p.background,
                  boxShadow: `10px 10px 0 ${p.pop}`,
                  scale: String(prog(frame, OUTRO + T.beats(1.5), 22, ease.backOut)),
                  opacity: clamp(prog(frame, OUTRO + T.beats(1.5), 8)),
                  whiteSpace: 'nowrap',
                }}
              >
                {p.cta}
              </div>
            </div>
          </>
        )}
      </AbsoluteFill>

      <AbsoluteFill style={{ background: p.background, opacity: exit }} />
      <FilmOverlay grain={0.05} vignette={dark ? 0.35 : 0.12} frame={frame} />
    </AbsoluteFill>
  );
}
