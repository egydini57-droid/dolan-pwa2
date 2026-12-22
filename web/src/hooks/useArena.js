import { useCallback, useEffect, useRef, useState } from 'react';
import { buatKoneksiSocket, gabungRoom, kirimEvent, putusSocket, SOCKET_EVENTS as E } from '../services/socket.js';

export default function useArena() {
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState('');
  const [session, setSession] = useState(null);
  const [question, setQuestion] = useState(null);
  const [count, setCount] = useState({ sudah: 0, total: 0 });
  const [leaderboard, setLeaderboard] = useState([]);
  const [plots, setPlots] = useState(() => Array.from({ length: 25 }, (_, index) => ({ baris: Math.floor(index / 5), kolom: index % 5, nilai: 1, timPemilik: null })));
  const [turn, setTurn] = useState('A');
  const socketRef = useRef(null);

  useEffect(() => () => putusSocket(socketRef.current), []);

  const connect = useCallback((kodeRoom) => {
    const token = localStorage.getItem('dolan-token');
    if (!token) {
      window.location.href = `/login?next=${encodeURIComponent(`/arena?kodeRoom=${kodeRoom}`)}`;
      return false;
    }
    if (!/^\d{6}$/.test(kodeRoom)) {
      setError('Masukkan kode room 6 angka.');
      return false;
    }

    putusSocket(socketRef.current);
    setError('');
    const socket = buatKoneksiSocket(token);
    socketRef.current = socket;
    socket.on('connect', () => {
      setConnected(true);
      gabungRoom(socket, kodeRoom, token);
    });
    socket.on('disconnect', () => setConnected(false));
    socket.on('connect_error', (event) => setError(event.message || 'Tidak dapat terhubung ke API.'));
    socket.on(E.SERVER_ERROR, (event) => setError(event.pesan || 'Terjadi kesalahan realtime.'));
    socket.on(E.ROOM_JOINED, (joined) => setSession(joined));
    socket.on(E.ROOM_PLAYER_JOINED, (player) => setCount((value) => ({ ...value, total: Number(player.total) || value.total + 1 })));
    socket.on(E.QUESTION_SHOW, setQuestion);
    socket.on(E.ANSWER_COUNT, setCount);
    socket.on(E.LEADERBOARD_UPDATE, setLeaderboard);
    socket.on(E.SAWAH_STATE, (state) => {
      setPlots(state.petak || []);
      setTurn(state.timGiliran || 'A');
    });
    socket.on(E.SAWAH_UPDATE, (state) => {
      if (state.petak) setPlots((current) => current.map((plot) => plot.baris === state.petak.baris && plot.kolom === state.petak.kolom ? { ...plot, ...state.petak } : plot));
      setTurn(state.timGiliran || 'A');
    });
    socket.on(E.GAME_END, () => setQuestion(null));
    socket.connect();
    return true;
  }, []);

  const emit = useCallback((event, payload = {}) => kirimEvent(socketRef.current, event, payload), []);
  return { connected, error, setError, session, question, count, leaderboard, plots, turn, connect, emit };
}
