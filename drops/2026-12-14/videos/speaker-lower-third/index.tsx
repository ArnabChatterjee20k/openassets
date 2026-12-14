import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, font, image, select, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { FilmOverlay, clamp, displayFace, ease, hexA, keys, mix, prog, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Speaker Lower Third',
  category: 'lower-third',
  description:
    'Neo-brutalist Memphis lower third for interview and explainer footage: a coral name slab slams in on a hard ink shadow, the title chip and episode tag land on beats, a squiggle draws, then it all wipes out.',
  tags: ['lower third', 'name', 'interview', 'explainer', 'fintech', 'memphis'],
};

// 60 fps on a 120 BPM grid: 1 beat = 30 frames. 6 s = 12 beats.
const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1920, height: 1080, fps: FPS, durationInFrames: T.beats(12) };

export const schema = z.object({
  name: text('Name').default('Dana Okafor'),
  title: text('Title').default('Co-founder & CEO, Pinch'),
  tag: text('Episode tag (empty to hide)').default('Explainer · Ep. 04 · Instant transfers'),
  initials: text('Initials (no headshot)').default('DO'),
  headshot: image('Headshot (optional)').default(''),
  footage: image('Background footage still (optional)').default(''),
  side: select(['left', 'right'], 'Side').default('left'),
  font: font('Name font').default('archivo'),
  slab: color('Name slab').default('#FF6F91'),
  ink: color().default('#1A1A2E'),
  paper: color('Chip paper').default('#FFF6E9'),
  tagColor: color('Tag').default('#00B3A4'),
  pop: color('Avatar').default('#FFC93C'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  teal: { slab: '#00B3A4', tagColor: '#FF6F91', name: 'Marcus Lindqvist', title: 'Head of Fraud & Risk, Pinch', initials: 'ML' },
  right: { side: 'right', name: 'Priya Raman', title: 'Product Lead, Savings Pots', initials: 'PR', tag: 'How Round-ups work' },
  swiss: { slab: '#E3000F', ink: '#0A0A0A', paper: '#F5F5F0', tagColor: '#0A0A0A', pop: '#F5F5F0', tag: '' },
};

type P = z.infer<typeof schema>;

/** Stand-in "studio" when no footage is supplied: an out-of-focus Memphis set. */
function Studio({ frame, p }: { frame: number; p: P }) {
  const drift = Math.sin(frame / 90) * 12;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, #F3E6D8 0%, #E9D3C3 70%, #D9BFAE 100%)` }}>
      <AbsoluteFill style={{ filter: 'blur(26px)' }}>
        <div style={{ position: 'absolute', left: 1180 + drift, top: 120, width: 560, height: 560, borderRadius: '50%', background: hexA(p.pop, 0.75) }} />
        <div style={{ position: 'absolute', left: 1460 - drift, top: 520, width: 380, height: 380, background: hexA(p.tagColor, 0.6), rotate: '18deg' }} />
        <div style={{ position: 'absolute', left: 140 + drift, top: 90, width: 420, height: 260, background: hexA(p.slab, 0.55), rotate: '-12deg', borderRadius: 40 }} />
        <div style={{ position: 'absolute', left: 660, top: 280, width: 520, height: 760, borderRadius: '260px 260px 0 0', background: hexA('#7A5C4E', 0.55) }} />
        <div style={{ position: 'absolute', left: 760, top: 190, width: 300, height: 300, borderRadius: '50%', background: hexA('#7A5C4E', 0.6) }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
}

export default function SpeakerLowerThird(p: P) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const right = p.side === 'right';

  // Beat grid
  const B = T.beat;
  const SLAB = B * 0.5; // slab slams in
  const NAME = B * 1; // name wipes
  const AVATAR = B * 1.5; // avatar pops
  const TITLE = B * 2; // title chip lands
  const TAG = B * 2.25;
  const SQUIG = B * 2.5;
  const GLINT = B * 7;
  const OUT = B * 10; // exit starts on beat 10
  const out = (d: number) => prog(frame, OUT + d, 22, ease.in);

  const nameSize = p.name.length > 18 ? 76 : 96;
  const slabH = nameSize * 1.5;
  const slabW = Math.min(1100, p.name.length * nameSize * 0.68 + 120);
  const avatar = slabH + 40;
  const x0 = 120; // safe margin
  const baseY = 790; // slab top
  // The hard shadow kicks out on every beat of the hold, like a bass thump.
  const thump = frame > TITLE && frame < OUT ? keys(frame % B, [0, 3, 22], [0, 1, 0], [ease.out, ease.outSoft]) : 0;
  const shadow = 14 + thump * 8;

  const slabIn = prog(frame, SLAB, 20, ease.out);
  const slabOut = out(18);
  const slabScale = slabIn * (1 - slabOut);
  const shake = frame >= SLAB + 10 && frame < SLAB + 22 ? Math.sin((frame - SLAB) * 2.2) * (1 - (frame - SLAB - 10) / 12) * 5 : 0;
  const nameWipe = prog(frame, NAME, 24, ease.inOutSoft) * (1 - out(10));
  const av = prog(frame, AVATAR, 22, ease.backOut) * (1 - out(24));
  const title = prog(frame, TITLE, 22, ease.out) * (1 - out(4));
  const tag = prog(frame, TAG, 22, ease.out) * (1 - out(0));
  const squig = prog(frame, SQUIG, 30, ease.inOutSoft) * (1 - out(8));
  const glint = mix(-30, 130, prog(frame, GLINT, 40, ease.inOut));
  const push = mix(1.0, 1.04, prog(frame, 0, video.durationInFrames, ease.inOutSoft));

  // Left/right mirror: the group's anchor flips, the layout inside stays the same.
  const groupLeft = right ? W - x0 - (avatar + 24 + slabW + 34 + 180) : x0;
  const slabLeft = avatar + 24;
  const zig = Array.from({ length: 9 }, (_, i) => `${i * 22},${(i % 2 ? -1 : 1) * 14 + Math.sin(frame / 12 + i) * 2}`).join(' ');

  return (
    <AbsoluteFill style={{ background: '#E9D3C3', overflow: 'hidden' }}>
      <AbsoluteFill style={{ scale: String(push) }}>
        {p.footage ? <Img src={p.footage} style={{ width: W, height: H, objectFit: 'cover' }} /> : <Studio frame={frame} p={p} />}
      </AbsoluteFill>
      {/* soft floor shade so the graphic sits on any footage */}
      <AbsoluteFill style={{ background: `linear-gradient(180deg, transparent 55%, ${hexA(p.ink, 0.28)} 100%)`, opacity: clamp(slabIn * 1.5) * (1 - slabOut) }} />

      <div style={{ position: 'absolute', left: groupLeft, top: baseY, translate: `${shake}px 0` }}>
        {/* Tag chip above the slab */}
        {p.tag && (
          <div
            style={{
              position: 'absolute',
              left: slabLeft,
              top: -80,
              padding: '10px 20px',
              background: p.tagColor,
              color: p.ink,
              border: `4px solid ${p.ink}`,
              fontFamily: FONTS.spacemono,
              fontWeight: 700,
              fontSize: 34,
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              whiteSpace: 'nowrap',
              boxShadow: `8px 8px 0 ${p.ink}`,
              opacity: clamp(tag * 2),
              translate: `0 ${(1 - tag) * 30}px`,
              clipPath: `inset(-20px ${(1 - tag) * 100}% -20px -20px)`,
            }}
          >
            {p.tag}
          </div>
        )}

        {/* Slab: hard shadow + coral block, scales out from its left edge */}
        <div style={{ position: 'absolute', left: slabLeft, top: 0, width: slabW, height: slabH, transformOrigin: right ? '100% 50%' : '0% 50%', scale: `${slabScale} 1` }}>
          <div style={{ position: 'absolute', inset: 0, translate: `${shadow}px ${shadow}px`, background: p.ink }} />
          <div style={{ position: 'absolute', inset: 0, background: p.slab, border: `5px solid ${p.ink}`, overflow: 'hidden' }}>
            <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(105deg, transparent ${glint - 8}%, ${hexA('#FFFFFF', 0.8)} ${glint}%, transparent ${glint + 8}%)` }} />
          </div>
        </div>
        <div
          style={{
            position: 'absolute',
            left: slabLeft + 44,
            top: 0,
            height: slabH,
            display: 'flex',
            alignItems: 'center',
            ...displayFace(p.font),
            fontSize: nameSize,
            letterSpacing: '-0.03em',
            color: p.ink,
            whiteSpace: 'nowrap',
            clipPath: `inset(-10px ${(1 - nameWipe) * 100}% -10px -10px)`,
            translate: `${(1 - nameWipe) * -24}px 0`,
          }}
        >
          {p.name}
        </div>

        {/* Squiggle off the slab's end */}
        <svg style={{ position: 'absolute', left: slabLeft + slabW + 34, top: slabH / 2 - 30, overflow: 'visible' }} width={200} height={60}>
          <polyline
            points={zig}
            transform="translate(0 30)"
            fill="none"
            stroke={p.ink}
            strokeWidth={10}
            strokeLinecap="square"
            strokeLinejoin="miter"
            pathLength={1}
            strokeDasharray="1 1"
            strokeDashoffset={1 - squig}
          />
        </svg>

        {/* Title chip under the slab */}
        <div
          style={{
            position: 'absolute',
            left: slabLeft + 36,
            top: slabH + 26,
            padding: '12px 24px',
            background: p.paper,
            color: p.ink,
            border: `4px solid ${p.ink}`,
            boxShadow: `10px 10px 0 ${p.ink}`,
            fontFamily: FONTS.spacemono,
            fontWeight: 700,
            fontSize: 44,
            whiteSpace: 'nowrap',
            opacity: clamp(title * 2),
            translate: `0 ${(1 - title) * -40}px`,
            clipPath: `inset(-20px -20px ${(1 - title) * 100}% -20px)`,
          }}
        >
          {p.title}
        </div>

        {/* Avatar disc */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: -20,
            width: avatar,
            height: avatar,
            scale: String(av),
            rotate: `${(1 - av) * -40}deg`,
          }}
        >
          <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: p.ink, translate: '10px 10px' }} />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: '50%',
              background: p.pop,
              border: `5px solid ${p.ink}`,
              overflow: 'hidden',
              display: 'grid',
              placeItems: 'center',
              ...displayFace('archivo'),
              fontSize: avatar * 0.36,
              color: p.ink,
              letterSpacing: '-0.04em',
            }}
          >
            {p.headshot ? <Img src={p.headshot} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : p.initials}
          </div>
          {/* live dot */}
          <div
            style={{
              position: 'absolute',
              right: 4,
              top: 6,
              width: 30,
              height: 30,
              borderRadius: '50%',
              background: p.tagColor,
              border: `4px solid ${p.ink}`,
              scale: String(1 + 0.35 * keys(frame % (B * 2), [0, 4, 30], [0, 1, 0], [ease.out, ease.outSoft])),
            }}
          />
        </div>
      </div>
      <FilmOverlay grain={0.035} vignette={0} frame={frame} />
    </AbsoluteFill>
  );
}
