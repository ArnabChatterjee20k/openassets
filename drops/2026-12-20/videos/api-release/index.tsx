import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, image, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, Dust, FilmOverlay, Glint, SweepReveal, clamp, displayFace, ease, hexA, keys, mix, prog, rand, tempo, typed } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'API Release',
  category: 'tech',
  description:
    'Developer release film: CLI lines type out on the beat, the batch call hits with a 200 OK, 120 supplier payouts tick off while the total counts up, then the API name lands in neon signage with spec chips and a docs CTA.',
  tags: ['api', 'release', 'developer', 'fintech', 'changelog', 'terminal'],
};

const FPS = 60;
const T = tempo(FPS, 120); // beat = 30 frames, bar = 120
export const video: VideoConfig = { width: 1920, height: 1080, fps: FPS, durationInFrames: T.bars(4) };

export const schema = z.object({
  commands: textarea('Terminal lines (one per line)').default('$ tola payouts send \\\n    --file suppliers_dec.csv \\\n    --currency auto --notify sms'),
  response: text('Response line').default('✓ 200 OK · batch_0412 · 120 payouts queued'),
  batchName: text('Batch label').default('batch_0412 · Dec suppliers'),
  total: text('Batch total').default('₦48,200,000'),
  count: text('Payout count').default('120'),
  eyebrow: text('Eyebrow').default('Tola Developers · New release'),
  title: text('Release name').default('Payouts API v2'),
  highlight: text('Neon word (from title)').default('v2'),
  chip1: text('Spec chip 1').default('120 payouts / call'),
  chip2: text('Spec chip 2').default('NGN · KES · GHS · USD'),
  chip3: text('Spec chip 3').default('Webhooks < 2s'),
  cta: text('Call to action').default('docs.tola.africa/payouts'),
  footer: text('Footer').default('v2.0.0 · 20 Dec 2026 · full changelog in docs'),
  screenshot: image('Dashboard screenshot (optional)').default(''),
  background: color('Background').default('#FDF3F8'),
  surface: color('Surface').default('#F7DDEB'),
  ink: color('Ink').default('#3A1F4A'),
  accent: color('Neon').default('#FF7EB6'),
  accent2: color('Second neon').default('#8A7BFF'),
  pop: color('Paid').default('#4FD1C5'),
  terminal: color('Terminal').default('#2A1436'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  night: { background: '#2B1B2E', surface: '#45293F', ink: '#FFE9D6', accent: '#FF8E5E', accent2: '#E5487A', pop: '#FFD27F', terminal: '#160C17' },
  kenya: { total: 'KES 3,412,000', batchName: 'batch_0977 · Nairobi distributors', response: '✓ 200 OK · batch_0977 · 64 payouts queued', count: '64', accent: '#8A7BFF', accent2: '#FF7EB6' },
  citrus: { title: 'Collections API', highlight: 'Collections', background: '#FFF8E1', surface: '#FFE9A8', ink: '#1C2B1A', accent: '#FF7A00', accent2: '#2BB24C', pop: '#FF3D7F', terminal: '#1C2B1A', commands: '$ tola links create \\\n    --amount 25000 --currency NGN \\\n    --channels card,transfer,ussd', response: '✓ 201 Created · link_9f2 · pay.tola.africa/9f2', chip1: 'Card · Transfer · USSD', chip2: 'Settles T+0', chip3: 'Auto-reconciled', cta: 'docs.tola.africa/collections' },
};

type P = z.infer<typeof schema>;

const SUPPLIERS = [
  ['Adaeze Fabrics', 'NGN'],
  ['Kibo Distributors', 'KES'],
  ['Kumasi Pharma', 'GHS'],
  ["Ola's Cold Room", 'NGN'],
  ['Mama Nkechi Foods', 'NGN'],
  ['Nairobi Fresh', 'KES'],
  ['Tema Port Logistics', 'GHS'],
  ['Eko Plastics', 'NGN'],
  ['Lekki Pharmacy', 'NGN'],
  ['Accra Print Hub', 'GHS'],
  ['Kano Grains Co.', 'NGN'],
  ['Mombasa Freight', 'USD'],
];

/** Count a formatted amount like "₦48,200,000" up from zero, keeping its prefix/suffix. */
function countUp(total: string, t: number) {
  const m = total.match(/^(\D*)([\d,]+)(.*)$/);
  if (!m) return total;
  const v = parseInt(m[2].replace(/,/g, ''), 10);
  return `${m[1]}${Math.round(v * t).toLocaleString('en-US')}${m[3]}`;
}

function Chip({ label, frame, at, p }: { label: string; frame: number; at: number; p: P }) {
  if (!label) return null;
  const s = prog(frame, at, 22, ease.backOut);
  return (
    <div
      style={{
        fontFamily: FONTS.vt323,
        fontSize: 48,
        lineHeight: 1,
        padding: '14px 28px 16px',
        borderRadius: 999,
        background: p.surface,
        color: p.ink,
        border: `4px solid ${p.ink}`,
        boxShadow: `6px 8px 0 ${p.ink}`,
        whiteSpace: 'nowrap',
        scale: String(mix(0.6, 1, s)),
        opacity: clamp(prog(frame, at, 8)),
        translate: `0 ${mix(30, 0, s)}px`,
      }}
    >
      <span style={{ color: p.accent2 }}>▸ </span>
      {label}
    </div>
  );
}

export default function ApiRelease(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const HIT = T.bars(1);
  const TITLE = T.bars(2);
  const CTA = T.bars(3);
  const END = video.durationInFrames;

  const lines = p.commands.split('\n').slice(0, 4);
  const respAt = T.beats(3);

  // Scene A: terminal centred, then slides left at the hit while the payouts panel arrives.
  const slide = prog(frame, HIT - 4, 34, ease.inOut);
  const termW = 1040;
  const termX = mix((W - termW) / 2, 110, slide);
  const enter = prog(frame, 0, 26, ease.out);
  const shake = frame >= HIT && frame < HIT + 14 ? Math.sin(frame * 2.1) * (1 - (frame - HIT) / 14) * 10 : 0;
  const back = prog(frame, TITLE - 8, 30, ease.inOut);
  const outro = prog(frame, END - 30, 30, ease.in);
  const flash = keys(frame, [HIT - 2, HIT + 2, HIT + 24], [0, 0.85, 0], [ease.out, ease.outSoft]);
  const flash2 = keys(frame, [TITLE - 2, TITLE + 2, TITLE + 22], [0, 0.6, 0], [ease.out, ease.outSoft]);

  // Payout progress: one bar from the hit.
  const paidT = prog(frame, HIT + 8, T.bars(1) - 16, ease.inOutSoft);
  const n = Math.max(1, parseInt(p.count, 10) || 120);
  const paid = Math.round(paidT * n);
  const rowH = 72;
  const listLen = Math.min(n, 40);
  const panelX = 1200;
  const panelW = 620;
  const panelIn = prog(frame, HIT + 4, 30, ease.out);

  const titleSize = Math.min(170, 1640 / Math.max(6, p.title.length * 0.8));
  const hl = p.highlight.trim().toLowerCase();
  const titleWords = p.title.split(' ');
  const titleBlock = {
    position: 'absolute' as const,
    left: 0,
    width: W,
    top: 310,
    textAlign: 'center' as const,
    ...displayFace('bungee'),
    fontSize: titleSize,
    lineHeight: 1,
    textTransform: 'uppercase' as const,
    whiteSpace: 'nowrap' as const,
  };
  const tubeW = prog(frame, TITLE + 22, 34, ease.inOutSoft);
  const push = mix(1, 1.04, prog(frame, TITLE, END - TITLE, ease.inOutSoft));

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, color: p.ink, fontFamily: FONTS.outfit }}>
      <Backdrop
        base={p.background}
        frame={frame}
        grid={{ opacity: 0.16, size: 44, y: -frame * 0.15, color: '58,31,74' }}
        lift="rgba(255,255,255,0.7)"
        glows={[
          { x: W * 0.3, y: H * 0.45, size: 1300, color: hexA(p.accent, 0.55), opacity: 0.55 + 0.15 * Math.sin(frame / 40) },
          { x: W * 0.85, y: H * 0.2, size: 1200, color: hexA(p.accent2, 0.5), opacity: 0.6 },
          { x: W * 0.7, y: H * 1.0, size: 1000, color: hexA(p.pop, 0.4), opacity: prog(frame, HIT, 60) * 0.7 },
        ]}
        grain={0}
        vignette={0.08}
      />
      <Dust frame={frame} width={W} height={H} count={40} color={p.accent} seed={4} opacity={0.5} speed={0.7} />

      <AbsoluteFill style={{ opacity: 1 - outro, scale: String(push) }}>
        {/* ── Scene A: terminal + payouts ── */}
        <AbsoluteFill style={{ opacity: mix(1, 0.16, back), scale: String(mix(1, 0.92, back)), filter: back > 0.01 ? `blur(${back * 8}px)` : undefined, translate: `${shake}px 0` }}>
          {/* opening caption with a beat-pulsing live dot */}
          <div
            style={{
              position: 'absolute',
              left: termX,
              top: 140,
              display: 'flex',
              alignItems: 'center',
              gap: 18,
              fontFamily: FONTS.vt323,
              fontSize: 46,
              letterSpacing: '0.2em',
              textTransform: 'uppercase',
              opacity: prog(frame, 6, 20) * (1 - prog(frame, HIT - 10, 20)),
            }}
          >
            <span style={{ width: 22, height: 22, borderRadius: '50%', background: p.accent, boxShadow: `0 0 ${10 + 20 * (1 - ((frame % T.beat) / T.beat))}px ${p.accent}` }} />
            {p.eyebrow} · sandbox
          </div>
          <div
            style={{
              position: 'absolute',
              left: termX,
              top: 230,
              width: termW,
              height: 560,
              borderRadius: 28,
              background: p.terminal,
              border: `4px solid ${p.ink}`,
              boxShadow: `14px 18px 0 ${p.ink}, 0 0 90px ${hexA(p.accent, 0.45)}`,
              opacity: enter,
              translate: `0 ${mix(50, 0, enter)}px`,
              overflow: 'hidden',
            }}
          >
            <div style={{ height: 64, display: 'flex', alignItems: 'center', gap: 14, padding: '0 28px', borderBottom: `2px solid ${hexA('#ffffff', 0.1)}` }}>
              {[p.accent, p.accent2, p.pop].map((c) => (
                <div key={c} style={{ width: 20, height: 20, borderRadius: '50%', background: c }} />
              ))}
              <div style={{ marginLeft: 18, fontFamily: FONTS.vt323, fontSize: 34, color: hexA('#ffffff', 0.55) }}>tola — zsh — api.tola.africa</div>
            </div>
            <div style={{ padding: '34px 48px', fontFamily: FONTS.vt323, fontSize: 52, lineHeight: 1.3, color: '#FBE9F3', whiteSpace: 'pre' }}>
              {lines.map((l, i) => {
                const at = 8 + i * T.beat;
                const shown = typed(frame, at, FPS, 70, l);
                const caret = frame >= at && shown.length < l.length;
                return (
                  <div key={i} style={{ color: i === 0 ? '#FFFFFF' : hexA('#FBE9F3', 0.85) }}>
                    {shown}
                    {caret && <span style={{ background: p.accent, color: p.accent }}>_</span>}
                  </div>
                );
              })}
              <div style={{ color: p.pop, marginTop: 18, textShadow: `0 0 16px ${hexA(p.pop, 0.7)}` }}>
                {typed(frame, respAt, FPS, 90, p.response)}
                {frame >= respAt + 30 && frame < HIT + 200 && Math.floor(frame / 15) % 2 === 0 && <span style={{ color: p.accent }}> █</span>}
              </div>
            </div>
          </div>
          {/* shockwave off the response line at the hit */}
          <svg style={{ position: 'absolute', inset: 0 }} width={W} height={H}>
            <circle cx={termX + 300} cy={640} r={60 + prog(frame, HIT, 50) * 900} fill="none" stroke={p.accent} strokeWidth={mix(10, 1, prog(frame, HIT, 50))} opacity={frame >= HIT ? (1 - prog(frame, HIT, 50)) * 0.7 : 0} />
          </svg>

          {/* payouts panel */}
          {frame >= HIT && (
            <div
              style={{
                position: 'absolute',
                left: panelX,
                top: 170,
                width: panelW,
                height: 740,
                borderRadius: 28,
                background: p.surface,
                border: `4px solid ${p.ink}`,
                boxShadow: `14px 18px 0 ${p.ink}`,
                overflow: 'hidden',
                opacity: panelIn,
                translate: `${mix(220, 0, panelIn)}px 0`,
              }}
            >
              <div style={{ padding: '26px 32px 18px', borderBottom: `3px solid ${p.ink}` }}>
                <div style={{ fontFamily: FONTS.vt323, fontSize: 36, letterSpacing: '0.06em', color: hexA(p.ink, 0.8) }}>{p.batchName}</div>
                <div style={{ ...displayFace('bungee'), fontSize: p.total.length > 11 ? 46 : 58, lineHeight: 1.1, marginTop: 6, whiteSpace: 'nowrap' }}>{countUp(p.total, paidT)}</div>
                <div style={{ marginTop: 14, height: 16, borderRadius: 99, background: hexA(p.ink, 0.12), overflow: 'hidden' }}>
                  <div style={{ width: `${paidT * 100}%`, height: '100%', background: `linear-gradient(90deg, ${p.accent2}, ${p.accent})` }} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: FONTS.vt323, fontSize: 34, marginTop: 8 }}>
                  <span>
                    {paid}/{n} paid
                  </span>
                  <span style={{ color: paidT >= 1 ? p.ink : hexA(p.ink, 0.5) }}>{paidT >= 1 ? '✓ settled' : 'sending…'}</span>
                </div>
              </div>
              {p.screenshot ? (
                <Img src={p.screenshot} style={{ width: '100%', height: 470, objectFit: 'cover', display: 'block' }} />
              ) : (
                <div style={{ position: 'relative', height: 470, overflow: 'hidden' }}>
                  <div style={{ translate: `0 ${-paidT * (listLen - 6) * rowH}px` }}>
                    {Array.from({ length: listLen }, (_, i) => {
                      const [name, cur] = SUPPLIERS[i % SUPPLIERS.length];
                      const amt = Math.round(40 + rand(i * 3.3) * 900) * 1000;
                      // rows tick just before they scroll past the bottom of the window
                      const done = paidT >= 1 || i < paidT * (listLen - 6) + 4.5;
                      const c = [p.accent, p.accent2, p.pop][i % 3];
                      return (
                        <div key={i} style={{ height: rowH, display: 'flex', alignItems: 'center', gap: 18, padding: '0 30px', borderBottom: `2px solid ${hexA(p.ink, 0.1)}` }}>
                          <div style={{ width: 40, height: 40, borderRadius: '50%', background: c, border: `3px solid ${p.ink}`, flex: 'none' }} />
                          <div style={{ flex: 1, fontSize: 32, fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{name}</div>
                          <div style={{ fontFamily: FONTS.vt323, fontSize: 36 }}>
                            {cur} {amt.toLocaleString('en-US')}
                          </div>
                          <div
                            style={{
                              width: 36,
                              height: 36,
                              borderRadius: '50%',
                              flex: 'none',
                              display: 'grid',
                              placeItems: 'center',
                              fontWeight: 800,
                              fontSize: 22,
                              background: done ? p.pop : 'transparent',
                              border: `3px solid ${done ? p.ink : hexA(p.ink, 0.25)}`,
                            }}
                          >
                            {done ? '✓' : ''}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 90, background: `linear-gradient(transparent, ${p.surface})` }} />
                </div>
              )}
            </div>
          )}
        </AbsoluteFill>

        {/* ── Scene B: the release, in neon signage ── */}
        {frame >= TITLE - 8 && (
          <>
            <div
              style={{
                position: 'absolute',
                width: W,
                top: 236,
                textAlign: 'center',
                fontFamily: FONTS.vt323,
                fontSize: 50,
                letterSpacing: '0.28em',
                textTransform: 'uppercase',
                color: p.ink,
                opacity: prog(frame, TITLE + 4, 20),
                translate: `0 ${mix(16, 0, prog(frame, TITLE + 4, 24))}px`,
              }}
            >
              {p.eyebrow}
            </div>
            <SweepReveal frame={frame} start={TITLE} dur={30} style={titleBlock}>
              {titleWords.map((w, i) => {
                const on = hl && w.toLowerCase() === hl;
                return (
                  <span key={i} style={on ? { color: p.accent, textShadow: `7px 9px 0 ${p.ink}, 0 0 40px ${hexA(p.accent, 0.85)}` } : { color: p.ink, textShadow: `7px 9px 0 ${hexA(p.accent, 0.55)}` }}>
                    {w}
                    {i < titleWords.length - 1 ? ' ' : ''}
                  </span>
                );
              })}
            </SweepReveal>
            <Glint frame={frame} start={CTA + 24} dur={44} style={titleBlock}>
              {p.title}
            </Glint>
            {/* neon tube underline drawing out from the centre */}
            <svg style={{ position: 'absolute', left: 0, top: 0 }} width={W} height={H}>
              <defs>
                <filter id="ar-glow" x="-20%" y="-200%" width="140%" height="500%">
                  <feGaussianBlur stdDeviation="9" />
                </filter>
              </defs>
              {tubeW > 0 && (
                <g>
                  <line x1={W / 2 - 520 * tubeW} x2={W / 2 + 520 * tubeW} y1={540} y2={540} stroke={p.accent2} strokeWidth={18} strokeLinecap="round" filter="url(#ar-glow)" opacity={0.8} />
                  <line x1={W / 2 - 520 * tubeW} x2={W / 2 + 520 * tubeW} y1={540} y2={540} stroke={p.accent2} strokeWidth={9} strokeLinecap="round" />
                  <line x1={W / 2 - 520 * tubeW} x2={W / 2 + 520 * tubeW} y1={540} y2={540} stroke="#FFF6FB" strokeWidth={3} strokeLinecap="round" opacity={0.9 - 0.25 * (Math.floor(frame / 7) % 5 === 0 ? 1 : 0)} />
                </g>
              )}
            </svg>
            <div style={{ position: 'absolute', width: W, top: 600, display: 'flex', justifyContent: 'center', gap: 34 }}>
              <Chip label={p.chip1} frame={frame} at={TITLE + T.beats(1)} p={p} />
              <Chip label={p.chip2} frame={frame} at={TITLE + T.beats(2)} p={p} />
              <Chip label={p.chip3} frame={frame} at={TITLE + T.beats(3)} p={p} />
            </div>
            <div style={{ position: 'absolute', width: W, top: 760, display: 'flex', justifyContent: 'center' }}>
              <div
                style={{
                  fontFamily: FONTS.outfit,
                  fontWeight: 800,
                  fontSize: 50,
                  padding: '22px 50px',
                  borderRadius: 999,
                  background: p.accent,
                  color: p.ink,
                  border: `4px solid ${p.ink}`,
                  boxShadow: `8px 10px 0 ${p.ink}, 0 0 60px ${hexA(p.accent, 0.55)}`,
                  scale: String(prog(frame, CTA, 24, ease.backOut)),
                  opacity: clamp(prog(frame, CTA, 8)),
                  whiteSpace: 'nowrap',
                }}
              >
                {p.cta} →
              </div>
            </div>
            <div style={{ position: 'absolute', width: W, top: 920, textAlign: 'center', fontFamily: FONTS.vt323, fontSize: 44, color: hexA(p.ink, 0.75), opacity: prog(frame, CTA + T.beats(1), 24) }}>{p.footer}</div>
          </>
        )}
      </AbsoluteFill>

      <AbsoluteFill style={{ background: `radial-gradient(circle at 40% 55%, ${hexA('#ffffff', flash)} 0%, ${hexA(p.accent, flash * 0.5)} 30%, transparent 65%)`, mixBlendMode: 'screen' }} />
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 40%, ${hexA(p.accent2, flash2 * 0.6)} 0%, transparent 60%)`, mixBlendMode: 'screen' }} />
      <FilmOverlay grain={0.04} vignette={0.12} frame={frame} />
    </AbsoluteFill>
  );
}
