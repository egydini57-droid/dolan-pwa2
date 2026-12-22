import 'dotenv/config';
import { spawn } from 'node:child_process';

const host=process.env.API_HOST||'127.0.0.1';
const port=Number(process.env.PORT||3000);
const healthUrl=`http://${host}:${port}/api/health`;

try {
  const response=await fetch(healthUrl,{signal:AbortSignal.timeout(1200)});
  const body=await response.json().catch(()=>null);
  const isDolanApi=response.ok
    && body?.data?.status==='ok'
    && body?.pesan==='API Dolan PWA aktif';
  const isDolanApiWithoutDatabase=response.status===503
    && body?.data?.status==='degraded'
    && body?.pesan==='API aktif, koneksi database belum tersedia';
  if(isDolanApi||isDolanApiWithoutDatabase){
    console.log(`Dolan PWA API sudah berjalan di http://${host}:${port}; memakai server yang aktif.`);
    process.exit(0);
  }
  if(response.ok||response.status===503){
    console.error(`Port API ${port} merespons aplikasi lain atau versi API yang berbeda.`);
    console.error('Hentikan server lama pada port tersebut, lalu jalankan kembali npm run dev:api.');
    process.exit(1);
  }
} catch {
  // No Dolan PWA API is responding; start the development server below.
}

const child=spawn(process.execPath,['--watch','src/index.js'],{stdio:'inherit',env:process.env});
for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>child.kill(signal));
child.on('error',(error)=>{console.error('Tidak dapat menjalankan API Dolan PWA:',error.message);process.exitCode=1;});
child.on('exit',(code,signal)=>{
  if(signal)process.kill(process.pid,signal);
  else process.exitCode=code??1;
});
