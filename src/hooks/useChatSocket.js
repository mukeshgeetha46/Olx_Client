import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { mediaUrl } from '../api/http.js';
import { useToast } from './useToast.js';

export function useChatSocket() {
  const [socket] = useState(() => io(mediaUrl('/'), {
    autoConnect: false,
    withCredentials: true,
    forceNew: true,
    transports: ['websocket', 'polling'],
    tryAllTransports: true,
  }));
  const [status, setStatus] = useState('Connecting…');
  const [connected, setConnected] = useState(false);
  const showToast = useToast();

  useEffect(() => {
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
      showToast({ kind: 'error', message: error.message });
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
  }, [socket, showToast]);

  return { socket, connected, status };
}
