// Hybrid (vector + exact metadata) search against the Appwrite function's
// GET /search route. Purely an enhancement: callers keep showing the local
// keyword search until this returns, and keep it whenever this fails.
//
// Guards, so typing never floods the function:
// - debounce: wait DEBOUNCE_MS after the last keystroke; skip queries < MIN_CHARS
// - throttle: at least MIN_GAP_MS between requests
// - cancel: a newer query aborts the in-flight request; so does unmount
// - timeout: TIMEOUT_MS per request (the DB can cold-start slowly)
// - cache: last CACHE_SIZE answers by (scope, kind, query)
//
// With `gallery`, the search covers only the signed-in user's saved assets
// (scope=gallery, authenticated with their Appwrite JWT).
// - circuit breaker: after MAX_FAILURES failures in a row, or one 429 from the
//   Appwrite Firewall, stop calling for COOLDOWN_MS (or Retry-After, if longer)
import { useEffect, useState } from 'react';
import type { Kind } from '@/lib/types';
import { FUNCTION_URL } from './appwrite';

/** Set VITE_SEARCH_URL to another endpoint, or to '' to turn hybrid search off. */
const SEARCH_URL: string = import.meta.env.VITE_SEARCH_URL ?? `${FUNCTION_URL}/search`;

const DEBOUNCE_MS = 350;
const MIN_GAP_MS = 800;
const MIN_CHARS = 3;
const TIMEOUT_MS = 5000;
const CACHE_SIZE = 50;
const MAX_FAILURES = 2;
const COOLDOWN_MS = 60_000;
const LIMIT = 48;

export type HybridStatus =
  | 'off' // query too short, disabled, or breaker open: use local search
  | 'loading' // request scheduled or in flight: show local results meanwhile
  | 'ready' // `ids` holds the ranked hybrid results
  | 'failed'; // this query failed: use local search

export interface GalleryScope {
  jwt: () => Promise<string>;
  /** Changes whenever the saved set changes, so cached gallery answers go stale. */
  version: string;
}

export interface HybridState {
  status: HybridStatus;
  ids: string[];
  /** Nothing cleared the server's relevance bar: `ids` are only the nearest few. Rank them after local matches. */
  closest?: boolean;
}

type Answer = { ids: string[]; closest: boolean };

const cache = new Map<string, Answer>();
let lastRequestAt = 0;
let failures = 0;
let breakerOpenUntil = 0;

const normalize = (q: string) => q.trim().toLowerCase().replace(/\s+/g, ' ');

function remember(key: string, answer: Answer) {
  cache.delete(key);
  cache.set(key, answer);
  if (cache.size > CACHE_SIZE) cache.delete(cache.keys().next().value!);
}

/** The Appwrite Firewall throttled us (429): back off at once, for at least Retry-After. */
class RateLimited extends Error {
  constructor(readonly retryAfterS: number) {
    super('rate limited');
  }
}

async function fetchHybrid(query: string, kind: Kind | 'all', signal: AbortSignal, gallery?: GalleryScope): Promise<Answer> {
  const url = new URL(SEARCH_URL);
  url.searchParams.set('q', query);
  if (kind !== 'all') url.searchParams.set('kind', kind);
  url.searchParams.set('limit', String(LIMIT));
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (gallery) {
    url.searchParams.set('scope', 'gallery');
    headers.Authorization = `Bearer ${await gallery.jwt()}`;
  }
  const res = await fetch(url, { signal, headers });
  if (res.status === 429) throw new RateLimited(Number(res.headers.get('Retry-After')) || 0);
  if (!res.ok) throw new Error(`search ${res.status}`);
  const body = (await res.json()) as { results?: { id?: unknown }[]; match?: unknown };
  if (!Array.isArray(body.results)) throw new Error('bad search response');
  const ids = body.results.map((r) => r.id).filter((id): id is string => typeof id === 'string');
  return { ids, closest: body.match === 'closest' };
}

const OFF: HybridState = { status: 'off', ids: [] };

export function useHybridSearch(rawQuery: string, kind: Kind | 'all', gallery?: GalleryScope): HybridState {
  const query = normalize(rawQuery);
  const key = `${gallery ? `gallery:${gallery.version}` : 'all'}|${kind}|${query}`;
  const eligible = !!SEARCH_URL && query.length >= MIN_CHARS;
  // Tagged with its key so a render after the query changes never shows the previous query's ids.
  const [state, setKeyed] = useState<HybridState & { key: string }>({ ...OFF, key: '' });
  const setState = (s: HybridState) => setKeyed({ ...s, key });

  useEffect(() => {
    if (!eligible || Date.now() < breakerOpenUntil) {
      setState(OFF);
      return;
    }
    const hit = cache.get(key);
    if (hit) {
      remember(key, hit);
      setState({ status: 'ready', ...hit });
      return;
    }

    // Old hybrid ids belong to the previous query; local results for this one are fresher.
    setState({ status: 'loading', ids: [] });
    const controller = new AbortController();
    let timedOut = false;
    let timeout: ReturnType<typeof setTimeout> | undefined;

    const wait = Math.max(DEBOUNCE_MS, lastRequestAt + MIN_GAP_MS - Date.now());
    const timer = setTimeout(async () => {
      if (Date.now() < breakerOpenUntil) return setState(OFF);
      lastRequestAt = Date.now();
      timeout = setTimeout(() => {
        timedOut = true;
        controller.abort();
      }, TIMEOUT_MS);
      try {
        const answer = await fetchHybrid(query, kind, controller.signal, gallery);
        failures = 0;
        remember(key, answer);
        setState({ status: 'ready', ...answer });
      } catch (e) {
        // Superseded by a newer query or unmounted: not a backend failure.
        if (controller.signal.aborted && !timedOut) return;
        failures += 1;
        if (e instanceof RateLimited) {
          breakerOpenUntil = Date.now() + Math.max(COOLDOWN_MS, e.retryAfterS * 1000);
          failures = 0;
        } else if (failures >= MAX_FAILURES) {
          breakerOpenUntil = Date.now() + COOLDOWN_MS;
          failures = 0;
        }
        console.warn('[search] hybrid search unavailable, using local search:', (e as Error)?.message ?? e);
        setState({ status: 'failed', ids: [] });
      } finally {
        clearTimeout(timeout);
      }
    }, wait);

    return () => {
      clearTimeout(timer);
      clearTimeout(timeout);
      controller.abort();
    };
    // `gallery` is read through `key` (its version); its jwt function is stable.
  }, [key, eligible, query, kind]);

  if (!eligible) return OFF;
  if (state.key !== key) return { status: 'loading', ids: [] };
  return { status: state.status, ids: state.ids, closest: state.closest };
}
