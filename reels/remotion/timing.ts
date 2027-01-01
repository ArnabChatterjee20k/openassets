// Frame layout of the reel, shared by the composition and reels/render.ts (kept free of
// browser/kit imports so Node can load it).
import type { ReelSegment } from '../types';

export const FPS = 30;
export const W = 1080;
export const H = 1920;
const GAP = 0.35; // seconds of air after each clip
const TAIL = 1.2; // seconds held after the last clip

/** Frame ranges for every segment, so scenes and the progress bar agree. */
export function layout(segments: ReelSegment[]) {
  let at = 0;
  return segments.map((s, i) => {
    const frames = Math.ceil((s.duration + (i === segments.length - 1 ? TAIL : GAP)) * FPS);
    const span = { seg: s, from: at, frames };
    at += frames;
    return span;
  });
}

export const reelDuration = (segments: ReelSegment[]) => layout(segments).reduce((n, s) => n + s.frames, 0);
