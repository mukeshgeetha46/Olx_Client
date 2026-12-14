import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { chatApi, chatReadEvent } from '../api/chat.js';
import { apiErrorMessage } from '../api/http.js';
import ChatThread from '../components/ChatThread.jsx';
import ChatAvatar from '../components/ChatAvatar.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useChatConnection } from '../hooks/useChatSocket.js';
import { useToast } from '../hooks/useToast.js';
import './chat.css';

const clock = new Intl.DateTimeFormat('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true });
const calendar = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short' });

function activityLabel(timestamp) {
  const date = new Date(timestamp);
  const today = new Date();
  if (date.toDateString() === today.toDateString()) return clock.format(date).toUpperCase();
  today.setDate(today.getDate() - 1);
  return date.toDateString() === today.toDateString() ? 'Yesterday' : calendar.format(date);
}

export default function Chat() {
  const { id } = useParams();
  const { user } = useAuth();
  const { language, t } = useLanguage();
  const { socket, connected, status } = useChatConnection();
  const showToast = useToast();
  const [conversations, setConversations] = useState(null);
  const [error, setError] = useState('');
  const formatCount = new Intl.NumberFormat(language);

  useEffect(() => {
    let current;

    function refresh() {
      current?.abort();
      const request = new AbortController();
      current = request;
      chatApi.list(request.signal).then((data) => {
        if (request.signal.aborted) return;
        setConversations(data);
        setError('');
      }).catch((failure) => {
        if (request.signal.aborted) return;
        const message = apiErrorMessage(failure);
        setError(message);
        showToast({ kind: 'error', message });
      });
    }

    socket.on('connect', refresh);
    socket.on('chat:message', refresh);
    window.addEventListener(chatReadEvent, refresh);
    window.addEventListener('focus', refresh);
    refresh();
    return () => {
      current?.abort();
      socket.off('connect', refresh);
      socket.off('chat:message', refresh);
      window.removeEventListener(chatReadEvent, refresh);
      window.removeEventListener('focus', refresh);
    };
  }, [socket, showToast]);

  return (
    <div className="stitch-chats">
      <header className="stitch-chat-page-heading"><h1>{t('Chats')}</h1>{conversations && <p>{t(conversations.length === 1 ? '{count} conversation' : '{count} conversations', { count: conversations.length })}</p>}</header>
      <div className={`stitch-chat-workspace${id ? ' stitch-chat-open' : ''}`}>
        <section className="stitch-chat-sidebar" aria-labelledby="chat-sidebar-heading">
          <h2 id="chat-sidebar-heading">{t('Recent inquiries')}</h2>
          {error && <p className="p-4 text-sm text-slate-700">{error}</p>}
          {!conversations && !error && <p role="status" className="p-4 text-sm text-slate-600">{t('Loading conversations…')}</p>}
          {conversations?.length === 0 && (
            <div className="space-y-2 p-4">
              <p className="text-sm text-slate-600">{t('No conversations yet.')}</p>
              <Link className="stitch-link" to="/ads">{t('Browse ads')}</Link>
            </div>
          )}
          {Boolean(conversations?.length) && (
            <ul className="stitch-chat-list">
              {conversations.map((conversation) => (
                <li key={conversation.id}>
                  <Link className="stitch-chat-row" to={`/chat/${conversation.id}`} aria-current={Number(id) === conversation.id ? 'true' : undefined}>
                    <ChatAvatar peer={conversation.peer} />
                    <div className="stitch-chat-row-copy"><p>{conversation.peer.name}</p><span>{conversation.ad.title}</span></div>
                    <div className="stitch-chat-row-meta">
                      <time dateTime={conversation.updatedAt}>{t(activityLabel(conversation.updatedAt))}</time>
                      {conversation.unreadCount > 0 && (
                        <span className="stitch-chat-unread">
                          <span className="sr-only">{t(conversation.unreadCount === 1 ? '{count} unread message' : '{count} unread messages', { count: formatCount.format(conversation.unreadCount) })}</span>
                          <span aria-hidden="true">{formatCount.format(conversation.unreadCount)}</span>
                        </span>
                      )}
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        {id ? <ChatThread key={id} id={id} userId={user.id} socket={socket} connected={connected} status={status} /> : (
          <div className="stitch-chat-idle">{t('Select a conversation to view messages.')}</div>
        )}
      </div>
    </div>
  );
}
