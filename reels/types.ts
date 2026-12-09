import { z } from 'zod';

/** One line of the reel: what the voice reads and what the screen shows while it does. */
export const segmentSchema = z.object({
  id: z.string(),
  kind: z.enum(['intro', 'item', 'outro']),
  /** Caption text (spelled normally). */
  text: z.string().min(1),
  /** What the TTS voice reads, when it differs from `text` (spoken spellings). */
  speak: z.string().optional(),
  headline: z.string().optional(),
  source: z.string().optional(),
  url: z.string().optional(),
  tags: z.array(z.string()).optional(),
});

export const narrationSchema = z.object({
  date: z.string().optional(),
  title: z.string(),
  segments: z.array(segmentSchema).min(3),
});

export type Segment = z.infer<typeof segmentSchema>;
export type Narration = z.infer<typeof narrationSchema>;

export interface Word {
  text: string;
  start: number;
  end: number;
}

/** A segment with its voice clip (from reels/tts_qwen.py timings.json). */
export interface ReelSegment extends Segment {
  file: string;
  duration: number;
  words: Word[];
}

export interface ReelProps {
  date: string;
  title: string;
  segments: ReelSegment[];
  /** Optional music bed in the bundle's public dir. */
  music?: string;
  [key: string]: unknown;
}
