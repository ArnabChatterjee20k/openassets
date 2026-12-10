import { z } from 'zod';
import { color, image, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, BannerSize } from '@/lib/types';
import { Backdrop, displayFace, hexA } from '@/kit';

export const meta: AssetMeta = {
  kind: 'banner',
  name: 'Tickets In, PRs Out',
  description:
    'Launch banner for Chasen: a heavy two-line headline beside a support ticket tearing along its perforation, its stub restyled as the draft PR, with the drafted customer reply and a hanko "ready" seal.',
  tags: ['hero', 'social', 'launch', 'support', 'pull request', 'saas'],
};

export const schema = z.object({
  eyebrow: text().default('Chasen · Support → Code'),
  headline1: text('Headline line 1').default('Tickets in.'),
  headline2: text('Headline line 2 (accent)').default('PRs out.'),
  body: textarea().default('Chasen reads every support ticket, opens the draft fix on GitHub and writes the customer’s update. Your team just reviews.'),
  cta: text('Button (empty to hide)').default('Connect Zendesk'),
  footnote: text('Under the button').default('Works with Zendesk · Intercom · GitHub · GitLab'),
  ticketId: text('Ticket number').default('#4821'),
  ticketTag: text('Ticket tag').default('P2 · Billing'),
  ticketSubject: text('Ticket subject').default('CSV export drops the last row'),
  ticketFrom: text('Ticket from').default('Dana K. · Northwind Labs'),
  prId: text('PR label').default('Draft PR #1193'),
  prTitle: text('PR title').default('fix(export): include final row'),
  prDiff: text('Diff stat').default('+12 −3'),
  reply: text('Customer reply').default('Hi Dana, fixed in v2.14.1. Your export now includes every row.'),
  seal: text('Hanko seal').default('READY'),
  background: color().default('#EEF1E6'),
  ink: color('Text').default('#1E2A1A'),
  accent: color().default('#6A8D3A'),
  accent2: color('Second accent').default('#C9A227'),
  pop: color('Seal').default('#E85D3F'),
  paper: color('Ticket paper').default('#FAFBF4'),
  prPaper: color('PR paper').default('#DCE3CC'),
  cardInk: color('Card text').default('#1E2A1A'),
  sun: color('Backdrop disc').default('#DCE3CC'),
  logo: image('Logo (optional)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'forest-night': {
    background: '#0E1A14', ink: '#EAF2DC', accent: '#B5E550', accent2: '#4E8A5B', pop: '#FF9F43',
    paper: '#EAF2DC', prPaper: '#B5E550', cardInk: '#0E1A14', sun: '#18291F',
  },
  nordic: {
    background: '#E9EEF1', ink: '#17242E', accent: '#2F6F8F', accent2: '#A7C4D4', pop: '#E4572E',
    paper: '#F8FAFB', prPaper: '#D3DDE3', cardInk: '#17242E', sun: '#D3DDE3',
  },
  'mid-century': {
    background: '#F4E9D8', ink: '#2E2A24', accent: '#D96C3D', accent2: '#2C7873', pop: '#2C7873',
    paper: '#FFF8EC', prPaper: '#E6D3B3', cardInk: '#2E2A24', sun: '#E6D3B3',
    headline1: 'Bug in.', headline2: 'Fix out.', cta: 'Connect Intercom', ticketId: '#5170', ticketTag: 'P1 · Auth',
    ticketSubject: 'Dark mode resets after every login', ticketFrom: 'Priya S. · Fernhill', prId: 'Draft PR #2208',
    prTitle: 'fix(prefs): persist theme on login', prDiff: '+21 −6', reply: 'Hi Priya, shipped in 3.8.2. Dark mode now sticks across logins.',
  },
  minimal: { eyebrow: '', cta: '', footnote: '', body: 'Support tickets become draft pull requests and customer updates.' },
};

type P = z.infer<typeof schema> & BannerSize;

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 120;
};

/** Greedy word-wrap into at most `max` lines of ~`width` characters. */
function wrap(s: string, width: number, max = 2) {
  const lines: string[] = [];
  let cur = '';
  for (const w of s.split(' ')) {
    if (cur && (cur + ' ' + w).length > width) {
      lines.push(cur);
      cur = w;
    } else cur = cur ? cur + ' ' + w : w;
  }
  if (cur) lines.push(cur);
  if (lines.length > max) {
    const keep = lines.slice(0, max);
    keep[max - 1] = keep[max - 1].replace(/.{0,2}$/, '') + '…';
    return keep;
  }
  return lines;
}

// Ticket outline in the hero's 800-wide design space, notched at the perforation.
const TX = 30, TY = 60, TW = 720, TH = 280, TR = 22, PX = 430, NR = 22;
const ticketPath = [
  `M${TX + TR},${TY}`,
  `H${PX - NR}`,
  `A${NR},${NR} 0 0 0 ${PX + NR},${TY}`,
  `H${TX + TW - TR}`,
  `A${TR},${TR} 0 0 1 ${TX + TW},${TY + TR}`,
  `V${TY + TH - TR}`,
  `A${TR},${TR} 0 0 1 ${TX + TW - TR},${TY + TH}`,
  `H${PX + NR}`,
  `A${NR},${NR} 0 0 0 ${PX - NR},${TY + TH}`,
  `H${TX + TR}`,
  `A${TR},${TR} 0 0 1 ${TX},${TY + TH - TR}`,
  `V${TY + TR}`,
  `A${TR},${TR} 0 0 1 ${TX + TR},${TY}`,
  'Z',
].join(' ');

/** Zigzag tear down x = PX; side -1 keeps the left piece, +1 the right. */
function tearClip(side: -1 | 1) {
  const pts: string[] = [];
  for (let y = TY - 30, i = 0; y <= TY + TH + 30; y += 12, i++) pts.push(`${PX + (i % 2 ? 6 : -6)},${y}`);
  const far = side < 0 ? -50 : 850;
  return `${far},${TY - 30} ${pts.join(' ')} ${far},${TY + TH + 30}`;
}

function Hero({ p, strip }: { p: P; strip: boolean }) {
  const dark = isDark(p.background);
  const shadow = dark ? p.accent2 : p.ink;
  const subject = wrap(p.ticketSubject, 19);
  const pr = wrap(p.prTitle, 19);
  const reply = wrap(p.reply, 36);
  const body = { fontFamily: FONTS.familjen };
  const label = { fontFamily: FONTS.chakra, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase' as const };
  const vb = strip ? '0 20 800 360' : '0 20 800 540';
  const subjSize = subject.some((l) => l.length > 16) ? 30 : 34;
  return (
    <svg viewBox={vb} width="100%" height="100%" preserveAspectRatio="xMidYMid meet" style={{ overflow: 'visible', display: 'block' }}>
      <defs>
        <clipPath id="tip-left">
          <polygon points={tearClip(-1)} />
        </clipPath>
        <clipPath id="tip-right">
          <polygon points={tearClip(1)} />
        </clipPath>
      </defs>

      {/* ── ticket half ── */}
      <g transform="rotate(-3 230 200)">
        <g clipPath="url(#tip-left)">
          <path d={ticketPath} transform="translate(10 12)" fill={shadow} />
          <path d={ticketPath} fill={p.paper} stroke={p.cardInk} strokeWidth={3} />
        </g>
        <text x={66} y={118} style={label} fontSize={24} fill={p.cardInk}>{p.ticketId}</text>
        <rect x={158} y={95} width={Math.max(120, p.ticketTag.length * 13 + 28)} height={30} rx={15} fill={p.accent2} />
        <text x={172} y={116} style={label} fontSize={15} fill={p.cardInk}>{p.ticketTag}</text>
        {subject.map((l, i) => (
          <text key={i} x={66} y={176 + i * (subjSize + 6)} style={{ ...body, fontWeight: 700 }} fontSize={subjSize} letterSpacing="-0.01em" fill={p.cardInk}>{l}</text>
        ))}
        <circle cx={80} cy={290} r={14} fill={p.accent} />
        <text x={104} y={297} style={body} fontSize={19} fill={p.cardInk} opacity={0.75}>{p.ticketFrom}</text>
      </g>

      {/* ── the torn-off stub, restyled as the draft PR ── */}
      <g transform="translate(44 30) rotate(4 590 200)">
        <g clipPath="url(#tip-right)">
          <path d={ticketPath} transform="translate(10 12)" fill={shadow} />
          <path d={ticketPath} fill={p.prPaper} stroke={p.cardInk} strokeWidth={3} />
        </g>
        <rect x={468} y={92} width={Math.max(170, p.prId.length * 12.5 + 30)} height={34} rx={17} fill={p.accent} />
        <text x={484} y={115} style={label} fontSize={15} fill={dark ? p.cardInk : p.paper}>{p.prId}</text>
        {pr.map((l, i) => (
          <text key={i} x={470} y={168 + i * 32} style={{ ...body, fontWeight: 700 }} fontSize={26} letterSpacing="-0.01em" fill={p.cardInk}>{l}</text>
        ))}
        {/* branch glyph + diff blocks */}
        <g stroke={p.cardInk} strokeWidth={4} fill="none" strokeLinecap="round">
          <path d="M482,300 V246" />
          <path d="M482,286 C482,262 512,268 512,246" />
        </g>
        <circle cx={482} cy={302} r={7} fill={p.prPaper} stroke={p.cardInk} strokeWidth={4} />
        <circle cx={482} cy={244} r={7} fill={p.prPaper} stroke={p.cardInk} strokeWidth={4} />
        <circle cx={512} cy={244} r={7} fill={p.accent} stroke={p.cardInk} strokeWidth={4} />
        {[0, 1, 2, 3, 4].map((i) => (
          <rect key={i} x={540 + i * 22} y={262} width={16} height={16} rx={3} fill={i < 4 ? p.accent : p.pop} stroke={p.cardInk} strokeWidth={2} />
        ))}
        <text x={656} y={277} style={label} fontSize={16} fill={p.cardInk}>{p.prDiff}</text>
      </g>

      {/* ── drafted customer reply ── */}
      {!strip && (
        <g>
          <path d="M300,392 L286,362 L330,392 Z" fill={shadow} transform="translate(8 10)" />
          <rect x={290} y={392} width={470} height={60 + reply.length * 30} rx={26} fill={shadow} transform="translate(8 10)" />
          <path d="M300,392 L286,362 L330,392 Z" fill={dark ? p.paper : p.cardInk} />
          <rect x={290} y={392} width={470} height={60 + reply.length * 30} rx={26} fill={dark ? p.paper : p.cardInk} />
          <text x={318} y={428} style={label} fontSize={14} fill={p.accent2}>Draft reply · ready to send</text>
          {reply.map((l, i) => (
            <text key={i} x={318} y={462 + i * 30} style={body} fontSize={22} fill={dark ? p.cardInk : p.paper}>{l}</text>
          ))}
        </g>
      )}

      {/* ── hanko seal: the one hit of vermilion ── */}
      {/* stamped over the PR's top-right corner, clear of its copy */}
      {p.seal && (
        <g transform="rotate(-14 748 100)">
          <circle cx={748} cy={100} r={46} fill={hexA(p.pop, 0.14)} stroke={p.pop} strokeWidth={6} />
          <circle cx={748} cy={100} r={36} fill="none" stroke={p.pop} strokeWidth={2} />
          <text x={748} y={107} textAnchor="middle" style={{ ...displayFace('dela') }} fontSize={p.seal.length > 6 ? 14 : 19} fill={p.pop}>{p.seal}</text>
        </g>
      )}
    </svg>
  );
}

export default function TicketsInPrsOut(p: P) {
  const { width: W, height: H } = p;
  const stacked = W / H < 1.3;
  const strip = W / H > 3;
  const dark = isDark(p.background);

  const pad = stacked ? W * 0.075 : Math.max(W * 0.05, H * 0.1);
  const colW = stacked ? W - pad * 2 : W * (strip ? 0.4 : 0.44);
  const longest = Math.max(p.headline1.length, p.headline2.length, 6);
  // Dela Gothic is wide (~0.82em per glyph); fit the longest line to the column.
  const head = Math.min(colW / (longest * 0.82), stacked ? H * 0.085 : H * (strip ? 0.2 : 0.15));
  const small = Math.max(head * 0.27, 13);

  const box = stacked
    ? { left: pad * 0.6, top: pad * 0.5, width: W - pad * 1.2, height: H * 0.5 }
    : strip
      ? { left: W * 0.45, top: H * 0.06, width: W * 0.52, height: H * 0.88 }
      : { left: W * 0.47, top: H * 0.08, width: W * 0.5, height: H * 0.84 };

  return (
    <div style={{ width: W, height: H, position: 'relative', overflow: 'hidden', color: p.ink, fontFamily: FONTS.familjen }}>
      <Backdrop
        base={p.background}
        grid={{ opacity: dark ? 0.08 : 0.14, size: Math.round(Math.min(W, H) / 26), color: dark ? '234,242,220' : '30,42,26' }}
        lift={dark ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.55)'}
        glows={[{ x: box.left + box.width / 2, y: box.top + box.height / 2, size: Math.max(box.width, box.height) * 1.4, color: hexA(p.accent, 0.3), opacity: dark ? 0.8 : 0.2 }]}
        grain={0.04}
        vignette={dark ? 0.45 : 0.05}
      />
      {/* poster sun disc behind the hero */}
      <div
        style={{
          position: 'absolute',
          left: box.left + box.width / 2 - box.height * 0.5,
          top: box.top + box.height * 0.02,
          width: box.height,
          height: box.height,
          borderRadius: '50%',
          background: p.sun,
          opacity: 0.85,
        }}
      />
      {/* ticket number as a huge outlined watermark */}
      <div
        style={{
          position: 'absolute',
          right: -H * 0.04,
          bottom: -H * (strip ? 0.22 : 0.12),
          ...displayFace('dela'),
          fontSize: Math.min(W, H) * (strip ? 0.62 : 0.42),
          lineHeight: 1,
          color: 'transparent',
          WebkitTextStroke: `${Math.max(1.5, H / 400)}px ${hexA(p.ink, dark ? 0.16 : 0.12)}`,
          whiteSpace: 'nowrap',
        }}
      >
        {p.ticketId}
      </div>

      <div style={{ position: 'absolute', ...box }}>
        <Hero p={p} strip={strip} />
      </div>

      <div
        style={{
          position: 'absolute',
          left: pad,
          width: colW,
          ...(stacked ? { top: H * 0.585 } : { top: 0, bottom: 0, display: 'flex', flexDirection: 'column' as const, justifyContent: 'center' }),
        }}
      >
        {p.logo && <img src={p.logo} alt="" style={{ height: small * 2.2, marginBottom: small, objectFit: 'contain', alignSelf: 'flex-start' }} />}
        {p.eyebrow && (
          <div style={{ display: 'flex', alignItems: 'center', gap: small * 0.55, fontFamily: FONTS.chakra, fontWeight: 700, fontSize: small * 0.82, letterSpacing: '0.26em', textTransform: 'uppercase', marginBottom: small * 0.8 }}>
            <span style={{ width: small * 0.55, height: small * 0.55, borderRadius: '50%', background: p.pop }} />
            {p.eyebrow}
          </div>
        )}
        <div style={{ ...displayFace('dela'), fontSize: head, lineHeight: 1.02, letterSpacing: '-0.02em', whiteSpace: 'nowrap' }}>
          <div>{p.headline1}</div>
          <div style={{ color: p.accent, textShadow: `${head * 0.045}px ${head * 0.05}px 0 ${dark ? p.accent2 : p.ink}` }}>{p.headline2}</div>
        </div>
        {!strip && p.body && <div style={{ fontSize: small * 1.15, lineHeight: 1.42, marginTop: small * 0.9, maxWidth: colW * 0.95 }}>{p.body}</div>}
        {p.cta && (
          <div style={{ display: 'flex', alignItems: 'center', gap: small, marginTop: small * (strip ? 0.9 : 1.4) }}>
            <span
              style={{
                padding: `${small * 0.62}px ${small * 1.2}px`,
                borderRadius: small * 0.4,
                fontFamily: FONTS.chakra,
                fontWeight: 700,
                fontSize: small * 0.95,
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                color: dark ? p.background : p.paper,
                background: dark ? p.accent : p.ink,
                boxShadow: `${small * 0.28}px ${small * 0.3}px 0 ${dark ? p.accent2 : p.accent}`,
                whiteSpace: 'nowrap',
              }}
            >
              {p.cta} →
            </span>
          </div>
        )}
        {!strip && p.footnote && (
          <div style={{ fontFamily: FONTS.chakra, fontSize: small * 0.72, letterSpacing: '0.14em', textTransform: 'uppercase', marginTop: small * 1.1, opacity: 0.72 }}>{p.footnote}</div>
        )}
      </div>
    </div>
  );
}
