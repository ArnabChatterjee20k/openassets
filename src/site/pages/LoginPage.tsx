import { useEffect, useState, type FormEvent } from 'react';
import { authError, useAccount } from '../account';
import { href } from '../router';

/** Only follow in-app `next` targets (no external redirects). */
const safeNext = (next: string | null) => (next && next.startsWith('/') && !next.startsWith('//') ? next : '/gallery');

export function LoginPage({ query }: { query: URLSearchParams }) {
  const { user, logIn, signUp } = useAccount();
  const [mode, setMode] = useState<'login' | 'signup'>(query.get('mode') === 'signup' ? 'signup' : 'login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const next = safeNext(query.get('next'));

  useEffect(() => {
    if (user) window.location.hash = href(next).slice(1);
  }, [user, next]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (mode === 'signup' && password.length < 8) return setError('Use at least 8 characters for your password.');
    setBusy(true);
    try {
      if (mode === 'signup') await signUp(name.trim(), email.trim(), password);
      else await logIn(email.trim(), password);
    } catch (err) {
      setError(authError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="auth">
      <span className="eyebrow">Your gallery</span>
      <h1 className="display-md">{mode === 'signup' ? 'Create an account' : 'Log in'}</h1>
      <p className="muted">Save assets to your gallery, then search them here or from any MCP client.</p>

      <div className="segmented" role="tablist">
        <button type="button" role="tab" aria-selected={mode === 'login'} className={mode === 'login' ? 'on' : ''} onClick={() => setMode('login')}>
          Log in
        </button>
        <button type="button" role="tab" aria-selected={mode === 'signup'} className={mode === 'signup' ? 'on' : ''} onClick={() => setMode('signup')}>
          Sign up
        </button>
      </div>

      <form className="auth-form" onSubmit={submit}>
        {mode === 'signup' && (
          <label>
            <span className="eyebrow-sm">Name (optional)</span>
            <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={128} />
          </label>
        )}
        <label>
          <span className="eyebrow-sm">Email</span>
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        </label>
        <label>
          <span className="eyebrow-sm">Password</span>
          <input
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
          />
        </label>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <button type="submit" className="primary" disabled={busy}>
          {busy ? 'One moment…' : mode === 'signup' ? 'Create account' : 'Log in'}
        </button>
      </form>
    </section>
  );
}
