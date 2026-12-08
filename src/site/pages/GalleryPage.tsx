import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { Query } from 'appwrite';
import { allAssets, drops } from '@/lib/registry';
import { KIND_LABELS, type AssetRef } from '@/lib/types';
import { useAccount } from '../account';
import { FUNCTION_URL, GALLERY_DB, tables } from '../appwrite';
import { AssetCard } from '../AssetCard';
import { href } from '../router';
import { useHybridSearch } from '../useHybridSearch';

const assetById = new Map(allAssets.map((a) => [a.id, a]));
const humanize = (slug: string) => slug.replace(/-/g, ' ');

export function GalleryPage() {
  const { user, saved, savesReady, jwt } = useAccount();
  const [q, setQ] = useState('');

  // Saved assets that still exist in the library, newest save first.
  const savedAssets = useMemo(() => saved.map((id) => assetById.get(id)).filter((a): a is AssetRef => !!a), [saved]);

  const localResults = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return savedAssets;
    return savedAssets.filter((a) => {
      const kit = drops.find((d) => d.date === a.date);
      return `${humanize(a.slug)} ${KIND_LABELS[a.kind]} ${kit?.theme ?? ''}`.toLowerCase().includes(needle);
    });
  }, [q, savedAssets]);

  const scope = useMemo(() => ({ jwt, version: `${saved.length}:${saved[0] ?? ''}` }), [jwt, saved]);
  const hybrid = useHybridSearch(q, 'all', user && saved.length ? scope : undefined);
  const results = useMemo(() => {
    if (hybrid.status !== 'ready') return localResults;
    const mine = new Set(saved);
    const ranked = hybrid.ids.filter((id) => mine.has(id)).map((id) => assetById.get(id)).filter((a): a is AssetRef => !!a);
    if (hybrid.closest) {
      const local = new Set(localResults.map((a) => a.id));
      return [...localResults, ...ranked.filter((a) => !local.has(a.id))];
    }
    const seen = new Set(ranked.map((a) => a.id));
    return [...ranked, ...localResults.filter((a) => !seen.has(a.id))];
  }, [hybrid, localResults, saved]);

  if (user === undefined) return <div className="empty">Loading…</div>;
  if (!user) {
    return (
      <section className="band">
        <div className="empty">
          <p>Sign in to save assets to your own gallery and search them, here or from an MCP client.</p>
          <div className="actions" style={{ justifyContent: 'center' }}>
            <a className="pill primary" href={href('/login', { next: '/gallery' })}>
              Log in
            </a>
            <a className="pill" href={href('/login', { mode: 'signup', next: '/gallery' })}>
              Create account
            </a>
          </div>
        </div>
      </section>
    );
  }

  return (
    <>
      <section className="band">
        <div className="band-head">
          <div>
            <span className="eyebrow">{user.name || user.email}</span>
            <h2 className="display-md">Your gallery</h2>
          </div>
          <span className="eyebrow-sm">
            {savesReady ? `${results.length} of ${savedAssets.length} saved` : 'Loading…'}
            {hybrid.status === 'ready' ? (hybrid.closest ? ' · closest matches' : ' · semantic') : hybrid.status === 'loading' ? ' · searching…' : ''}
          </span>
        </div>
        {savedAssets.length > 0 && (
          <div className="filters">
            <input className="search" placeholder="Search your gallery…" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
        )}
        {!savesReady ? (
          <div className="grid">
            {[0, 1, 2].map((i) => (
              <div key={i} className="card">
                <div className="card-preview">
                  <div className="skeleton" />
                </div>
              </div>
            ))}
          </div>
        ) : savedAssets.length === 0 ? (
          <div className="empty">
            Nothing saved yet. Press ♥ on any asset to keep it here. <a href={href('/', { kind: 'all' })}>Browse the library →</a>
          </div>
        ) : results.length ? (
          <div className="grid">
            {results.map((a) => (
              <AssetCard key={a.id} asset={a} />
            ))}
          </div>
        ) : (
          <div className="empty">Nothing in your gallery matches “{q}”.</div>
        )}
      </section>
      <McpTokens />
    </>
  );
}

interface TokenRow {
  $id: string;
  $createdAt: string;
  name: string;
  preview: string;
  lastUsedAt?: string | null;
}

const day = (iso?: string | null) => (iso ? new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : 'never');

/** Personal tokens that let an MCP client read this user's gallery. */
function McpTokens() {
  const { user, jwt } = useAccount();
  const [rows, setRows] = useState<TokenRow[] | null>(null);
  const [name, setName] = useState('Claude Code');
  const [fresh, setFresh] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  const load = useCallback(async () => {
    if (!user) return;
    try {
      const res = await tables.listRows({
        databaseId: GALLERY_DB,
        tableId: 'mcp_tokens',
        queries: [Query.equal('userId', user.$id), Query.orderDesc('$createdAt'), Query.limit(25)],
      });
      setRows(res.rows as unknown as TokenRow[]);
    } catch (e) {
      console.warn('[gallery] could not list tokens:', e);
      setRows([]);
    }
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  const create = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const res = await fetch(`${FUNCTION_URL}/tokens`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${await jwt()}` },
        body: JSON.stringify({ name }),
      });
      const body = (await res.json().catch(() => ({}))) as { token?: string; error?: string };
      if (!res.ok || !body.token) throw new Error(body.error || `Could not create a token (${res.status}).`);
      setFresh(body.token);
      setCopied(false);
      await load();
    } catch (err) {
      setError((err as Error).message || 'Could not create a token.');
    } finally {
      setBusy(false);
    }
  };

  const revoke = async (id: string) => {
    setError('');
    try {
      await tables.deleteRow({ databaseId: GALLERY_DB, tableId: 'mcp_tokens', rowId: id });
      setRows((r) => r?.filter((t) => t.$id !== id) ?? null);
    } catch (e) {
      setError((e as Error).message || 'Could not revoke the token.');
    }
  };

  const command = `claude mcp add --transport http openassets ${FUNCTION_URL}/ --header "Authorization: Bearer ${fresh ?? 'oa_…'}"`;
  const copy = async () => {
    await navigator.clipboard.writeText(command).then(() => setCopied(true), () => setCopied(false));
  };

  return (
    <section className="band">
      <div className="band-head">
        <div>
          <span className="eyebrow">MCP</span>
          <h2 className="display-md">Search your gallery from an agent</h2>
        </div>
      </div>
      <p className="muted" style={{ maxWidth: 720 }}>
        Create a personal token and add it to your MCP client. Your agent can then call <code>list_gallery</code> and{' '}
        <code>search_gallery</code> (“use the rain sticker from my gallery”). Public search works without a token.
      </p>

      <form className="row token-form" onSubmit={create}>
        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={64} aria-label="Token name" placeholder="Token name" />
        <button type="submit" className="primary" disabled={busy}>
          {busy ? 'Creating…' : 'Create MCP token'}
        </button>
      </form>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      {fresh && (
        <div className="note">
          <strong>Copy this now. It won’t be shown again.</strong>
          <pre>{command}</pre>
          <button type="button" className="pill sm" onClick={copy}>
            {copied ? 'Copied' : 'Copy command'}
          </button>
        </div>
      )}

      {rows && rows.length > 0 && (
        <table className="tokens">
          <thead>
            <tr>
              <th>Name</th>
              <th>Token</th>
              <th>Created</th>
              <th>Last used</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {rows.map((t) => (
              <tr key={t.$id}>
                <td>{t.name}</td>
                <td className="mono">{t.preview}…</td>
                <td>{day(t.$createdAt)}</td>
                <td>{day(t.lastUsedAt)}</td>
                <td style={{ textAlign: 'right' }}>
                  <button type="button" className="pill sm" onClick={() => revoke(t.$id)}>
                    Revoke
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
