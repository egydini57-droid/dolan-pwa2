import { EVENTS } from './events.js';
import jwt from 'jsonwebtoken';

export function registerRealtime(io) {
  io.on('connection', (socket) => {
    socket.emit('server:ready', { socketId: socket.id });

    socket.on(EVENTS.ROOM_JOIN, async ({ kodeRoom, token } = {}, acknowledge = () => {}) => {
      if (!kodeRoom || !token) {
        acknowledge({ data: null, pesan: 'kodeRoom dan token wajib diisi' });
        return;
      }
      try {
        const siswa = jwt.verify(token, process.env.JWT_SECRET);
        if (siswa.role !== 'siswa') throw new Error('Role token tidak sesuai');
      } catch {
        acknowledge({ data: null, pesan: 'Token siswa tidak valid atau kedaluwarsa' });
        return;
      }
      await socket.join(String(kodeRoom));
      acknowledge({ data: { kodeRoom: String(kodeRoom) }, pesan: 'Bergabung ke room' });
    });
  });
}
