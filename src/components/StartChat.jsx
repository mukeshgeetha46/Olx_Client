import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { chatApi } from '../api/chat.js';
import { apiErrorMessage } from '../api/http.js';
import { useToast } from '../hooks/useToast.js';

export default function StartChat({ adId, user }) {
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

  if (!user) return <Link className="button-primary mt-4" to="/login" state={{ from: location }}>Chat with seller</Link>;
  return <button className="button-primary mt-4" type="button" onClick={start} disabled={opening}>{opening ? 'Opening chat…' : 'Chat with seller'}</button>;
}
