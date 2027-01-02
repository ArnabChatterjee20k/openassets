// Building blocks for the kit: an orthographic camera that can swing from flat plan to
// axonometric, and a pixel alphabet pulled up into solid blocks. The dot of every i is
// left out here, because in the video the cube itself flies in to be the dot.
import type { ReactNode } from 'react';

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
  i: '@/ /#/#/#/#/#', j: '  @/   /  #/  #/  #/# #/ # ', k: '#   /#   /#  #/# # /##  /# # /#  #', l: '#/#/#/#/#/#/#', m: '     /     /#### /# # #/# # #/# # #/# # #',
  n: '    /    /### /#  #/#  #/#  #/#  #', o: '    /    / ## /#  #/#  #/#  #/ ## ', p: '    /### /#  #/#  #/### /#   /#   ', q: '    / ###/#  #/#  #/ ###/   #/   #',
  r: '   /   /# #/## /#  /#  /#  ', s: '    /    / ###/#   / ## /   #/### ', t: ' # / # /###/ # / # / # / ##', u: '    /    /#  #/#  #/#  #/#  #/ ###', v: '   /   /# #/# #/# #/# #/ # ',
  w: '     /     /# # #/# # #/# # #/# # #/ # # ', x: '   /   /# #/# #/ # /# #/# #', y: '#  #/#  #/#  #/ ###/   #/   #/### ', z: '    /    /####/  # / #  /#   /####',
  '0': ' ## /#  #/#  #/#  #/#  #/#  #/ ## ', '1': ' # /## / # / # / # / # /###', '2': ' ## /#  #/   #/  # / #  /#   /####', '3': '### /   #/   #/ ## /   #/   #/### ', '4': '#  #/#  #/#  #/####/   #/   #/   #',
  '5': '####/#   /### /   #/   #/#  #/ ## ', '6': ' ## /#   /#   /### /#  #/#  #/ ## ', '7': '####/   #/   #/  # / #  / #  / #  ', '8': ' ## /#  #/#  #/ ## /#  #/#  #/ ## ', '9': ' ## /#  #/#  #/ ###/   #/   #/ ## ',
  '.': ' / / / / / /#', ',': ' / / / / /#/#', ':': ' / / /#/ / /#', "'": '#/#/ / / / / ', '-': '   /   /   /   /###/   /   ', '+': '   /   /   / # /###/ # /   ', '!': '#/#/#/#/#/ /#', '?': ' ## /#  #/   #/  # / #  /    / #  ',
  '/': '  #/  #/ # / # / # /#  /#  ', '€': '  ##/ #  /####/ #  /####/ #  /  ##', '$': '  #  / ####/# #  / ### /  # #/#### /  #  ', '£': '  ##/ #  / #  /### / #  / #  /####', '%': '#  #/   #/  # / ## / #  /#   /#  #',
};

export interface Cell {
  c: number;
  r: number;
  letter: number;
}
export interface Word {
  cells: Cell[];
  width: number;
  /** First column of each letter. */
  starts: number[];
  /** Cell where the cube belongs: the first i's dot, or a full stop after the word. */
  dot: { c: number; r: number };
  /** Any further dots, which are ordinary blocks. */
}

export function spell(word: string): Word {
  const cells: Cell[] = [], starts: number[] = [];
  let x = 0;
  let dot: Word['dot'] | null = null;
  [...word.toLowerCase()].forEach((ch, letter) => {
    const rows = G[ch]?.split('/');
    starts.push(x);
    if (!rows) return void (x += 3);
    for (let r = rows.length - 1; r >= 0; r--)
      [...rows[r]].forEach((m, c) => {
        if (m === ' ') return;
        if (m === '@' && !dot) dot = { c: x + c, r: 6 - r };
        else cells.push({ c: x + c, r: 6 - r, letter });
      });
    x += rows[0].length + 1;
  });
  return { cells, width: Math.max(1, x - 1), starts, dot: dot ?? { c: x, r: 0 } };
}

export interface Faces {
  front: string;
  top: string;
  side: string;
}

/** One solid block with its near-bottom-left corner at p. */
export function Block({ cam, p, s, faces }: { cam: Cam; p: V3; s: V3; faces: Faces }) {
  const [x, y, z] = p, [w, d, h] = s;
  const sx = cam.y[0] >= 0 ? x : x + w;
  const line = (f: string) => ({ fill: f, stroke: f, strokeWidth: 0.8, strokeLinejoin: 'round' as const });
  return (
    <g>
      <polygon points={poly(cam, [[sx, y, z], [sx, y - d, z], [sx, y - d, z + h], [sx, y, z + h]])} {...line(faces.side)} />
      <polygon points={poly(cam, [[x, y, z + h], [x + w, y, z + h], [x + w, y - d, z + h], [x, y - d, z + h]])} {...line(faces.top)} />
      <polygon points={poly(cam, [[x, y, z], [x + w, y, z], [x + w, y, z + h], [x, y, z + h]])} {...line(faces.front)} />
    </g>
  );
}

/** A standing word. `move` gives a block extra height, or null while it hasn't arrived. */
export function Blocks({ cam, word, p, u, depth = 1.3, faces, move }: { cam: Cam; word: Word; p: V3; u: number; depth?: number; faces: Faces; move: (k: Cell) => number | null }): ReactNode {
  const sorted = [...word.cells].sort((a, b) => b.c - a.c || a.r - b.r);
  return sorted.map((k) => {
    const dz = move(k);
    return dz === null ? null : <Block key={`${k.c}.${k.r}`} cam={cam} p={[p[0] + k.c * u, p[1], p[2] + k.r * u + dz]} s={[u, u * depth, u]} faces={faces} />;
  });
}
