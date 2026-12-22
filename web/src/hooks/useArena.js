import { useEffect, useState } from 'react';
import { connectSocket } from '../services/socket';
export default function useArena() {
  const [connected, setConnected] = useState(false);
  useEffect(() => {
    const socket = connectSocket();
    if (!socket) return undefined;
    const onConnect = () => setConnected(true);
    const onDisconnect = () => setConnected(false);
    socket.on?.('connect', onConnect);
    socket.on?.('disconnect', onDisconnect);
    setConnected(Boolean(socket.connected));
    return () => { socket.off?.('connect', onConnect); socket.off?.('disconnect', onDisconnect); };
  }, []);
  return { connected };
}
