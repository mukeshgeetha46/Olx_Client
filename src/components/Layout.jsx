import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { apiErrorMessage } from '../api/http.js';
import { useAuth } from '../hooks/useAuth.js';
import { useToast } from '../hooks/useToast.js';

const linkClass = ({ isActive }) => isActive
  ? 'nav-link nav-link-active'
  : 'nav-link';

export default function Layout() {
  const { user, loading, logout } = useAuth();
  const [signingOut, setSigningOut] = useState(false);
  const showToast = useToast();
  const { pathname } = useLocation();
  const authPage = /^\/(?:login|register)\/?$/i.test(pathname);
  const stitchMarketplace = authPage || pathname === '/' || /^\/(?:admin(?:\/[^/]+)?|ads(?:\/[^/]+(?:\/edit)?)?|chat(?:\/[^/]+)?|my-ads|favorites|profile|post-ad)\/?$/i.test(pathname);
  const help = useRef(null);
  const [footerTopic, setFooterTopic] = useState('Help');
  const content = useRef(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const entrance = content.current?.animate(
      [{ opacity: 0.45, transform: 'translateY(7px)' }, { opacity: 1, transform: 'translateY(0)' }],
      { duration: 240, easing: 'ease-out' },
    );
    return () => entrance?.cancel();
  }, [pathname]);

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
    <div className={stitchMarketplace ? 'stitch-marketplace' : undefined}>
      {!authPage && <header className="site-header">
        <div className="page-width header-layout">
          <Link className="brand" to="/">
            <span className="brand-mark" aria-hidden="true">{stitchMarketplace ? <span className="stitch-icon">north_east</span> : <i />}</span>
            <span>QuickSell</span>
          </Link>
          <nav aria-label="Marketplace" className="header-market">
            <NavLink to="/ads" end className={linkClass}>Browse ads</NavLink>
          </nav>
          <div className="header-post"><Link className="button-primary" to="/post-ad"><span aria-hidden="true" className={stitchMarketplace ? 'stitch-icon' : undefined}>{stitchMarketplace ? 'add_circle' : '+'}</span> Post ad</Link></div>
          <nav aria-label="Account" className="header-account">
            {!loading && (user ? (
              <>
                <NavLink className={linkClass} to="/my-ads">My Ads</NavLink>
                <NavLink className={linkClass} to="/favorites">Favorites</NavLink>
                <NavLink className={linkClass} to="/chat">Chats</NavLink>
                <NavLink className={linkClass} to="/profile">Profile</NavLink>
                {user.role === 'admin' && <NavLink className={linkClass} to="/admin">Admin</NavLink>}
                <button type="button" className="nav-link" onClick={signOut} disabled={signingOut}>
                  {signingOut ? 'Signing out…' : 'Sign out'}
                </button>
              </>
            ) : (
              <>
                <NavLink className={linkClass} to="/login">Sign in</NavLink>
                <NavLink className={linkClass} to="/register">Register</NavLink>
              </>
            ))}
          </nav>
        </div>
      </header>}
      <main ref={content} className={`page-width site-main${authPage ? ' stitch-auth-shell' : ''}`}>
        <Outlet />
      </main>
      {stitchMarketplace && !authPage && <footer className="stitch-footer">
        <div className="page-width"><p><Link to="/">QuickSell</Link> <span>· Local secondhand classifieds</span></p>
          <nav aria-label="Footer"><Link to="/ads">Browse ads</Link>{['Safety tips', 'Help'].map((topic) => <button key={topic} type="button" onClick={() => { setFooterTopic(topic); help.current.showModal(); }}>{topic}</button>)}</nav>
        </div>
        <dialog ref={help} aria-labelledby="footer-topic"><h2 id="footer-topic">{footerTopic}</h2>
          <p>{footerTopic === 'Safety tips' ? 'Keep conversations in QuickSell chat and use Report ad if a listing looks suspicious.' : 'Use Browse ads to find an item, Post ad to create a listing, or My Ads to manage your posts.'}</p>
          <form method="dialog"><button className="button-primary">Close</button></form>
        </dialog>
      </footer>}
    </div>
  );
}
