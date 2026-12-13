import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { chatApi } from '../api/chat.js';
import { apiErrorMessage } from '../api/http.js';
import { useToast } from '../hooks/useToast.js';
import { formatRupees } from '../utils/price.js';
import ChatAvatar from './ChatAvatar.jsx';

const messageTime = new Intl.DateTimeFormat('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true });
const fullTime = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

function mergeMessages(first, second) {
  return [...new Map([...first, ...second].map((message) => [message.id, message])).values()]
    .sort((a, b) => a.id - b.id);
}

export default function ChatThread({ id, userId, socket, connected, status }) {
  const showToast = useToast();
  const [thread, setThread] = useState(null);
  const [error, setError] = useState('');
  const [loadingEarlier, setLoadingEarlier] = useState(false);
  const earlierRequest = useRef(null);
  const log = useRef(null);
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({ defaultValues: { body: '' } });

  useEffect(() => {
    let latestRequest = null;
    let arrivals = [];

    function receive(message) {
      if (message.conversationId !== Number(id)) return;
      if (latestRequest) arrivals.push(message);
      setThread((current) => current && { ...current, messages: mergeMessages(current.messages, [message]) });
    }

    function loadLatest() {
      latestRequest?.abort();
      earlierRequest.current?.abort();
      setLoadingEarlier(false);
      arrivals = [];
      const request = new AbortController();
      latestRequest = request;

      chatApi.history(id, { signal: request.signal }).then((result) => {
        if (request.signal.aborted) return;
        setError('');
        setThread({ ...result, messages: mergeMessages(result.messages, arrivals) });
      }).catch((failure) => {
        if (request.signal.aborted) return;
        const message = apiErrorMessage(failure);
        setThread(null);
        setError(message);
        showToast({ kind: 'error', message });
      }).finally(() => {
        if (latestRequest === request) latestRequest = null;
      });
    }

    socket.on('chat:message', receive);
    socket.on('connect', loadLatest);
    loadLatest();
    return () => {
      latestRequest?.abort();
      earlierRequest.current?.abort();
      socket.off('chat:message', receive);
      socket.off('connect', loadLatest);
    };
  }, [id, socket, showToast]);

  const lastMessageId = thread?.messages.at(-1)?.id;
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [lastMessageId]);

  async function loadEarlier() {
    const request = new AbortController();
    earlierRequest.current = request;
    setLoadingEarlier(true);
    try {
      const result = await chatApi.history(id, { before: thread.before, signal: request.signal });
      if (!request.signal.aborted) {
        setThread((current) => current && { ...current, before: result.before, messages: mergeMessages(result.messages, current.messages) });
      }
    } catch (failure) {
      if (!request.signal.aborted) showToast({ kind: 'error', message: apiErrorMessage(failure) });
    } finally {
      if (earlierRequest.current === request && !request.signal.aborted) setLoadingEarlier(false);
    }
  }

  async function send({ body }) {
    if (!socket.connected) return;
    try {
      const reply = await socket.timeout(8000).emitWithAck('chat:send', { conversationId: Number(id), body });
      if (!reply.success) {
        showToast({ kind: 'error', message: reply.message });
        return;
      }
      setThread((current) => current && { ...current, messages: mergeMessages(current.messages, [reply.data]) });
      reset();
    } catch {
      showToast({ kind: 'error', message: 'Delivery could not be confirmed. Check the conversation before sending again.' });
    }
  }

  return (
    <section className="stitch-chat-thread" aria-label="Conversation">
      <div className="stitch-chat-thread-header">
        <Link className="stitch-link stitch-chat-back" to="/chat"><span className="stitch-icon" aria-hidden="true">arrow_back</span>Back to chats</Link>
        {thread && (
          <div className="stitch-chat-peer">
            <ChatAvatar peer={thread.conversation.peer} />
            <div className="stitch-chat-peer-copy">
              <h2>{thread.conversation.peer.name}</h2>
              <p>{thread.conversation.ad.title}{thread.conversation.ad.price != null && ` · ${formatRupees(thread.conversation.ad.price)}`}</p>
            </div>
            {thread.conversation.ad.status === 'active' && <Link className="stitch-chat-view" to={`/ads/${thread.conversation.ad.id}`}>View ad</Link>}
          </div>
        )}
        {status && <p role="status" className="text-sm text-slate-600">{status}</p>}
      </div>

      {error && <p className="p-4 text-slate-700 sm:p-5">{error}</p>}
      {!thread && !error && <p role="status" className="p-4 text-slate-600 sm:p-5">Loading messages…</p>}
      {thread && (
        <>
          <div ref={log} className="stitch-message-scroll">
            {thread.before && (
              <button className="button-secondary mx-auto mb-4 flex" type="button" disabled={loadingEarlier} onClick={loadEarlier}>
                {loadingEarlier ? 'Loading earlier messages…' : 'Load earlier messages'}
              </button>
            )}
            {thread.messages.length ? (
              <ol role="log" aria-label="Messages" className="stitch-message-list">
                {thread.messages.map((message) => {
                  const own = message.senderId === userId;
                  return (
                    <li key={message.id} className={`stitch-message${own ? ' stitch-message-own' : ''}`}>
                      <p className="stitch-message-body">{message.body}</p>
                      <p className="stitch-message-meta">
                        <span>{own ? 'You' : thread.conversation.peer.name} · </span>
                        <time dateTime={message.createdAt} title={fullTime.format(new Date(message.createdAt))}>{messageTime.format(new Date(message.createdAt)).toUpperCase()}</time>
                      </p>
                    </li>
                  );
                })}
              </ol>
            ) : <p className="text-sm text-slate-600">No messages yet.</p>}
          </div>
          <form className="stitch-chat-composer" onSubmit={handleSubmit(send)} noValidate>
            <label className="sr-only" htmlFor="chat-message">Message</label>
            <div className="stitch-composer-row">
              <textarea
                id="chat-message" rows={1} maxLength={2000} className="field" placeholder={`Write a message to ${thread.conversation.peer.name}…`}
                aria-invalid={Boolean(errors.body)} aria-describedby={errors.body ? 'chat-message-error' : undefined}
                {...register('body', { validate: (body) => Boolean(body.trim()) || 'Enter a message.' })}
              />
              <button className="button-primary justify-center" type="submit" disabled={!connected || isSubmitting}>{isSubmitting ? 'Sending…' : 'Send'}</button>
            </div>
            {errors.body && <p id="chat-message-error" className="text-sm text-red-700">{errors.body.message}</p>}
          </form>
        </>
      )}
    </section>
  );
}
