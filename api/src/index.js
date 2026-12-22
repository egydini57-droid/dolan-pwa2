import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import { createServer } from 'node:http';
import { Server } from 'socket.io';
import { pool } from './config/db.js';
import { optionalAuth } from './middleware/auth.js';
import { authGuru } from './middleware/authGuru.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import authRoutes from './routes/auth.routes.js';
import kelasRoutes from './routes/kelas.routes.js';
import kuisRoutes from './routes/kuis.routes.js';
import laporanRoutes from './routes/laporan.routes.js';
import mobileRoutes from './routes/mobile.routes.js';
import sesiRoutes from './routes/sesi.routes.js';
import soalRoutes from './routes/soal.routes.js';
import siswaRoutes from './routes/siswa.routes.js';
import { registerRealtime } from './realtime/index.js';

const app=express();
const server=createServer(app);
const allowed=(process.env.CORS_ORIGIN||'http://localhost:5173').split(',').map((origin)=>origin.trim());
const io=new Server(server,{cors:{origin:allowed,methods:['GET','POST','PUT','DELETE']}});
app.use(cors({origin:allowed,credentials:true}));
app.use(express.json({limit:'1mb'}));
app.use(optionalAuth);

app.get('/api/health',async(_req,res)=>{
  try{await pool.query('SELECT 1');res.json({data:{status:'ok',database:'connected'},pesan:'API Dolan PWA aktif'});}
  catch{res.status(503).json({data:{status:'degraded',database:'disconnected'},pesan:'API aktif, koneksi database belum tersedia'});}
});
app.use('/api/auth',authRoutes);
app.use('/api/kelas',authGuru,kelasRoutes);
app.use('/api/siswa',authGuru,siswaRoutes);
app.use('/api/kuis',authGuru,kuisRoutes);
app.use('/api/soal',authGuru,soalRoutes);
app.use('/api/sesi',authGuru,sesiRoutes);
app.use('/api/laporan',authGuru,laporanRoutes);
app.use('/api/mobile',mobileRoutes);
app.use(notFound);
app.use(errorHandler);

registerRealtime(io);
const port=Number(process.env.PORT||3000);
const host=process.env.API_HOST||'127.0.0.1';
server.on('error',(error)=>{
  if(error.code==='EADDRINUSE'){
    console.error(`Port ${host}:${port} sudah dipakai. Jalankan npm run dev:api lagi setelah server lama berhenti.`);
    process.exit(1);
  }
  console.error('API Dolan PWA gagal dimulai:',error);
  process.exit(1);
});
server.listen(port,host,()=>console.log(`Dolan PWA API berjalan di http://${host}:${port}`));

for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>{server.close(()=>{pool.end().finally(()=>process.exit(0));});});
