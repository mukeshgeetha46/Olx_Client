import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { apiErrorMessage } from '../api/http.js';
import { useAuth } from '../hooks/useAuth.js';
import { useToast } from '../hooks/useToast.js';

const linkClass = ({ isActive }) => isActive
  ? 'rounded-lg bg-emerald-50 px-2.5 py-2 text-emerald-900 sm:px-3'
  : 'rounded-lg px-2.5 py-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900 sm:px-3';

export default function Layout() {
  const { user, loading, logout } = useAuth();
  const [signingOut, setSigningOut] = useState(false);
  const showToast = useToast();

  async function signOut() {
    setSigningOut(true);
    try {
      await logout();
    } catch (error) {
      showToast({ kind: 'error', message: apiErrorMessage(error) });
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <>
      <header className="border-b border-slate-200 bg-white">
        <div className="page-width flex min-h-16 flex-wrap items-center justify-between gap-x-3 gap-y-1 py-2">
          <Link className="text-xl font-extrabold tracking-tight text-emerald-900 sm:text-2xl" to="/">QuickSell dfsdf</Link>
          <nav aria-label="Marketplace" className="flex flex-wrap items-center gap-1 text-sm font-semibold">
            <NavLink to="/ads" className={linkClass}>Browse</NavLink>
            <NavLink to="/post-ad" className={linkClass}>Post ad</NavLink>
          </nav>
          {!loading && (
            <nav aria-label="Account" className="flex flex-wrap items-center gap-1 text-sm font-semibold">
              {user ? (
                <>
                  <NavLink className={linkClass} to="/my-ads">My Ads</NavLink>
                  <NavLink className={linkClass} to="/favorites">Favorites</NavLink>
                  <NavLink className={linkClass} to="/chat">Chats</NavLink>
                  <NavLink className={linkClass} to="/profile">Profile</NavLink>
                  {user.role === 'admin' && <NavLink className={linkClass} to="/admin">Admin</NavLink>}
                  <button type="button" className="rounded-lg px-2.5 py-2 text-slate-600 hover:bg-slate-100" onClick={signOut} disabled={signingOut}>
                    {signingOut ? 'Signing out…' : 'Sign out'}
                  </button>
                </>
              ) : (
                <>
                  <NavLink className={linkClass} to="/login">Sign in</NavLink>
                  <Link className="button-primary" to="/register">Register</Link>
                </>
              )}
            </nav>
          )}
        </div>
      </header>
      <main className="page-width py-8 sm:py-12">
        <Outlet />
      </main>
    </>
  );
}
