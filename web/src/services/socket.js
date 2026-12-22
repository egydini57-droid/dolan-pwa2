import { io } from 'socket.io-client';
import { SOCKET_URL } from './api.js';

export const SOCKET_EVENTS = Object.freeze({
  ROOM_JOIN: 'room:join',
  ROOM_JOINED: 'room:joined',
  ROOM_PLAYER_JOINED: 'room:player-joined',
  GAME_START: 'game:start',
  QUESTION_SHOW: 'question:show',
  ANSWER_SUBMIT: 'answer:submit',
  ANSWER_COUNT: 'answer:count',
  ANSWER_REVEAL: 'answer:reveal',
  ANSWER_RESULT: 'answer:result',
  ANSWER_REVEALED: 'answer:revealed',
  LEADERBOARD_UPDATE: 'leaderboard:update',
  QUESTION_NEXT: 'question:next',
  GAME_END: 'game:end',
  SAWAH_PICK: 'sawah:pick',
  SAWAH_STATE: 'sawah:state',
  SAWAH_UPDATE: 'sawah:update',
  SERVER_ERROR: 'server:error',
});

export function buatKoneksiSocket(token) {
  return io(SOCKET_URL, {
    auth: { token },
    autoConnect: false,
    reconnection: true,
    reconnectionAttempts: 5,
    timeout: 10000,
  });
}

export function gabungRoom(socket, kodeRoom, token) {
  socket?.emit(SOCKET_EVENTS.ROOM_JOIN, { kodeRoom, ...(token ? { token } : {}) });
}

export function kirimEvent(socket, event, payload = {}) {
  socket?.emit(event, payload);
}

export function putusSocket(socket) {
  socket?.disconnect();
}
