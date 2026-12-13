import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { chatApi } from '../api/chat.js';
import { apiErrorMessage } from '../api/http.js';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useToast } from '../hooks/useToast.js';

export default function StartChat({ adId, user }) {
  const { t } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();
  const showToast = useToast();
  const [opening, setOpening] = useState(false);

  async function start() {
    setOpening(true);
    try {
      const conversation = await chatApi.start(adId);
      navigate(`/chat/${conversation.id}`);
    } catch (error) {
      showToast({ kind: 'error', message: apiErrorMessage(error) });
    } finally {
      setOpening(false);
    }
  }

  const icon = <span className="stitch-icon" aria-hidden="true">chat_bubble</span>;
  if (!user) return <Link className="button-primary stitch-chat-seller" to="/login" state={{ from: location }}>{icon}{t('Chat with seller')}</Link>;
  return <button className="button-primary stitch-chat-seller" type="button" onClick={start} disabled={opening}>{icon}{t(opening ? 'Opening chat…' : 'Chat with seller')}</button>;
}
