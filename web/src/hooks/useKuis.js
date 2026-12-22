import { useCallback, useEffect, useState } from 'react';
import { ambilDaftarKuis, buatKuis, hapusKuis, ubahKuis } from '../services/api.js';

export default function useKuis({ otomatis = true } = {}) {
  const [kuis, setKuis] = useState([]);
  const [memuat, setMemuat] = useState(otomatis);
  const [error, setError] = useState('');
  const muat = useCallback(async () => {
    setMemuat(true); setError('');
    try { const data = await ambilDaftarKuis(); setKuis(data); return data; }
    catch (e) { setError(e.message); throw e; }
    finally { setMemuat(false); }
  }, []);
  useEffect(() => {
    if (!otomatis) return undefined;
    const timer = window.setTimeout(() => { muat().catch(() => {}); }, 0);
    return () => window.clearTimeout(timer);
  }, [otomatis, muat]);
  const buat = useCallback(async (data) => { const saved = await buatKuis(data); await muat(); return saved; }, [muat]);
  const ubah = useCallback(async (id, data) => { const saved = await ubahKuis(id, data); await muat(); return saved; }, [muat]);
  const hapus = useCallback(async (id) => { await hapusKuis(id); await muat(); }, [muat]);
  return { kuis, setKuis, memuat, error, muat, buat, ubah, hapus };
}
