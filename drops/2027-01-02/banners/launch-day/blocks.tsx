// Building blocks for the kit: an orthographic camera that can swing from flat plan to
// axonometric, and a pixel alphabet pulled up into solid blocks. The dot of every i is
// its own cube in its own colour.
import { Fragment, type ReactNode } from 'react';

export type V2 = [number, number];
export type V3 = [number, number, number];

/** Screen direction of world x (along a line), y (down the page) and z (off the page). */
export interface Cam {
  x: V2;
  y: V2;
  z: V2;
}
/** turn: degrees around the page. tilt: 90 looks straight down (a plan), lower shows height. */
export const camera = (turn: number, tilt: number): Cam => {
  const a = (turn * Math.PI) / 180, e = (tilt * Math.PI) / 180;
  return { x: [Math.cos(a), -Math.sin(a) * Math.sin(e)], y: [Math.sin(a), Math.cos(a) * Math.sin(e)], z: [0, -Math.cos(e)] };
};
export const at = (c: Cam, [x, y, z]: V3): V2 => [c.x[0] * x + c.y[0] * y + c.z[0] * z, c.x[1] * x + c.y[1] * y + c.z[1] * z];
export const poly = (c: Cam, ps: V3[]) => ps.map((p) => at(c, p).map((n) => n.toFixed(2)).join(',')).join(' ');
/** SVG matrix that lays flat artwork on the page at (x, y, z). */
export const onPage = (c: Cam, x = 0, y = 0, z = 0) => `matrix(${[...c.x, ...c.y, ...at(c, [x, y, z])].map((n) => n.toFixed(4)).join(' ')})`;

const G: Record<string, string> = {
  a: '    /    /### /   #/ ###/#  #/ ###', b: '#   /#   /### /#  #/#  #/#  #/### ', c: '   /   / ##/#  /#  /#  / ##', d: '   #/   #/ ###/#  #/#  #/#  #/ ###',
  e: '    /    / ## /#  #/####/#   / ###', f: ' ##/#  /###/#  /#  /#  /#  ', g: '    / ###/#  #/#  #/ ###/   #/### ', h: '#   /#   /### /#  #/#  #/#  #/#  #',
  i: '@/ /#/#/#/#/#', j: '  @/   /  #/  #/  #/  #/  #/# #/ # ', k: '#   /#   /#  #/# # /##  /# # /#  #', l: '#/#/#/#/#/#/#', m: '     /     /#### /# # #/# # #/# # #/# # #',
  n: '    /    /### /#  #/#  #/#  #/#  #', o: '    /    / ## /#  #/#  #/#  #/ ## ', p: '    /### /#  #/#  #/### /#   /#   ', q: '    / ###/#  #/#  #/ ###/   #/   #',
  r: '   /   /# #/## /#  /#  /#  ', s: '    /    / ###/#   / ## /   #/### ', t: ' # / # /###/ # / # / # / ##', u: '    /    /#  #/#  #/#  #/#  #/ ###', v: '   /   /# #/# #/# #/# #/ # ',
  w: '     /     /# # #/# # #/# # #/# # #/ # # ', x: '   /   /# #/# #/ # /# #/# #', y: '#  #/#  #/#  #/ ###/   #/   #/### ', z: '    /    /####/  # / #  /#   /####',
  '0': ' ## /#  #/#  #/#  #/#  #/#  #/ ## ', '1': ' # /## / # / # / # / # /###', '2': ' ## /#  #/   #/  # / #  /#   /####', '3': '### /   #/   #/ ## /   #/   #/### ', '4': '#  #/#  #/#  #/####/   #/   #/   #',
  '5': '####/#   /### /   #/   #/#  #/ ## ', '6': ' ## /#   /#   /### /#  #/#  #/ ## ', '7': '####/   #/   #/  # / #  / #  / #  ', '8': ' ## /#  #/#  #/ ## /#  #/#  #/ ## ', '9': ' ## /#  #/#  #/ ###/   #/   #/ ## ',
  '.': ' / / / / / /#', ',': ' / / / / / /#/#', ':': ' / / /#/ / /#', "'": '#/#/ / / / / ', '-': '   /   /   /   /###/   /   ', '+': '   /   /   / # /###/ # /   ', '!': '#/#/#/#/#/ /#', '?': ' ## /#  #/   #/  # / #  /    / #  ',
  '/': '  #/  #/ # / # / # /#  /#  ', '€': '  ##/ #  /####/ #  /####/ #  /  ##', '$': '  #  / ####/# #  / ### /  # #/#### /  #  ', '£': '  ##/ #  / #  /### / #  / #  /####', '%': '#  #/   #/  # / ## / #  /#   /#  #',
};

export interface Cell {
  /** Column from the left of the word, and height above the baseline (negative: descender). */
  c: number;
  r: number;
  letter: number;
  dot: boolean;
  /** Order in which a builder would lay it: letter by letter, bottom up. */
  n: number;
}

/** Cells of a word in blocks. Letters it doesn't know become spaces. */
export function spell(word: string): { cells: Cell[]; width: number; hasDot: boolean } {
  const cells: Cell[] = [];
  let x = 0;
  [...word.toLowerCase()].forEach((ch, letter) => {
    const rows = G[ch]?.split('/');
    if (!rows) return void (x += 3);
    for (let r = rows.length - 1; r >= 0; r--) [...rows[r]].forEach((m, c) => m !== ' ' && cells.push({ c: x + c, r: 6 - r, letter, dot: m === '@', n: 0 }));
    x += rows[0].length + 1;
  });
  cells.forEach((k, i) => (k.n = i));
  return { cells, width: Math.max(1, x - 1), hasDot: cells.some((k) => k.dot) };
}

export interface Faces {
  front: string;
  top: string;
  side: string;
}

/** One solid block with its near-bottom-left corner at p. */
export function Block({ cam, p, s, faces, edge }: { cam: Cam; p: V3; s: V3; faces: Faces; edge?: string }) {
  const [x, y, z] = p, [w, d, h] = s;
  const sx = cam.y[0] >= 0 ? x : x + w; // which end is turned toward us
  const line = (f: string) => ({ fill: f, stroke: edge ?? f, strokeWidth: edge ? 1.5 : 0.7, strokeLinejoin: 'round' as const });
  return (
    <g>
      <polygon points={poly(cam, [[sx, y, z], [sx, y - d, z], [sx, y - d, z + h], [sx, y, z + h]])} {...line(faces.side)} />
      <polygon points={poly(cam, [[x, y, z + h], [x + w, y, z + h], [x + w, y - d, z + h], [x, y - d, z + h]])} {...line(faces.top)} />
      <polygon points={poly(cam, [[x, y, z], [x + w, y, z], [x + w, y, z + h], [x, y, z + h]])} {...line(faces.front)} />
    </g>
  );
}

/**
 * A word standing on the page, its front foot on y = `p[1]`. `move` lifts, drops or hides single
 * blocks: return null to leave one out, or an extra height.
 */
export function Blocks({ cam, word, p, u, depth = 1.3, faces, dot, move, showDot = true }: { cam: Cam; word: string; p: V3; u: number; depth?: number; faces: Faces; dot: Faces; move?: (k: Cell) => number | null; showDot?: boolean }): ReactNode {
  const { cells } = spell(word);
  const low = Math.min(0, ...cells.map((k) => k.r)); // descenders lift the word instead of sinking it
  // Back to front: the far end first, then bottom up.
  const dir = cam.y[0] >= 0 ? -1 : 1;
  const sorted = [...cells].sort((a, b) => dir * (a.c - b.c) || a.r - b.r);
  return sorted.map((k) => {
    if (k.dot && !showDot) return null;
    const dz = move ? move(k) : 0;
    if (dz === null) return null;
    return (
      <Fragment key={k.n}>
        <Block cam={cam} p={[p[0] + k.c * u, p[1], p[2] + (k.r - low) * u + dz]} s={[u, u * depth, u]} faces={k.dot ? dot : faces} />
      </Fragment>
    );
  });
}
