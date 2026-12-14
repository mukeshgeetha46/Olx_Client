import { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { mediaUrl } from '../api/http.js';

export const ChatSocketContext = createContext(null);
export const useChatConnection = () => useContext(ChatSocketContext);

export function useChatSocket(userId) {
  const [socket] = useState(() => io(mediaUrl('/'), {
    autoConnect: false,
    withCredentials: true,
    forceNew: true,
    transports: ['websocket', 'polling'],
    tryAllTransports: true,
  }));
  const [status, setStatus] = useState('Connecting…');
  const [connected, setConnected] = useState(false);
  useEffect(() => {
    setConnected(false);
    setStatus('Connecting…');
    if (!userId) return;

    function connect() {
      setConnected(true);
      setStatus('');
    }

    function disconnect() {
      setConnected(false);
      setStatus(socket.active ? 'Reconnecting…' : 'Chat disconnected.');
    }

    function failed(error) {
      setConnected(false);
      if (socket.active) {
        setStatus('Reconnecting…');
        return;
      }
      setStatus(error.message);
    }

    socket.on('connect', connect);
    socket.on('disconnect', disconnect);
    socket.on('connect_error', failed);
    socket.connect();
    return () => {
      socket.off('connect', connect);
      socket.off('disconnect', disconnect);
      socket.off('connect_error', failed);
      socket.disconnect();
    };
  }, [socket, userId]);

  return { socket, connected, status };
}
