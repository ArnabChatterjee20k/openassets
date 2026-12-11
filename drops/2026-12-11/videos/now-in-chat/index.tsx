import type { CSSProperties } from 'react';
import { AbsoluteFill, Img, useCurrentFrame } from 'remotion';
import { z } from 'zod';
import { color, font, image, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, Dust, FilmOverlay, Glint, SweepReveal, WordsIn, clamp, displayFace, ease, hexA, keys, mix, prog, tempo, typed } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Now in Chat',
  category: 'announcement',
  description:
    'Feature announcement: a prompt types into a chat window, the reply pops back as a playing video while route stations light on the beat, then the window slides aside for a huge "Now in chat." headline, sub-copy and CTA.',
  tags: ['announcement', 'chat', 'video', 'product', 'launch', 'transit'],
};

// 60 fps on a 120 BPM grid: 1 beat = 30 frames, 1 bar = 120 frames. 4 bars = 8 s.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1920, height: 1080, fps: FPS, durationInFrames: T.bars(4) };

export const schema = z.object({
  brand: text('Brand').default('Reelway'),
  eyebrow: text().default('Reelway 2.0 · Out today'),
  title1: text('Title line 1').default('Now in'),
  title2: text('Title line 2 (accent)').default('chat.'),
  sub: text('Sub-copy').default('Type a prompt, get a finished video. Reply to edit it.'),
  cta: text('Call to action').default('Add to chat  →  reelway.app'),
  prompt: textarea('Prompt typed in the chat').default('Make a 30s vertical promo for our lemonade stand. Upbeat, with captions.'),
  reply: text('Reply label').default("Here's your cut · 0:30 · 9:16"),
  caption: text('Caption on the video').default('Fresh-squeezed. Every Saturday.'),
  stations: text('Route stations (comma separated)').default('Prompt, Script, Scenes, Voice, Premiere'),
  frameImage: image('Video frame image (optional)').default(''),
  font: font('Headline font').default('shoulders'),
  background: color().default('#FFF8E1'),
  surface: color().default('#FFE9A8'),
  ink: color('Ink').default('#1C2B1A'),
  accent: color().default('#FF7A00'),
  accent2: color('Second line').default('#2BB24C'),
  pop: color('Pop').default('#FF3D7F'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'night-line': { background: '#0E1A14', surface: '#18291F', ink: '#EAF2DC', accent: '#B5E550', accent2: '#FF9F43', pop: '#FF3D7F' },
  bauhaus: { background: '#F2EBDD', surface: '#E4D9C4', ink: '#111111', accent: '#D9381E', accent2: '#1D4E9E', pop: '#F2B90F', font: 'anton', title1: 'Edit by', title2: 'chat.', eyebrow: 'New · Chat Edits', sub: 'Say "cut the intro" or "make it vertical". Done in seconds.' },
  sorbet: { background: '#FFEDE1', surface: '#FFD3C2', ink: '#3D0E2A', accent: '#FF4F6D', accent2: '#7B2CBF', pop: '#FFB627', prompt: 'Turn our gift-card offer into a 15s story ad. Warm, cosy, big text.', caption: '20% off gift cards, today only.', eyebrow: 'Holiday ads · made in chat' },
};

type P = z.infer<typeof schema>;

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 140;
};

// Key moments.
const SEND = T.beats(3.5);
const REPLY = T.bars(1); // downbeat of bar 2: the video comes back
const ASIDE = T.bars(2); // downbeat of bar 3: window slides aside, headline
const CTA_AT = T.bars(3) + T.beats(1);
const END = video.durationInFrames;

/** The generated video, playing: the sun rises, the play head runs, captions appear word by word. */
function Player({ p, frame, w, h }: { p: P; frame: number; w: number; h: number }) {
  const play = prog(frame, REPLY + 20, END - REPLY - 20, ease.linear);
  const sunY = mix(190, 96, prog(frame, REPLY, 200, ease.outSoft));
  const words = p.caption.split(' ');
  const shown = Math.max(1, Math.min(words.length, Math.floor((frame - REPLY - 24) / 12) + 1));
  const playBtn = 1 - prog(frame, REPLY + 26, 14, ease.in);
  return (
    <div style={{ position: 'relative', width: w, height: h, borderRadius: 16, overflow: 'hidden', background: p.ink }}>
      {p.frameImage ? (
        <Img src={p.frameImage} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', scale: String(mix(1.08, 1, play)) }} />
      ) : (
        <svg width={w} height={h} viewBox="0 0 420 236" style={{ position: 'absolute', inset: 0 }}>
          <defs>
            <linearGradient id="nic-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={p.surface} />
              <stop offset="1" stopColor="#FFC870" />
            </linearGradient>
          </defs>
          <rect width="420" height="236" fill="url(#nic-sky)" />
          <g transform={`translate(300 ${sunY}) rotate(${frame * 0.4})`}>
            {Array.from({ length: 12 }, (_, i) => (
              <rect key={i} x="-4" y="-86" width="8" height="24" rx="4" fill={p.accent} opacity="0.55" transform={`rotate(${i * 30})`} />
            ))}
          </g>
          <circle cx="300" cy={sunY} r="50" fill={p.accent} />
          <path d="M0 170 Q90 120 190 160 T420 150 V236 H0Z" fill={p.accent2} />
          <path d="M0 196 Q120 160 250 192 T420 186 V236 H0Z" fill="#1F8F3B" opacity="0.85" />
          <g transform="translate(46 96)">
            <rect x="6" y="38" width="96" height="62" fill="#FFF8E1" stroke="#1C2B1A" strokeWidth="3" />
            <rect x="18" y="52" width="72" height="16" fill={p.pop} />
            <path d="M0 38 L10 6 H98 L108 38Z" fill="#FFF8E1" stroke="#1C2B1A" strokeWidth="3" />
            {[0, 1, 2, 3].map((i) => (
              <path key={i} d={`M${14 + i * 22} 6 L${4 + i * 25} 38 H${16 + i * 25} L${26 + i * 22} 6Z`} fill={p.pop} />
            ))}
            <line x1="10" y1="100" x2="10" y2="120" stroke="#1C2B1A" strokeWidth="4" />
            <line x1="98" y1="100" x2="98" y2="120" stroke="#1C2B1A" strokeWidth="4" />
          </g>
        </svg>
      )}
      {/* burned-in captions */}
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: h * 0.07, display: 'flex', justifyContent: 'center' }}>
        <div style={{ background: 'rgba(28,43,26,0.84)', color: '#FFF8E1', fontFamily: FONTS.outfit, fontWeight: 800, fontSize: h * 0.075, padding: `${h * 0.015}px ${h * 0.04}px`, borderRadius: 8, opacity: frame > REPLY + 20 ? 1 : 0 }}>
          {words.slice(0, shown).join(' ')}
        </div>
      </div>
      {/* play button fades as playback starts */}
      <div style={{ position: 'absolute', left: w / 2 - h * 0.13, top: h / 2 - h * 0.13, width: h * 0.26, height: h * 0.26, borderRadius: '50%', background: p.pop, border: '6px solid #FFF8E1', display: 'grid', placeItems: 'center', opacity: playBtn, scale: String(mix(1.4, 1, playBtn)) }}>
        <div style={{ width: 0, height: 0, borderTop: `${h * 0.045}px solid transparent`, borderBottom: `${h * 0.045}px solid transparent`, borderLeft: `${h * 0.07}px solid #FFF8E1`, marginLeft: h * 0.02 }} />
      </div>
      {/* scrubber */}
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 8, background: 'rgba(28,43,26,0.35)' }}>
        <div style={{ width: `${play * 100}%`, height: 8, background: p.accent }} />
      </div>
    </div>
  );
}

/** Transit-style route with stations lighting one per beat from `at`. */
function Route({ p, frame, w, at }: { p: P; frame: number; w: number; at: number }) {
  const st = p.stations.split(',').map((s) => s.trim()).filter(Boolean).slice(0, 6);
  const n = Math.max(2, st.length);
  const pad = 30;
  const step = (w - pad * 2) / (n - 1);
  const fillTo = clamp((frame - at) / (T.beat * (n - 1)));
  const dark = isDark(p.background);
  return (
    <svg width={w} height={96} style={{ display: 'block', overflow: 'visible' }}>
      <line x1={pad} y1={26} x2={w - pad} y2={26} stroke={hexA(p.ink, 0.15)} strokeWidth={18} strokeLinecap="round" />
      <line x1={pad} y1={26} x2={pad + (w - pad * 2) * fillTo} y2={26} stroke={p.accent} strokeWidth={18} strokeLinecap="round" />
      {st.map((s, i) => {
        const x = pad + step * i;
        const on = prog(frame, at + i * T.beat, 14, ease.backOut);
        const last = i === n - 1;
        const r = last ? 22 : 13;
        return (
          <g key={i}>
            <circle cx={x} cy={26} r={r * mix(1, 1.0, on)} fill={on > 0.05 ? (last ? p.pop : p.accent2) : dark ? p.background : '#FFFDF5'} stroke={p.ink} strokeWidth={4.5} />
            {last && on > 0.05 && <path d={`M${x - 7} 15 L${x - 7} 37 L${x + 10} 26Z`} fill="#FFF8E1" />}
            {on > 0 && <circle cx={x} cy={26} r={r + 26 * on} fill="none" stroke={last ? p.pop : p.accent2} strokeWidth={3} opacity={(1 - on) * 0.9} />}
            <text x={x} y={84} textAnchor={i === 0 ? 'start' : last ? 'end' : 'middle'} dx={i === 0 ? -pad + 4 : last ? pad - 4 : 0} fontFamily={FONTS.mono} fontSize={24} fontWeight={700} letterSpacing="2" fill={p.ink} opacity={0.45 + 0.55 * on}>
              {s.toUpperCase()}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

const WIN_W = 1100;
const WIN_H = 900;

function ChatWindow({ p, frame }: { p: P; frame: number }) {
  const dark = isDark(p.background);
  const paper = dark ? p.surface : '#FFFDF5';
  const cps = p.prompt.length / ((SEND - 24) / FPS);
  const shown = typed(frame, 16, FPS, cps, p.prompt);
  const caret = frame < SEND && Math.floor(frame / 15) % 2 === 0;
  const sent = prog(frame, SEND, 12, ease.backOut);
  const reply = prog(frame, REPLY, 22, ease.backOut);
  const vid = prog(frame, REPLY + 4, 26, ease.out);
  const bubble: CSSProperties = { border: `3px solid ${p.ink}`, fontFamily: FONTS.outfit };
  return (
    <div style={{ position: 'relative', width: WIN_W, height: WIN_H, background: paper, border: `4px solid ${p.ink}`, borderRadius: 32, boxShadow: `18px 18px 0 ${p.ink}`, overflow: 'hidden', color: p.ink }}>
      {/* sign-band header */}
      <div style={{ height: 90, background: dark ? p.background : p.ink, display: 'flex', alignItems: 'center', gap: 20, padding: '0 32px', color: dark ? p.ink : '#FFF8E1' }}>
        <div style={{ width: 56, height: 56, borderRadius: '50%', background: p.accent, display: 'grid', placeItems: 'center' }}>
          <div style={{ width: 0, height: 0, borderTop: '13px solid transparent', borderBottom: '13px solid transparent', borderLeft: '20px solid #FFF8E1', marginLeft: 5 }} />
        </div>
        <div style={{ ...displayFace('shoulders'), fontSize: 46, textTransform: 'uppercase', letterSpacing: '0.02em' }}>{p.brand}</div>
        <div style={{ marginLeft: 'auto', fontFamily: FONTS.mono, fontSize: 24, letterSpacing: '0.2em', display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ width: 14, height: 14, borderRadius: '50%', background: p.accent2, opacity: 0.5 + 0.5 * Math.abs(Math.sin(frame / 14)) }} />
          LINE R · LIVE
        </div>
      </div>
      {/* the prompt, typing */}
      <div style={{ position: 'absolute', right: 36, top: 118, maxWidth: 860, ...bubble, background: p.surface, borderRadius: '28px 28px 6px 28px', padding: '20px 30px', fontSize: 44, lineHeight: 1.25, fontWeight: 500, scale: String(mix(1, 1.04, keys(frame, [SEND, SEND + 6, SEND + 16], [0, 1, 0]))), transformOrigin: 'right bottom' }}>
        {shown || ' '}
        {caret && <span style={{ display: 'inline-block', width: 4, height: 44, background: p.accent, marginLeft: 4, verticalAlign: '-6px' }} />}
        {sent > 0 && (
          <span style={{ position: 'absolute', right: -10, bottom: -18, fontFamily: FONTS.mono, fontSize: 20, background: p.ink, color: dark ? p.background : '#FFF8E1', borderRadius: 999, padding: '3px 12px', scale: String(sent) }}>SENT ✓</span>
        )}
      </div>
      {/* before sending: suggestion chips fill the empty thread */}
      {frame < SEND + 10 && (
        <div style={{ position: 'absolute', left: 36, right: 36, top: 330, display: 'flex', flexWrap: 'wrap', gap: 18, opacity: 1 - prog(frame, SEND, 9, ease.in) }}>
          <div style={{ width: '100%', fontFamily: FONTS.mono, fontSize: 24, letterSpacing: '0.22em', opacity: 0.55, marginBottom: 4 }}>TRY ASKING</div>
          {['"Make it vertical"', '"Add captions"', '"Swap the voice"', '"Cut the intro"'].map((s, i) => (
            <div key={s} style={{ ...bubble, borderWidth: 2.5, borderRadius: 999, padding: '14px 26px', fontSize: 34, fontWeight: 500, background: i === 0 ? hexA(p.accent, 0.14) : 'transparent', opacity: prog(frame, 24 + i * 6, 20), translate: `0 ${mix(20, 0, prog(frame, 24 + i * 6, 24))}px` }}>
              {s}
            </div>
          ))}
        </div>
      )}
      {/* thinking: typing dots until the video comes back */}
      {frame >= SEND + 12 && frame < REPLY + 2 && (
        <div style={{ position: 'absolute', left: 116, top: 320, ...bubble, background: dark ? p.background : '#FFFFFF', borderRadius: '6px 28px 28px 28px', padding: '24px 30px', display: 'flex', gap: 14, alignItems: 'center', scale: String(prog(frame, SEND + 12, 10, ease.backOut)), transformOrigin: 'left top' }}>
          {[0, 1, 2].map((i) => (
            <span key={i} style={{ width: 18, height: 18, borderRadius: '50%', background: p.ink, opacity: 0.35 + 0.65 * Math.max(0, Math.sin((frame - i * 5) / 5)), translate: `0 ${-Math.max(0, Math.sin((frame - i * 5) / 5)) * 8}px` }} />
          ))}
          <span style={{ fontFamily: FONTS.mono, fontSize: 24, letterSpacing: '0.16em', marginLeft: 10, opacity: 0.6 }}>WRITING · SHOOTING · VOICING</span>
        </div>
      )}
      {/* reply with the video */}
      {frame >= REPLY - 2 && (
        <>
          <div style={{ position: 'absolute', left: 36, top: 320, width: 64, height: 64, borderRadius: '50%', background: p.accent, border: `3px solid ${p.ink}`, display: 'grid', placeItems: 'center', ...displayFace('shoulders'), fontSize: 38, color: '#FFF8E1', scale: String(reply) }}>R</div>
          <div style={{ position: 'absolute', left: 116, top: 320, ...bubble, background: dark ? p.background : '#FFFFFF', borderRadius: '6px 28px 28px 28px', padding: 20, scale: String(mix(0.6, 1, reply)), opacity: clamp(reply * 2), transformOrigin: 'left top' }}>
            <div style={{ fontFamily: FONTS.mono, fontSize: 28, letterSpacing: '0.06em', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={{ width: 12, height: 12, borderRadius: '50%', background: p.pop }} />
              {p.reply}
            </div>
            <div style={{ clipPath: `inset(${(1 - vid) * 50}% ${(1 - vid) * 50}% round 16px)`, scale: String(mix(1.12, 1, vid)) }}>
              <Player p={p} frame={frame} w={640} h={360} />
            </div>
          </div>
        </>
      )}
      <div style={{ position: 'absolute', left: 40, bottom: 4 }}>
        <Route p={p} frame={frame} w={1020} at={REPLY} />
      </div>
    </div>
  );
}

export default function NowInChat(p: P) {
  const frame = useCurrentFrame();
  const W = video.width;
  const H = video.height;
  const dark = isDark(p.background);

  const enter = prog(frame, 0, 34, ease.out);
  const aside = prog(frame, ASIDE, 42, ease.inOut);
  const outro = prog(frame, END - 32, 32, ease.in);
  const push = mix(1, 1.04, prog(frame, 0, END, ease.inOutSoft));
  const shake = frame >= REPLY && frame < REPLY + 14 ? Math.sin(frame * 3.1) * (1 - (frame - REPLY) / 14) * 8 : 0;
  const burst = prog(frame, REPLY, 46, ease.out);
  const draw = prog(frame, 0, 100, ease.inOutSoft);

  // Window: centred for the demo, then slides left and shrinks for the headline.
  const winX = mix((W - WIN_W) / 2, 70, aside);
  const winY = mix(90, (H - WIN_H * 0.78) / 2 - 20, aside);
  const winS = mix(1, 0.78, aside);
  const vidCx = winX + (116 + 20 + 320) * winS;
  const vidCy = winY + (320 + 20 + 42 + 180) * winS;

  const TITLE = Math.min(226, 1520 / Math.max(p.title1.length, p.title2.length, 5));
  const TS = ASIDE + 22; // title starts once the window has mostly settled
  const float = Math.sin(((frame - ASIDE) / T.bar) * Math.PI * 2) * 8 * aside;
  const tx = 1060;
  const titleStyle: CSSProperties = { ...displayFace(p.font), fontSize: TITLE, lineHeight: 0.88, letterSpacing: '-0.01em', textTransform: 'uppercase', whiteSpace: 'nowrap' };
  const ty = 300;

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, color: p.ink }}>
      <Backdrop
        base={p.background}
        frame={frame}
        grid={{ opacity: dark ? 0.08 : 0.16, size: 44, y: -frame * 0.15, color: dark ? '255,255,255' : '28,43,26' }}
        lift={dark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.7)'}
        glows={[
          { x: vidCx, y: vidCy, size: 1400, color: hexA(p.accent, 0.45), opacity: 0.35 + 0.15 * Math.sin(frame / 40) + burst * (1 - burst) * 1.2 },
          { x: 1650, y: 900, size: 1200, color: hexA(p.accent2, 0.35), opacity: 0.45 },
        ]}
        grain={0}
        vignette={dark ? 0.5 : 0.12}
      />

      <AbsoluteFill style={{ scale: String(push * mix(1, 0.97, outro)), opacity: 1 - outro, translate: `${shake}px ${shake * 0.6}px` }}>
        {/* Vignelli route lines drawing in */}
        <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
          <path d="M 1770 -60 V 70 L 1930 230" fill="none" stroke={p.accent2} strokeWidth={60} strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - draw} />
          <path d="M -60 840 H 300 L 640 500 V -60" fill="none" stroke={p.accent} strokeWidth={60} strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - draw} />
        </svg>
        <Dust frame={frame} width={W} height={H} count={40} color={p.accent} seed={9} speed={0.8} opacity={dark ? 0.5 : 0.35} maxSize={5} />

        {/* shockwave when the video lands */}
        <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
          <circle cx={vidCx} cy={vidCy} r={380 + burst * 700} fill="none" stroke={p.accent} strokeWidth={mix(16, 1, burst)} opacity={frame >= REPLY ? (1 - burst) * 0.8 : 0} />
          <circle cx={vidCx} cy={vidCy} r={380 + prog(frame, REPLY + 6, 50) * 520} fill="none" stroke={p.pop} strokeWidth={4} opacity={frame >= REPLY + 6 ? (1 - prog(frame, REPLY + 6, 50)) * 0.7 : 0} />
        </svg>

        <div style={{ position: 'absolute', left: winX, top: winY + mix(160, 0, enter) + float, opacity: enter, scale: String(winS), transformOrigin: 'top left' }}>
          <ChatWindow p={p} frame={frame} />
        </div>

        {/* headline side */}
        {frame >= ASIDE && (
          <>
            <div style={{ position: 'absolute', left: tx, top: ty - 78, display: 'flex', alignItems: 'center', gap: 16, fontFamily: FONTS.mono, fontWeight: 700, fontSize: 32, letterSpacing: '0.26em', textTransform: 'uppercase', opacity: prog(frame, TS, 20), translate: `${mix(-24, 0, prog(frame, TS, 24))}px 0` }}>
              <span style={{ width: 40, height: 40, borderRadius: '50%', background: p.accent, display: 'grid', placeItems: 'center' }}>
                <span style={{ width: 0, height: 0, borderTop: '9px solid transparent', borderBottom: '9px solid transparent', borderLeft: '14px solid #FFF8E1', marginLeft: 3 }} />
              </span>
              {p.eyebrow}
            </div>
            <SweepReveal frame={frame} start={TS} dur={30} style={{ position: 'absolute', left: tx, top: ty, ...titleStyle }}>
              {p.title1}
            </SweepReveal>
            <SweepReveal frame={frame} start={TS + 6} dur={30} style={{ position: 'absolute', left: tx, top: ty + TITLE * 0.88, ...titleStyle, color: p.accent, textShadow: `${TITLE * 0.035}px ${TITLE * 0.035}px 0 ${p.ink}` }}>
              {p.title2}
            </SweepReveal>
            <Glint frame={frame} start={T.bars(3)} dur={44} style={{ position: 'absolute', left: tx, top: ty + TITLE * 0.88, ...titleStyle }}>
              {p.title2}
            </Glint>
            <WordsIn
              text={p.sub}
              frame={frame}
              start={ASIDE + T.beat}
              style={{ position: 'absolute', left: tx, top: ty + TITLE * 1.86 + 24, width: 780, fontFamily: FONTS.outfit, fontSize: 46, lineHeight: 1.25, fontWeight: 500 }}
            />
            <div
              style={{
                position: 'absolute',
                left: tx,
                top: ty + TITLE * 1.86 + 200,
                fontFamily: FONTS.mono,
                fontWeight: 700,
                fontSize: 34,
                padding: '22px 36px',
                borderRadius: 14,
                background: p.ink,
                color: dark ? p.background : '#FFF8E1',
                boxShadow: `8px 8px 0 ${p.accent}`,
                whiteSpace: 'pre',
                scale: String(prog(frame, CTA_AT, 24, ease.backOut)),
                opacity: clamp(prog(frame, CTA_AT, 8)),
                transformOrigin: 'left center',
              }}
            >
              {p.cta}
            </div>
          </>
        )}
      </AbsoluteFill>

      {/* citrus flash on the downbeat: a warm radial bloom (multiply-safe on light grounds) */}
      <AbsoluteFill style={{ background: `radial-gradient(circle at ${vidCx}px ${vidCy}px, ${hexA(p.surface, keys(frame, [REPLY - 2, REPLY + 2, REPLY + 28], [0, 0.9, 0]))} 0%, ${hexA(p.accent, keys(frame, [REPLY - 2, REPLY + 2, REPLY + 28], [0, 0.35, 0]))} 30%, transparent 62%)`, pointerEvents: 'none' }} />
      <FilmOverlay grain={0.05} vignette={dark ? 0.4 : 0.12} frame={frame} />
    </AbsoluteFill>
  );
}
