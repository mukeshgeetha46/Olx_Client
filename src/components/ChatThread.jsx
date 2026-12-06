import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { chatApi } from '../api/chat.js';
import { apiErrorMessage } from '../api/http.js';
import { useToast } from '../hooks/useToast.js';

const messageTime = new Intl.DateTimeFormat(undefined, { dateStyle: 'short', timeStyle: 'short' });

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
    <section className="min-w-0 rounded-xl border border-slate-200 bg-white" aria-label="Conversation">
      <div className="space-y-2 border-b border-slate-200 p-4 sm:p-5">
        <Link className="text-link inline-block text-sm lg:hidden" to="/chat">Back to chats</Link>
        {thread && (
          <>
            <h2 className="break-words text-xl font-bold">{thread.conversation.peer.name}</h2>
            {thread.conversation.ad.status === 'active' ? (
              <Link className="text-link break-words text-sm" to={`/ads/${thread.conversation.ad.id}`}>{thread.conversation.ad.title}</Link>
            ) : <p className="break-words text-sm text-slate-600">{thread.conversation.ad.title}</p>}
          </>
        )}
        {status && <p role="status" className="text-sm text-slate-600">{status}</p>}
      </div>

      {error && <p className="p-4 text-slate-700 sm:p-5">{error}</p>}
      {!thread && !error && <p role="status" className="p-4 text-slate-600 sm:p-5">Loading messages…</p>}
      {thread && (
        <>
          <div ref={log} className="h-[min(55vh,32rem)] overflow-y-auto bg-slate-50 p-4 sm:p-5">
            {thread.before && (
              <button className="button-secondary mx-auto mb-4 flex" type="button" disabled={loadingEarlier} onClick={loadEarlier}>
                {loadingEarlier ? 'Loading earlier messages…' : 'Load earlier messages'}
              </button>
            )}
            {thread.messages.length ? (
              <ol role="log" aria-label="Messages" className="flex flex-col gap-3">
                {thread.messages.map((message) => {
                  const own = message.senderId === userId;
                  return (
                    <li key={message.id} className={`max-w-[90%] rounded-xl border px-3 py-2 sm:max-w-[75%] ${own ? 'self-end border-emerald-100 bg-emerald-100' : 'self-start border-slate-200 bg-white'}`}>
                      <p className="whitespace-pre-wrap break-words text-sm sm:text-base">{message.body}</p>
                      <p className="mt-1 flex flex-wrap gap-x-2 text-xs text-slate-600">
                        <span>{own ? 'You' : thread.conversation.peer.name}</span>
                        <time dateTime={message.createdAt}>{messageTime.format(new Date(message.createdAt))}</time>
                      </p>
                    </li>
                  );
                })}
              </ol>
            ) : <p className="text-sm text-slate-600">No messages yet.</p>}
          </div>
          <form className="space-y-2 border-t border-slate-200 p-4 sm:p-5" onSubmit={handleSubmit(send)} noValidate>
            <label className="block text-sm font-semibold" htmlFor="chat-message">Message</label>
            <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-start">
              <textarea
                id="chat-message" rows={2} maxLength={2000} className="field min-w-0 resize-y"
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
