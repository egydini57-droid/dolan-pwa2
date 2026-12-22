import { useEffect, useState } from 'react';
import { api } from '../services/api';
export default function useSesi() {
  const [sesi, setSesi] = useState([]);
  const [error, setError] = useState('');
  useEffect(() => { let active = true; api('/sesi').then((data) => { if (active) setSesi(data); }).catch((err) => { if (active) setError(err.message); }); return () => { active = false; }; }, []);
  return { sesi, error, setSesi };
}
