import { useState, type MouseEvent } from 'react';
import { useAccount } from './account';
import { href } from './router';

/** ♥ toggle that adds an asset to the user's gallery. Signed out, it goes to log in and comes back. */
export function SaveButton({ id, compact = false }: { id: string; compact?: boolean }) {
  const { user, isSaved, toggleSave } = useAccount();
  const [busy, setBusy] = useState(false);
  const saved = isSaved(id);

  const onClick = async (e: MouseEvent) => {
    // Cards are links: don't open the asset when the heart is clicked.
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      window.location.hash = href('/login', { next: window.location.hash.slice(1) || '/' }).slice(1);
      return;
    }
    setBusy(true);
    try {
      await toggleSave(id);
    } catch (err) {
      console.warn('[gallery] save failed:', err);
    } finally {
      setBusy(false);
    }
  };

  const label = saved ? 'Saved to your gallery (click to remove)' : 'Save to your gallery';
  return (
    <button
      type="button"
      className={`save-btn ${compact ? 'compact' : ''} ${saved ? 'on' : ''}`}
      onClick={onClick}
      disabled={busy || user === undefined}
      aria-pressed={saved}
      aria-label={label}
      title={label}
    >
      <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
        <path
          d="M12 20.5s-7.5-4.6-7.5-10.1A4.4 4.4 0 0 1 12 7.6a4.4 4.4 0 0 1 7.5 2.8c0 5.5-7.5 10.1-7.5 10.1z"
          fill={saved ? 'currentColor' : 'none'}
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      </svg>
      {!compact && <span>{saved ? 'Saved' : 'Save'}</span>}
    </button>
  );
}
