import { useAuth } from '../contexts/AuthContext';
import { useUIStore } from '../stores/uiStore';

export function ProfilePage() {
  const { user, loading, signingIn, signInError, signIn, signOutUser } = useAuth();
  const { darkMode, setDarkMode } = useUIStore();

  if (loading) return <div className="p-6">Loading...</div>;

  const meta = (user?.user_metadata ?? {}) as { full_name?: string; name?: string; avatar_url?: string; picture?: string };
  const displayName = meta.full_name ?? meta.name ?? user?.email ?? 'User';
  const photoURL = meta.avatar_url ?? meta.picture;
  const initials = displayName.split(' ').map(p => p[0]).join('').slice(0, 2).toUpperCase();

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 sm:px-6 sm:py-8 min-w-0 relative">
      {/* Background glow effects */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-blue-500/25 blur-3xl dark:bg-blue-600/20 hidden sm:block" />
      <div className="pointer-events-none absolute right-0 top-1/4 h-96 w-96 rounded-full bg-sky-400/25 blur-3xl dark:bg-indigo-500/10 hidden sm:block" />
      <div className="pointer-events-none absolute bottom-0 left-1/3 h-96 w-96 rounded-full bg-indigo-400/20 blur-3xl dark:bg-purple-500/10 hidden sm:block" />
      <div className="rounded-2xl border border-black/10 dark:border-white/10 bg-white/[0.80] dark:bg-white/[0.08] backdrop-blur-xl p-5 sm:p-6 w-full min-w-0">
        <h1 className="text-2xl font-bold mb-4 text-slate-900 dark:text-white">Profile</h1>

        {user ? (
          <div className="flex flex-col sm:flex-row items-center gap-4 mb-6">
            {photoURL ? (
              <img src={photoURL} alt={displayName} className="w-16 h-16 rounded-full" />
            ) : (
              <div className="w-16 h-16 rounded-full bg-indigo-500 text-white flex items-center justify-center text-lg font-bold">{initials}</div>
            )}
            <div className="min-w-0 text-center sm:text-left">
              <p className="font-semibold truncate text-slate-900 dark:text-white">{displayName}</p>
              <p className="text-sm text-slate-500 dark:text-white/60 truncate">{user.email}</p>
            </div>
            <button onClick={signOutUser} className="sm:ml-auto w-full sm:w-auto px-4 py-2 rounded bg-rose-600 text-white hover:bg-rose-700">Log out</button>
          </div>
        ) : (
          <div className="mb-6">
            <p className="text-sm text-slate-600 dark:text-white/60 mb-3">Sign in with your Google account to sync your data.</p>
            <button
              onClick={signIn}
              disabled={signingIn}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2 rounded text-slate-900 dark:text-white bg-white dark:bg-white/[0.08] border border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {signingIn ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-5 w-5" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Opening Google...
                </>
              ) : (
                <>
                  <svg className="w-5 h-5" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
                  Sign in with Google
                </>
              )}
            </button>
            {signInError && (
              <p className="mt-3 text-sm text-rose-600 dark:text-rose-400">{signInError}</p>
            )}
          </div>
        )}

        <div className="border-t border-black/10 dark:border-white/10 pt-4">
          <h2 className="text-sm font-semibold mb-2 text-slate-800 dark:text-slate-200">Appearance</h2>
          <div className="flex gap-2">
            <button
              onClick={() => setDarkMode(false)}
              aria-pressed={!darkMode}
              className={`px-3 py-1.5 rounded border border-black/10 dark:border-white/10 text-sm ${!darkMode ? 'bg-indigo-600 text-white' : 'text-slate-700 dark:text-white/75 bg-white/[0.60] dark:bg-white/[0.10]'}`}
            >
              L
            </button>
            <button
              onClick={() => setDarkMode(true)}
              aria-pressed={darkMode}
              className={`px-3 py-1.5 rounded border border-black/10 dark:border-white/10 text-sm ${darkMode ? 'bg-indigo-600 text-white' : 'bg-white/[0.60] dark:bg-white/[0.10]'}`}
            >
              D
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
