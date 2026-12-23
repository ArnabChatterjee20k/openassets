import { KIND_DIRS, KIND_LABELS, type Kind } from '@/lib/types';
import { href, useRoute } from './router';
import { Home } from './pages/Home';
import { DropPage } from './pages/DropPage';
import { AssetPage } from './pages/AssetPage';
import { RenderPage } from './pages/RenderPage';
import { LoginPage } from './pages/LoginPage';
import { GalleryPage } from './pages/GalleryPage';
import { AccountProvider, useAccount } from './account';

const NAV_KINDS: Kind[] = ['scene', 'widget', 'card3d', 'icon3d', 'video', 'banner', 'sticker', 'icon'];

export function App() {
  const { path, query } = useRoute();

  // Headless render target for CI: no chrome, no layout, no account.
  if (path.startsWith('/render/')) return <RenderPage id={path.slice('/render/'.length)} query={query} />;

  return (
    <AccountProvider>
      <Site path={path} query={query} />
    </AccountProvider>
  );
}

function AccountLinks() {
  const { user, logOut } = useAccount();
  if (user === undefined) return null;
  if (!user)
    return (
      <a className="pill sm" href={href('/login', { next: window.location.hash.slice(1) || '/' })}>
        Log in
      </a>
    );
  return (
    <span className="row nav-account">
      <a className="pill sm" href={href('/gallery')}>
        ♥ Gallery
      </a>
      <button type="button" className="pill sm" onClick={() => logOut()} title={user.email}>
        Log out
      </button>
    </span>
  );
}

function Site({ path, query }: { path: string; query: URLSearchParams }) {
  let page;
  if (path.startsWith('/kit/')) page = <DropPage date={path.slice('/kit/'.length)} />;
  else if (path.startsWith('/drop/')) page = <DropPage date={path.slice('/drop/'.length)} />;
  else if (path === '/login') page = <LoginPage query={query} />;
  else if (path === '/gallery') page = <GalleryPage />;
  else if (path.startsWith('/asset/')) page = <AssetPage key={path} id={path.slice('/asset/'.length)} query={query} />;
  else page = <Home query={query} />;

  const activeKind = path === '/' ? query.get('kind') : null;

  return (
    <div className="shell">
      <header className="nav">
        <div className="container nav-inner">
          <a href="#/" className="wordmark">
            OpenAssets
          </a>
          <nav className="nav-links">
            {NAV_KINDS.map((k) => (
              <a key={k} href={href('/', { kind: KIND_DIRS[k] })} className={activeKind === KIND_DIRS[k] ? 'on' : ''}>
                {KIND_LABELS[k]}
              </a>
            ))}
            <a href={href('/', { view: 'kits' })}>Kits</a>
          </nav>
          <AccountLinks />
        </div>
      </header>
      <main className="container">{page}</main>
      <footer className="footer">
        <div className="container footer-inner">
          <span>OpenAssets</span>
          <span className="eyebrow-sm">Free · editable · new kit daily</span>
        </div>
      </footer>
    </div>
  );
}
