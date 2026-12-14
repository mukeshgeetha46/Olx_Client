import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { chatApi, chatReadEvent } from '../api/chat.js';
import { socialApi } from '../api/social.js';
import { useLanguage } from '../context/LanguageContext.jsx';
import './chat-notifications.css';

export default function ChatNotifications({ socket, userId }) {
  const { language, t } = useLanguage();
  const route = useLocation();
  const [open, setOpen] = useState(false);
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(false);
  const root = useRef(null);
  const button = useRef(null);
  const request = useRef(null);

  const refresh = useCallback(async () => {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    const [chat, listings] = await Promise.allSettled([
      chatApi.unread(controller.signal),
      socialApi.notifications(controller.signal),
    ]);
    if (controller.signal.aborted) return;
    setData((previous) => ({
      chat: chat.status === 'fulfilled' ? chat.value : previous?.chat,
      listings: listings.status === 'fulfilled' ? listings.value : previous?.listings,
    }));
    setFailed(chat.status === 'rejected' || listings.status === 'rejected');
  }, []);

  useEffect(() => {
    function onMessage(message) {
      if (message.senderId !== userId) void refresh();
    }
    void refresh();
    socket.on('chat:message', onMessage);
    socket.on('listing:published', refresh);
    socket.on('connect', refresh);
    window.addEventListener('focus', refresh);
    window.addEventListener(chatReadEvent, refresh);
    return () => {
      request.current?.abort();
      socket.off('chat:message', onMessage);
      socket.off('listing:published', refresh);
      socket.off('connect', refresh);
      window.removeEventListener('focus', refresh);
      window.removeEventListener(chatReadEvent, refresh);
    };
  }, [refresh, socket, userId]);

  useEffect(() => { setOpen(false); }, [route.key]);

  useEffect(() => {
    if (!open) return;
    function outsideClick(event) {
      if (!root.current?.contains(event.target)) setOpen(false);
    }
    function escape(event) {
      if (event.key !== 'Escape') return;
      setOpen(false);
      button.current?.focus();
    }
    document.addEventListener('pointerdown', outsideClick);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outsideClick);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);

  async function openListing(id) {
    setOpen(false);
    try {
      await socialApi.markNotificationRead(id);
      void refresh();
    } catch {
      // Leave the notification unread so it can be opened again.
    }
  }

  const listingCount = data?.listings?.count ?? 0;
  const count = (data?.chat?.count ?? 0) + listingCount;
  const number = new Intl.NumberFormat(language).format(count);
  const unreadKey = listingCount
    ? (count === 1 ? '{count} unread notification' : '{count} unread notifications')
    : (count === 1 ? '{count} unread message' : '{count} unread messages');
  const unreadLabel = count
    ? t(unreadKey, { count: number })
    : t('Notifications');
  const entries = [
    ...(data?.chat?.messages ?? []).map((item) => ({ ...item, kind: 'chat' })),
    ...(data?.listings?.listings ?? []).map((item) => ({ ...item, kind: 'listing' })),
  ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 20);

  return (
    <div ref={root} className="chat-notifications">
      <button
        ref={button} className="chat-notifications-trigger" type="button" aria-label={unreadLabel} title={t('Notifications')}
        aria-expanded={open} aria-controls="header-notification-panel" onClick={() => {
          if (!open) void refresh();
          setOpen(!open);
        }}
      >
        <span className="stitch-icon" aria-hidden="true">notifications</span>
        {count > 0 && <span className="chat-notifications-count" aria-hidden="true">{count > 99 ? '99+' : number}</span>}
      </button>
      {open && (
        <section className="chat-notifications-panel" id="header-notification-panel" aria-labelledby="header-notification-heading">
          <header><h2 id="header-notification-heading">{t('Notifications')}</h2>{count > 0 && <span>{unreadLabel}</span>}</header>
          {failed && <p role="status">{t('Some notifications could not be loaded.')}</p>}
          {!failed && !data && <p role="status">{t('Loading notifications…')}</p>}
          {data && count === 0 && !failed && <p>{t('No unread notifications')}</p>}
          {count > 0 && (
            <ul>
              {entries.map((item) => (
                <li key={`${item.kind}-${item.id}`}>
                  <Link to={item.kind === 'listing' ? `/ads/${item.adId}` : `/chat/${item.conversationId}`}
                    onClick={item.kind === 'listing' ? () => void openListing(item.id) : () => setOpen(false)}>
                    <span className="chat-notifications-dot" aria-hidden="true" />
                    <span className="chat-notifications-copy">
                      <strong>{item.kind === 'listing' ? item.sellerName : item.senderName}</strong>
                      <span>{item.adTitle}</span>
                      <span>{item.kind === 'listing' ? t('New listing') : item.preview}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <Link className="stitch-link chat-notifications-footer" to="/chat" onClick={() => setOpen(false)}>{t('View all chats')}</Link>
        </section>
      )}
    </div>
  );
}
