import type { CSSProperties } from 'react';
import { AbsoluteFill, Img, useCurrentFrame } from 'remotion';
import { z } from 'zod';
import { color, font, image, text } from '@/lib/params';
import { FONTS, type FontKey } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { FilmOverlay, WordsIn, clamp, displayFace, ease, hexA, keys, mix, prog, shade, tempo } from '@/kit';
import { Block, Blocks, at, camera, onPage, poly, spell, type Cell, type Faces, type V3 } from './blocks';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Meet Tittle',
  category: 'intro',
  description: 'Product intro: a question types itself on a flat plan, the cursor jumps off the page as a yellow cube, the view swings round and the answer is built in blocks. The cube then hops over to dot the i in your name.',
  tags: ['intro', 'product', 'notes app', 'ai agent', 'logo reveal', 'blocks'],
};

// 60 fps on a 120 BPM grid: a beat is 30 frames, a bar 120.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1920, height: 1080, fps: FPS, durationInFrames: T.bars(6) };

export const schema = z.object({
  noteTitle: text('Note title').default('Porto trip'),
  noteLine: text('Note line').default('Hotel booked, 3 nights'),
  question: text('Question').default('When do we fly?'),
  answer: text('Answer (1 short word)').default('friday'),
  source1: text('Source 1').default('Call with Ines'),
  source2: text('Source 2').default('Ticket, page 1'),
  brand: text('Product name (an i gets the cube)').default('tittle'),
  tagline: text('Tagline').default('Your note answers back.'),
  cta: text('Closing line').default('For Mac, 12 January'),
  photo: image('Photo clipped to the note (optional)').default(''),
  font: font('Tagline font').default('nabla'),
  background: color('Drawing board').default('#0F3B8C'),
  sheet: color('Sheet').default('#1A55BD'),
  textColor: color('Text and lines').default('#EAF2FF'),
  face: color('Block front').default('#FFFFFF'),
  side: color('Block side').default('#7FB2FF'),
  pop: color('The cube').default('#FFDD00'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'shift-planner': {
    noteTitle: 'Friday rota', noteLine: 'Bar opens at 5', question: 'Who closes up?', answer: 'mina', source1: 'Rota, week 2', source2: 'Text from Jo', brand: 'shiftly', tagline: 'Ask the rota.', cta: 'Free for one cafe',
    background: '#E9DFC9', sheet: '#FFFDF6', textColor: '#111111', face: '#D9381E', side: '#8F1F0E', pop: '#F2B90F', font: 'rubikmono',
  },
  'coffee-journal': {
    noteTitle: 'Tasting log', noteLine: '11 bags since May', question: 'Which was best?', answer: 'kenya', source1: 'Log, 4 August', source2: 'Log, 19 August', brand: 'sipwise', tagline: 'Your palate, on file.', cta: 'On the App Store',
    background: '#0E1A14', sheet: '#1F4030', textColor: '#EAF2DC', face: '#B5E550', side: '#4E8A5B', pop: '#FF9F43',
  },
  'study-app': {
    noteTitle: 'Cell biology', noteLine: 'Exam in room B12', question: 'Who saw it first?', answer: 'hooke', source1: 'Lecture 1, slide 9', source2: 'Reader, page 14', brand: 'crib', tagline: 'Notes that know.', cta: 'Students, $3 a month',
    background: '#DCD3F0', sheet: '#FBF9FF', textColor: '#231942', face: '#5E4AE3', side: '#33249A', pop: '#F49CBB',
  },
};

type P = z.infer<typeof schema>;

const SEND = T.bars(1);
const BUILD = SEND + T.beats(2);
const DOT = T.bars(2) + T.beats(2);
const LEAVE = T.bars(3) + T.beats(3);
const NAME = T.bars(4);
const LAND = NAME + T.beats(2);

/** Rubik Mono One is monospaced; its advance in em at our tracking. */
const ADV = 0.83;
const NABLA_CSS = `@font-palette-values --tt-flat { font-family: 'Nabla'; override-colors: ${Array.from({ length: 32 }, (_, i) => `${i} currentColor`).join(', ')}; }`;
const WIDE: Partial<Record<FontKey, number>> = { nabla: 0.62, rubikmono: 0.85, unbounded: 0.84, pressstart: 1, bungee: 0.74, dela: 0.78, archivo: 0.68, climate: 1.1, monoton: 0.85, syne: 0.76, bebas: 0.42, anton: 0.46, shoulders: 0.5 };
const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 140;
};
const blend = (a: string, b: string, t: number) => {
  const [x, y] = [a, b].map((h) => parseInt(h.slice(1), 16));
  return `#${[16, 8, 0].map((s) => Math.round(((x >> s) & 255) * (1 - t) + ((y >> s) & 255) * t).toString(16).padStart(2, '0')).join('')}`;
};

const SHEET = { w: 1420, h: 1010 };
const LEFT = 110;
const FOOT = 790; // the answer stands on this line of the page
const NAME_AT: V3 = [2150, 640, 0]; // the name is built beside the note, on the board
const lerp3 = (a: V3, b: V3, t: number): V3 => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];

export default function MeetTittle(p: P) {
  const frame = useCurrentFrame();
  const end = video.durationInFrames;
  const dark = isDark(p.background);
  const ink = p.textColor;

  const faces: Faces = { front: p.face, top: blend(p.face, p.side, 0.42), side: blend(p.side, p.sheet, 0.28) };
  const dotFaces: Faces = { front: p.pop, top: shade(p.pop, 0.42), side: shade(p.pop, -0.28) };

  const answer = spell(p.answer);
  const u = Math.min(46, 1180 / (answer.width + 2));
  const brand = spell(p.brand);
  const bu = Math.min(58, 1230 / (brand.width + 1));
  const nameMid = NAME_AT[0] + (brand.width * bu) / 2;

  // ---- camera: straight down, swing round, glide across to the name ----
  const swing = prog(frame, SEND + 2, 64, ease.inOut);
  const glide = prog(frame, LEAVE, 78, ease.inOut);
  const drift = prog(frame, SEND + 60, 300, ease.linear);
  const turn = mix(mix(0, 21, swing) - drift * 4, 13, glide) - prog(frame, LAND, 200, ease.linear) * 2.4;
  const tilt = mix(mix(90, 50, swing), 36, glide);
  const cam = camera(turn, tilt);
  const qSize = Math.min(92, 1180 / (p.question.length * ADV));
  const typedN = Math.floor(clamp((frame - 14) / 80) * p.question.length);
  const caretX = LEFT + typedN * ADV * qSize + 8;
  const focusA: V3 = lerp3([mix(560, 690, prog(frame, 0, SEND, ease.inOutSoft)), 330, 0], [690, 560, 40], swing);
  const focus = lerp3(focusA, [nameMid, NAME_AT[1] + 110, 120], glide);
  const zoom = mix(mix(1.36 + prog(frame, 0, SEND, ease.linear) * 0.06, 1.1, swing) + drift * 0.07, 1.06, glide) + prog(frame, LAND, 200, ease.linear) * 0.035;
  const thump = (t: number) => (frame >= t ? Math.exp(-(frame - t) / 7) * Math.sin((frame - t) * 1.1) : 0);
  const shakeY = thump(SEND + 1) * 9 + thump(DOT) * 12 + thump(LAND) * 15;
  const o = at(cam, focus);
  const tx = 960 - o[0] * zoom, ty = 540 - o[1] * zoom + shakeY;

  // ---- building ----
  const n = Math.max(1, answer.starts.length);
  const step = Math.min(15, (DOT - BUILD - 24) / n);
  const drop = (start: number) => (k: Cell) => {
    const t0 = start + k.r * 1.6 + (k.c % 3);
    if (frame < t0) return null;
    return (1 - prog(frame, t0, 11, ease.inSoft)) * 300;
  };
  const exit = prog(frame, end - 30, 26, ease.in);
  const answerMove = (k: Cell) => drop(BUILD + k.letter * step)(k);
  const bn = Math.max(1, brand.starts.length);
  const bstep = Math.min(8, 46 / bn);
  const nameMove = (k: Cell) => {
    const d = drop(NAME - 4 + k.letter * bstep)(k);
    return d === null ? null : d;
  };

  // ---- the cube: cursor, builder, dot, traveller, dot ----
  const cubeS = mix(mix(qSize * 0.5, u, prog(frame, SEND, 20)), bu, glide);
  const caretP: V3 = [caretX, 400, 0];
  const dotP: V3 = [LEFT + answer.dot.c * u, FOOT, answer.dot.r * u];
  const nameDot: V3 = [NAME_AT[0] + brand.dot.c * bu, NAME_AT[1], brand.dot.r * bu];
  const over = (i: number): V3 => [LEFT + (answer.starts[clamp(i, 0, n - 1)] + 1) * u, FOOT, 7.6 * u];
  let cube: V3 = caretP;
  let squash = 0;
  if (frame < SEND) cube = caretP;
  else if (frame < BUILD) {
    const t = prog(frame, SEND, BUILD - SEND, ease.inOutSoft);
    cube = lerp3(caretP, over(0), t);
    cube[2] += Math.sin(Math.PI * t) * 260;
    squash = -Math.sin(Math.PI * t) * 0.14;
  } else if (frame < BUILD + n * step) {
    const k = (frame - BUILD) / step, i = Math.floor(k), f = k - i;
    cube = lerp3(over(i), over(Math.min(i + 1, n - 1)), ease.inOutSoft(f));
    cube[2] += Math.sin(Math.PI * f) * 70;
    squash = f < 0.2 ? 0.16 * Math.sin((f / 0.2) * Math.PI) : 0;
  } else if (frame < DOT) {
    const t0 = BUILD + n * step;
    const t = clamp((frame - t0) / (DOT - t0));
    cube = lerp3(over(n - 1), dotP, ease.inOutSoft(Math.min(1, t * 1.25)));
    cube[2] += Math.sin(Math.PI * Math.min(1, t)) * 200 * (1 - t * 0.3);
    if (t > 0.97) cube = dotP;
  } else if (frame < LEAVE - 10) {
    // Dot the i, then two small proud hops while the answer is read.
    const again = [T.bars(3) + T.beats(0.5), T.bars(3) + T.beats(1.5)].reduce((s, t0) => s + (frame > t0 && frame < t0 + 24 ? Math.sin(((frame - t0) / 24) * Math.PI) : 0), 0);
    cube = [dotP[0], dotP[1], dotP[2] + again * 96];
    squash = Math.max(0, thump(DOT)) * 0.3 - again * 0.08;
  } else if (frame < LAND) {
    const t = clamp((frame - LEAVE + 10) / (LAND - LEAVE + 10));
    const e = mix(t, ease.inOut(t), 0.6);
    cube = lerp3(dotP, nameDot, e);
    // Two long hops, the second straight down onto the i.
    cube[2] += t < 0.45 ? Math.sin((t / 0.45) * Math.PI) * 260 + (1 - Math.abs(t - 0.45)) * 0 : Math.sin(((t - 0.45) / 0.55) * Math.PI) * 420;
    squash = -0.1 * Math.sin(t * Math.PI * 2) ** 2;
  } else {
    cube = nameDot;
    squash = Math.max(0, thump(LAND)) * 0.3;
  }
  const blinkOn = frame < SEND - 24 ? Math.floor(frame / 15) % 2 === 0 || (frame > 14 && frame < 94) : true;
  const rise = clamp((frame - SEND) / 12);
  const cubeW = frame < SEND ? qSize * 0.16 : mix(qSize * 0.16, cubeS, rise);
  const size: V3 = [cubeW * (1 + squash * 0.5), mix(qSize * 0.86, cubeS * 1.3, rise), Math.max(0.01, rise * cubeS * (1 - squash))];

  // ---- flat artwork ----
  const flat = (x: number, y: number, size: number, s: string, style: CSSProperties = {}) => (
    <text transform={onPage(cam, x, y)} fontFamily={FONTS.rubikmono} fontSize={Math.min(size, 1190 / (s.length * ADV))} letterSpacing="-0.02em" fill={ink} style={style}>{s}</text>
  );
  const ring = (t0: number, c: V3, col: string, reach = 520) => {
    const t = prog(frame, t0, 42, ease.out);
    if (frame < t0 || t >= 1) return null;
    const r = 40 + t * reach;
    return <polygon points={poly(cam, [[c[0] - r, c[1] - r * 0.6, 0], [c[0] + r, c[1] - r * 0.6, 0], [c[0] + r, c[1] + r * 0.6, 0], [c[0] - r, c[1] + r * 0.6, 0]])} fill="none" stroke={col} strokeWidth={mix(12, 1, t)} opacity={1 - t} />;
  };
  const measure = prog(frame, DOT + 6, 34, ease.inOutSoft);
  const src = (i: number) => prog(frame, DOT + T.beats(1 + i), 22, ease.out);
  const shadowK = prog(frame, BUILD, n * step);
  const nameK = prog(frame, NAME, bn * bstep + 10);
  const sheetUp = mix(0, 1, swing);
  const grid = (x0: number, x1: number, y0: number, y1: number, s: number) => {
    let d = '';
    for (let x = x0; x <= x1; x += s) d += `M${x} ${y0}V${y1}`;
    for (let y = y0; y <= y1; y += s) d += `M${x0} ${y}H${x1}`;
    return d;
  };

  // ---- the key that sends the question ----
  const keyIn = prog(frame, SEND - 34, 18, ease.backOut) * (1 - prog(frame, SEND + 16, 16, ease.in));
  const press = keys(frame, [SEND - 6, SEND, SEND + 10], [0, 1, 0], [ease.in, ease.out]);

  const tag = Math.min(118, 1560 / (p.tagline.length * (WIDE[p.font] ?? 0.58)));
  const copyOut = prog(frame, end - 34, 20, ease.in);
  const titleFace = dark ? p.face : p.textColor;
  const titleSide = dark ? p.side : p.face;

  return (
    <AbsoluteFill style={{ background: p.background, color: ink, overflow: 'hidden' }}>
      <style>{NABLA_CSS}</style>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 62% 66% at 50% 46%, ${hexA(dark ? p.side : '#FFFFFF', dark ? 0.26 : 0.6)}, transparent 78%)` }} />
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <filter id="mt-soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="26" /></filter>
          <filter id="mt-near" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="7" /></filter>
        </defs>
        <g transform={`translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${zoom.toFixed(4)})`}>
          {/* drawing board */}
          <g transform={onPage(cam)} fill="none" stroke={ink}>
            <path d={grid(-1500, 4500, -1500, 2500, 100)} strokeWidth="1" opacity={dark ? 0.09 : 0.1} />
            <path d={grid(-1500, 4500, -1500, 2500, 500)} strokeWidth="2" opacity={dark ? 0.16 : 0.16} />
          </g>

          {/* the note: a pad that turns out to have thickness once the view swings */}
          <polygon points={poly(cam, [[30, 90, 0], [SHEET.w + 90, 90, 0], [SHEET.w + 90, SHEET.h + 110, 0], [30, SHEET.h + 110, 0]])} fill="#000" opacity={0.36 * sheetUp} filter="url(#mt-soft)" />
          {[3, 2, 1].map((k) => (
            <Block key={k} cam={cam} p={[k * 5 * sheetUp, SHEET.h + k * 4 * sheetUp, -k * 24]} s={[SHEET.w, SHEET.h, 17]} faces={{ front: shade(p.sheet, -0.3), top: shade(p.sheet, -0.12), side: shade(p.sheet, -0.45) }} />
          ))}
          <Block cam={cam} p={[0, SHEET.h, -18]} s={[SHEET.w, SHEET.h, 18]} faces={{ front: shade(p.sheet, -0.22), top: p.sheet, side: shade(p.sheet, -0.38) }} />
          <g transform={onPage(cam)} fill="none" stroke={ink}>
            <path d={grid(0, SHEET.w, 0, SHEET.h, 50).replace(/M1400 .*?(?=M)/, '')} strokeWidth="1.2" opacity="0.1" />
            <rect x="34" y="34" width={SHEET.w - 68} height={SHEET.h - 68} strokeWidth="3.5" opacity="0.5" />
          </g>

          {flat(LEFT, 158, 78, p.noteTitle)}
          {flat(LEFT, 246, 44, p.noteLine, { opacity: 0.74 })}
          {/* the question: a plan, outlines only */}
          {flat(LEFT, 400, 92, p.question.slice(0, typedN), { fill: 'none', stroke: ink, strokeWidth: 4, fontSize: qSize })}
          {ring(SEND, caretP, p.pop, 700)}

          {/* footprint, drawn before anything is built */}
          <g transform={onPage(cam)} fill="none" stroke={ink} strokeWidth="3.5">
            <path pathLength={1} strokeDasharray={`${prog(frame, SEND + 20, 34, ease.inOutSoft)} 1`} d={`M${LEFT - 22} ${FOOT + 22}H${LEFT + answer.width * u + 22}V${FOOT - u * 1.3 - 22}H${LEFT - 22}Z`} opacity="0.8" />
            <g opacity={measure * 0.85}>
              <path d={`M${LEFT - 22} ${FOOT + 62}H${mix(LEFT - 22, LEFT + answer.width * u + 22, measure)}M${LEFT - 22} ${FOOT + 46}v32M${mix(LEFT - 22, LEFT + answer.width * u + 22, measure)} ${FOOT + 46}v32`} />
            </g>
          </g>
          {[p.source1, p.source2].map((s, i) => {
            if (!s) return null;
            const t = src(i), x = LEFT - 20 + i * 640;
            const fs = Math.min(38, 520 / (s.length * ADV));
            return (
              <g key={i} opacity={clamp(t * 1.5)} transform={`translate(0 ${(1 - t) * 50})`}>
                <g transform={onPage(cam, x, FOOT + 142)}>
                  <path d="M4 -14l12 13 22 -28" fill="none" stroke={ink} strokeWidth="8" pathLength={1} strokeDasharray={`${prog(frame, DOT + T.beats(1 + i) + 4, 16)} 1`} />
                  <text x="56" fontFamily={FONTS.rubikmono} fontSize={fs} letterSpacing="-0.02em" fill={ink}>{s}</text>
                </g>
              </g>
            );
          })}

          <polygon opacity={0.34 * shadowK} points={poly(cam, [[LEFT + 10, FOOT, 0], [LEFT + answer.width * u * shadowK + 120, FOOT + 54, 0], [LEFT + answer.width * u * shadowK + 120, FOOT - u * 1.3 + 50, 0], [LEFT + 40, FOOT - u * 1.3, 0]])} fill="#000" filter="url(#mt-near)" />
          {ring(DOT, [dotP[0], FOOT, 0], ink, 560)}
          <Blocks cam={cam} word={answer} p={[LEFT, FOOT, 0]} u={u} faces={faces} move={answerMove} />

          {/* the name, built on the board */}
          {frame > LEAVE && (
            <>
              <g transform={onPage(cam)} fill="none" stroke={ink} strokeWidth="3.5" opacity={prog(frame, LEAVE + 10, 30) * (1 - exit)}>
                <rect x={NAME_AT[0] - 30} y={NAME_AT[1] - bu * 1.3 - 30} width={brand.width * bu + 60} height={bu * 1.3 + 60} strokeDasharray="18 13" opacity="0.7" />
              </g>
              <polygon opacity={0.36 * nameK * (1 - exit)} points={poly(cam, [[NAME_AT[0] + 10, NAME_AT[1], 0], [NAME_AT[0] + brand.width * bu + 190, NAME_AT[1] + 80, 0], [NAME_AT[0] + brand.width * bu + 190, NAME_AT[1] - bu * 1.3 + 70, 0], [NAME_AT[0] + 50, NAME_AT[1] - bu * 1.3, 0]])} fill="#000" filter="url(#mt-near)" />
              {ring(LAND, [nameDot[0], NAME_AT[1], 0], p.pop, 900)}
              <g opacity={1 - exit}>
                <Blocks cam={cam} word={brand} p={NAME_AT} u={bu} faces={faces} move={(k) => {
                  const d = nameMove(k);
                  return d === null ? null : d + exit * (200 + k.c * 26);
                }} />
              </g>
            </>
          )}

          {/* ground shadow of the cube while it is in the air */}
          {frame > SEND && frame < LAND && cube[2] > 20 && (
            <polygon points={poly(cam, [[cube[0], cube[1], 0], [cube[0] + cubeS, cube[1], 0], [cube[0] + cubeS, cube[1] - cubeS, 0], [cube[0], cube[1] - cubeS, 0]])} fill="#000" opacity={0.3 * clamp(1 - cube[2] / 900)} filter="url(#mt-near)" />
          )}
          {blinkOn && <Block cam={cam} p={[cube[0], cube[1] + (1 - rise) * 8, cube[2] + exit * 620]} s={size} faces={rise < 0.05 ? { front: p.pop, top: p.pop, side: p.pop } : dotFaces} />}
        </g>
      </svg>

      {/* optional photo, clipped to the top right of the note */}
      {p.photo && (
        <div style={{ position: 'absolute', left: 0, top: 0, width: 330, height: 250, transformOrigin: '0 0', transform: (() => { const q = at(cam, [1030, 66, 2]); return `matrix(${cam.x[0] * zoom}, ${cam.x[1] * zoom}, ${cam.y[0] * zoom}, ${cam.y[1] * zoom}, ${tx + q[0] * zoom}, ${ty + q[1] * zoom})`; })(), padding: 12, background: '#FFFFFF', boxShadow: '0 10px 24px rgba(0,0,0,.35)' }}>
          <Img src={p.photo} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
        </div>
      )}

      {/* the Return key */}
      {keyIn > 0.01 && (
        <svg width={300} height={290} viewBox="0 0 300 290" style={{ position: 'absolute', right: 150, bottom: 96, scale: String(keyIn), overflow: 'visible' }}>
          <rect x="14" y="52" width="272" height="226" rx="34" fill={p.side} stroke={dark ? shade(p.background, -0.4) : ink} strokeWidth="6" />
          <g transform={`translate(0 ${press * 30})`}>
            <rect x="14" y="14" width="272" height="226" rx="34" fill={p.face} stroke={dark ? shade(p.background, -0.4) : ink} strokeWidth="6" />
            <path d="M216 76v66H92M128 102l-40 40 40 40" fill="none" stroke={isDark(p.face) ? '#FFFFFF' : p.background} strokeWidth="24" strokeLinecap="square" />
          </g>
        </svg>
      )}

      {/* promise and date */}
      {frame > LAND && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 742, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 34, opacity: 1 - copyOut, translate: `0 ${copyOut * 40}px` }}>
          <WordsIn text={p.tagline} frame={frame} start={LAND + 8} stagger={6} rise={46} style={{ ...displayFace(p.font), ...(p.font === 'nabla' ? ({ fontPalette: '--tt-flat' } as CSSProperties) : { letterSpacing: '-0.03em' }), fontSize: tag, lineHeight: 1.05, color: titleFace, whiteSpace: 'nowrap', justifyContent: 'center', flexWrap: 'nowrap', textShadow: Array.from({ length: 8 }, (_, i) => `${-(i + 1) * 0.55}px ${i + 1}px 0 ${titleSide}`).join(', ') }} />
          {p.cta && (
            <div style={{ fontFamily: FONTS.rubikmono, fontSize: 46, letterSpacing: '-0.03em', padding: '20px 36px', color: dark ? p.background : '#FFFFFF', background: p.textColor, boxShadow: `-8px 13px 0 ${titleSide}`, scale: String(prog(frame, LAND + T.beats(1), 20, ease.backOut)) }}>{p.cta}</div>
          )}
        </div>
      )}
      <FilmOverlay grain={dark ? 0.05 : 0.03} vignette={dark ? 0.3 : 0.06} frame={frame} />
    </AbsoluteFill>
  );
}
