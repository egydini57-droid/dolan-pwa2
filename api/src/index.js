import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import { createServer } from 'node:http';
import { Server } from 'socket.io';
import authRoutes from './routes/auth.routes.js';
import kuisRoutes from './routes/kuis.routes.js';
import soalRoutes from './routes/soal.routes.js';
import kelasRoutes from './routes/kelas.routes.js';
import siswaRoutes from './routes/siswa.routes.js';
import sesiRoutes from './routes/sesi.routes.js';
import laporanRoutes from './routes/laporan.routes.js';
import mobileRoutes from './routes/mobile.routes.js';
import { registerRealtime } from './realtime/index.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();
const httpServer = createServer(app);
const allowedOrigins = (process.env.CORS_ORIGIN ?? 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim());

app.use(cors({ origin: allowedOrigins }));
app.use(express.json());
app.get('/api/health', (_req, res) => {
  res.json({ data: { status: 'ok' }, pesan: 'API DOLAN aktif' });
});

app.use('/api/auth', authRoutes);
app.use('/api/kuis', kuisRoutes);
app.use('/api/soal', soalRoutes);
app.use('/api/kelas', kelasRoutes);
app.use('/api/siswa', siswaRoutes);
app.use('/api/sesi', sesiRoutes);
app.use('/api/laporan', laporanRoutes);
app.use('/api/mobile', mobileRoutes);
app.use((req, res) => {
  res.status(404).json({ data: null, pesan: `Endpoint ${req.method} ${req.path} tidak ditemukan` });
});
app.use(errorHandler);

const io = new Server(httpServer, { cors: { origin: allowedOrigins } });
registerRealtime(io);

const port = Number(process.env.PORT ?? 3000);
httpServer.listen(port, () => {
  console.log(`API DOLAN berjalan di http://localhost:${port}`);
});

export { app, httpServer, io };
