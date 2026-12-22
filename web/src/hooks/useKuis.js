import { useEffect, useState } from 'react';
import { api } from '../services/api';
export default function useKuis() {
  const [kuis, setKuis] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    setLoading(true);
    api('/kuis').then((data) => { if (active) setKuis(data); }).catch((err) => { if (active) setError(err.message); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);
  return { kuis, loading, error, setKuis };
}
