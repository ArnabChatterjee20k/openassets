// Signed-in user + their gallery (saved assets), shared through context.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AppwriteException, ID, Permission, Query, Role, type Models } from 'appwrite';
import { account, GALLERY_DB, tables } from './appwrite';

type User = Models.User<Models.Preferences>;

interface AccountState {
  /** undefined while the session is being checked, null when signed out. */
  user: User | null | undefined;
  signUp(name: string, email: string, password: string): Promise<void>;
  logIn(email: string, password: string): Promise<void>;
  logOut(): Promise<void>;
  /** A short-lived JWT for calling the function as this user. */
  jwt(): Promise<string>;
  /** Saved asset ids, newest first. Empty when signed out. */
  saved: string[];
  savesReady: boolean;
  isSaved(id: string): boolean;
  /** Save or unsave. Resolves false if the user must sign in first. */
  toggleSave(id: string): Promise<boolean>;
}

const Ctx = createContext<AccountState | null>(null);
const JWT_REUSE_MS = 10 * 60 * 1000; // Appwrite JWTs last 15 minutes.
const MAX_SAVES = 2000;

/** A readable message for the auth forms. */
export function authError(e: unknown): string {
  if (e instanceof AppwriteException) {
    if (e.type === 'user_invalid_credentials') return 'Wrong email or password.';
    if (e.type === 'user_already_exists') return 'An account with that email already exists. Log in instead.';
    if (e.type === 'general_argument_invalid' || e.type === 'password_recently_used') return e.message;
    if (e.code === 429) return 'Too many attempts. Wait a minute and try again.';
    return e.message;
  }
  return 'Something went wrong. Check your connection and try again.';
}

async function loadSaves(userId: string): Promise<Map<string, string>> {
  const out = new Map<string, string>(); // assetId → rowId, newest first
  let cursor: string | undefined;
  while (out.size < MAX_SAVES) {
    const res = await tables.listRows({
      databaseId: GALLERY_DB,
      tableId: 'saves',
      queries: [Query.equal('userId', userId), Query.orderDesc('$createdAt'), Query.limit(100), ...(cursor ? [Query.cursorAfter(cursor)] : [])],
    });
    for (const r of res.rows) if (!out.has(r.assetId as string)) out.set(r.assetId as string, r.$id);
    if (res.rows.length < 100) break;
    cursor = res.rows.at(-1)!.$id;
  }
  return out;
}

export function AccountProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [saves, setSaves] = useState<Map<string, string>>(new Map());
  const [savesReady, setSavesReady] = useState(false);
  const jwtCache = useRef<{ token: string; at: number } | null>(null);

  useEffect(() => {
    account.get().then(setUser, () => setUser(null));
  }, []);

  useEffect(() => {
    setSaves(new Map());
    setSavesReady(false);
    if (!user) return;
    let live = true;
    loadSaves(user.$id)
      .then((m) => live && setSaves(m))
      .catch((e) => console.warn('[gallery] could not load saves:', e))
      .finally(() => live && setSavesReady(true));
    return () => {
      live = false;
    };
  }, [user]);

  const logIn = useCallback(async (email: string, password: string) => {
    await account.createEmailPasswordSession({ email, password });
    setUser(await account.get());
  }, []);

  const signUp = useCallback(
    async (name: string, email: string, password: string) => {
      await account.create({ userId: ID.unique(), email, password, name: name || undefined });
      await logIn(email, password);
    },
    [logIn],
  );

  const logOut = useCallback(async () => {
    await account.deleteSession({ sessionId: 'current' }).catch(() => {});
    jwtCache.current = null;
    setUser(null);
  }, []);

  const jwt = useCallback(async () => {
    const c = jwtCache.current;
    if (c && Date.now() - c.at < JWT_REUSE_MS) return c.token;
    const { jwt: token } = await account.createJWT();
    jwtCache.current = { token, at: Date.now() };
    return token;
  }, []);

  const toggleSave = useCallback(
    async (assetId: string) => {
      if (!user) return false;
      const rowId = saves.get(assetId);
      if (rowId === 'pending') return true; // a save for this asset is still in flight
      if (rowId) {
        setSaves((m) => {
          const n = new Map(m);
          n.delete(assetId);
          return n;
        });
        try {
          await tables.deleteRow({ databaseId: GALLERY_DB, tableId: 'saves', rowId });
        } catch (e) {
          setSaves((m) => new Map([[assetId, rowId], ...m]));
          throw e;
        }
        return true;
      }
      setSaves((m) => new Map([[assetId, 'pending'], ...m]));
      try {
        const row = await tables.createRow({
          databaseId: GALLERY_DB,
          tableId: 'saves',
          rowId: ID.unique(),
          data: { userId: user.$id, assetId },
          // Private to the owner: only they can read or remove it.
          permissions: [Permission.read(Role.user(user.$id)), Permission.delete(Role.user(user.$id))],
        });
        setSaves((m) => new Map([...m].map(([k, v]) => [k, k === assetId ? row.$id : v])));
      } catch (e) {
        // Already saved from another tab: resync instead of failing.
        if (e instanceof AppwriteException && e.code === 409) setSaves(await loadSaves(user.$id));
        else {
          setSaves((m) => {
            const n = new Map(m);
            n.delete(assetId);
            return n;
          });
          throw e;
        }
      }
      return true;
    },
    [user, saves],
  );

  const value = useMemo<AccountState>(
    () => ({
      user,
      signUp,
      logIn,
      logOut,
      jwt,
      saved: [...saves.keys()],
      savesReady,
      isSaved: (id) => saves.has(id),
      toggleSave,
    }),
    [user, signUp, logIn, logOut, jwt, saves, savesReady, toggleSave],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAccount(): AccountState {
  const v = useContext(Ctx);
  if (!v) throw new Error('useAccount must be used inside <AccountProvider>');
  return v;
}
