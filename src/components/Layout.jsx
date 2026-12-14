import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { ChatSocketContext, useChatSocket } from '../hooks/useChatSocket.js';
import { useToast } from '../hooks/useToast.js';
import ChatNotifications from './ChatNotifications.jsx';
import ProfileAvatar from './ProfileAvatar.jsx';

const linkClass = ({ isActive }) => isActive
  ? 'nav-link nav-link-active'
  : 'nav-link';

export default function Layout() {
  const { user, loading } = useAuth();
  const userId = user?.id;
  const chat = useChatSocket(userId);
  const { socket } = chat;
  const showToast = useToast();
  const { t } = useLanguage();
  const { pathname } = useLocation();
  const authPage = /^\/(?:login|register)\/?$/i.test(pathname);
  const stitchMarketplace = authPage || pathname === '/' || /^\/(?:admin(?:\/[^/]+)?|ads(?:\/[^/]+(?:\/edit)?)?|chat(?:\/[^/]+)?|sellers\/[^/]+|my-ads|favorites|profile(?:\/(?:settings(?:\/[^/]+)?|language|edit|followers|following))?|cart|post-ad)\/?$/i.test(pathname);
  const help = useRef(null);
  const [footerTopic, setFooterTopic] = useState('Help');
  const content = useRef(null);
  const outsideChat = !/^\/chat(?:\/|$)/i.test(pathname);
  const showChatNotification = Boolean(user && user.chatNotifications !== false && outsideChat);
  const notificationText = t('New chat message');

  useEffect(() => {
    if (!showChatNotification) return;
    function notify(message) {
      if (message.senderId !== userId) showToast({ kind: 'success', message: notificationText });
    }
    socket.on('chat:message', notify);
    return () => { socket.off('chat:message', notify); };
  }, [socket, userId, showChatNotification, notificationText, showToast]);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const entrance = content.current?.animate(
      [{ opacity: 0.45, transform: 'translateY(7px)' }, { opacity: 1, transform: 'translateY(0)' }],
      { duration: 240, easing: 'ease-out' },
    );
    return () => entrance?.cancel();
  }, [pathname]);

  return (
    <div className={stitchMarketplace ? 'stitch-marketplace' : undefined}>
      {!authPage && <header className="site-header">
        <div className="page-width header-layout">
          <Link className="brand" to="/">
            <span className="brand-mark" aria-hidden="true">{stitchMarketplace ? <span className="stitch-icon">north_east</span> : <i />}</span>
            <span>QuickSell</span>
          </Link>
          <nav aria-label={t('Marketplace')} className="header-market">
            <NavLink to="/ads" end className={linkClass}>{t('Browse ads')}</NavLink>
          </nav>
          <div className="header-post"><Link className="button-primary" to="/post-ad"><span aria-hidden="true" className={stitchMarketplace ? 'stitch-icon' : undefined}>{stitchMarketplace ? 'add_circle' : '+'}</span>{t('Post ad')}</Link></div>
          <nav aria-label={t('Account')} className="header-account">
            {!loading && (user ? (
              <>
                <NavLink className={linkClass} to="/my-ads">{t('My Ads')}</NavLink>
                <NavLink className={linkClass} to="/favorites">{t('Favorites')}</NavLink>
                <NavLink className={linkClass} to="/chat">{t('Chats')}</NavLink>
                {user.role === 'admin' && <NavLink className={linkClass} to="/admin">{t('Admin')}</NavLink>}
                <NavLink className="header-avatar-link" to="/profile" aria-label={t('Profile')} title={t('Profile')}>
                  <ProfileAvatar user={user} />
                </NavLink>
                <ChatNotifications key={userId} socket={socket} userId={userId} />
              </>
            ) : (
              <>
                <NavLink className={linkClass} to="/login">{t('Sign in')}</NavLink>
                <NavLink className={linkClass} to="/register">{t('Register')}</NavLink>
              </>
            ))}
          </nav>
        </div>
      </header>}
      <main ref={content} className={`page-width site-main${authPage ? ' stitch-auth-shell' : ''}`}>
        <ChatSocketContext.Provider value={chat}><Outlet /></ChatSocketContext.Provider>
      </main>
      {stitchMarketplace && !authPage && <footer className="stitch-footer">
        <div className="page-width"><p><Link to="/">QuickSell</Link> <span>· {t('Local secondhand classifieds')}</span></p>
          <nav aria-label={t('Help')}><Link to="/ads">{t('Browse ads')}</Link>{['Safety tips', 'Help'].map((topic) => <button key={topic} type="button" onClick={() => { setFooterTopic(topic); help.current.showModal(); }}>{t(topic)}</button>)}</nav>
        </div>
        <dialog ref={help} aria-labelledby="footer-topic"><h2 id="footer-topic">{t(footerTopic)}</h2>
          <p>{t(footerTopic === 'Safety tips' ? 'Keep conversations in QuickSell chat and use Report ad if a listing looks suspicious.' : 'Use Browse ads to find an item, Post ad to create a listing, or My Ads to manage your posts.')}</p>
          <form method="dialog"><button className="button-primary">{t('Close')}</button></form>
        </dialog>
      </footer>}
    </div>
  );
}
