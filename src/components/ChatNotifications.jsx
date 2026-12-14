import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { chatApi, chatReadEvent } from '../api/chat.js';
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
    try {
      const unread = await chatApi.unread(controller.signal);
      if (controller.signal.aborted) return;
      setData(unread);
      setFailed(false);
    } catch {
      if (!controller.signal.aborted) setFailed(true);
    }
  }, []);

  useEffect(() => {
    function onMessage(message) {
      if (message.senderId !== userId) void refresh();
    }
    void refresh();
    socket.on('chat:message', onMessage);
    socket.on('connect', refresh);
    window.addEventListener('focus', refresh);
    window.addEventListener(chatReadEvent, refresh);
    return () => {
      request.current?.abort();
      socket.off('chat:message', onMessage);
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

  const count = data?.count ?? 0;
  const number = new Intl.NumberFormat(language).format(count);
  const unreadLabel = count
    ? t(count === 1 ? '{count} unread message' : '{count} unread messages', { count: number })
    : t('Notifications');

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
          {failed && <p role="status">{t('Unread messages could not be loaded.')}</p>}
          {!failed && !data && <p role="status">{t('Loading messages…')}</p>}
          {data && count === 0 && !failed && <p>{t('No unread messages')}</p>}
          {count > 0 && (
            <ul>
              {data.messages.map((message) => (
                <li key={message.id}>
                  <Link to={`/chat/${message.conversationId}`} onClick={() => setOpen(false)}>
                    <span className="chat-notifications-dot" aria-hidden="true" />
                    <span className="chat-notifications-copy">
                      <strong>{message.senderName}</strong>
                      <span>{message.adTitle}</span>
                      <span>{message.preview}</span>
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
