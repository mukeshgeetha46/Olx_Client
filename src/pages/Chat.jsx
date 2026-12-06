import { useEffect, useState } from 'react';
import { Link, NavLink, useParams } from 'react-router-dom';
import { chatApi } from '../api/chat.js';
import { apiErrorMessage } from '../api/http.js';
import ChatThread from '../components/ChatThread.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useChatSocket } from '../hooks/useChatSocket.js';
import { useToast } from '../hooks/useToast.js';

export default function Chat() {
  const { id } = useParams();
  const { user } = useAuth();
  const { socket, connected, status } = useChatSocket();
  const showToast = useToast();
  const [conversations, setConversations] = useState(null);
  const [error, setError] = useState('');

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
    refresh();
    return () => {
      current?.abort();
      socket.off('connect', refresh);
      socket.off('chat:message', refresh);
    };
  }, [socket, showToast]);

  return (
    <div className="space-y-5">
      <h1 className="page-heading">Chats</h1>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:items-start">
        <section className={`min-w-0 rounded-xl border border-slate-200 bg-white ${id ? 'hidden lg:block' : ''}`} aria-label="Conversations">
          {error && <p className="p-4 text-sm text-slate-700">{error}</p>}
          {!conversations && !error && <p role="status" className="p-4 text-sm text-slate-600">Loading conversations…</p>}
          {conversations?.length === 0 && (
            <div className="space-y-2 p-4">
              <p className="text-sm text-slate-600">No conversations yet.</p>
              <Link className="text-link text-sm" to="/ads">Browse ads</Link>
            </div>
          )}
          {Boolean(conversations?.length) && (
            <ul className="max-h-[36rem] divide-y divide-slate-200 overflow-y-auto">
              {conversations.map((conversation) => (
                <li key={conversation.id}>
                  <NavLink
                    className="block space-y-1 p-4 focus-visible:-outline-offset-2 hover:bg-slate-50 aria-[current=page]:bg-emerald-50"
                    to={`/chat/${conversation.id}`}
                  >
                    <p className="break-words font-semibold">{conversation.peer.name}</p>
                    <p className="line-clamp-2 break-words text-sm text-slate-600">{conversation.ad.title}</p>
                  </NavLink>
                </li>
              ))}
            </ul>
          )}
        </section>

        {id ? <ChatThread key={id} id={id} userId={user.id} socket={socket} connected={connected} status={status} /> : (
          <div className="panel hidden text-slate-600 lg:block">Select a conversation to view messages.</div>
        )}
      </div>
    </div>
  );
}
