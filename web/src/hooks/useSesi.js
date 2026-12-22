import { useCallback, useEffect, useState } from 'react';
import { ambilSesi, buatSesi } from '../services/api.js';

export default function useSesi({ status } = {}) {
  const [sesi, setSesi] = useState([]);
  const [memuat, setMemuat] = useState(true);
  const [error, setError] = useState('');
  const muat = useCallback(async () => {
    setMemuat(true); setError('');
    try { const data = await ambilSesi(status); setSesi(data); return data; }
    catch (e) { setError(e.message); throw e; }
    finally { setMemuat(false); }
  }, [status]);
  useEffect(() => {
    const timer = window.setTimeout(() => { muat().catch(() => {}); }, 0);
    return () => window.clearTimeout(timer);
  }, [muat]);
  const buat = useCallback(async (data) => { const created = await buatSesi(data); await muat(); return created; }, [muat]);
  return { sesi, setSesi, memuat, error, muat, buat };
}
