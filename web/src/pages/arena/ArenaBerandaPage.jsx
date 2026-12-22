import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ambilSesi } from '../../services/api.js';

export default function ArenaBerandaPage() {
  const navigate = useNavigate();
  const [sessions, setSessions] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([ambilSesi('terjadwal'), ambilSesi('berlangsung')])
      .then(([scheduled, running]) => { if (active) setSessions([...running, ...scheduled]); })
      .catch((reason) => { if (active) setError(reason.message || 'Gagal memuat daftar sesi.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  return (
    <main className="arena-page">
      <header className="arena-brand"><span className="brand__mark">D</span><span>DOLAN PWA <small>SMARTBOARD</small></span></header>
      <section className="arena-join arena-session-list">
        <span className="arena-eyebrow">SMARTBOARD</span>
        <h1>Sesi siap dimainkan</h1>
        <p>Pilih sesi guru untuk membuka smartboard.</p>
        {loading && <p>Memuat sesi…</p>}
        {error && <p className="arena-error" role="alert">{error}</p>}
        {!loading && !error && sessions.length === 0 && <p>Belum ada sesi terjadwal atau berlangsung.</p>}
        <div className="arena-roster-list">
          {sessions.map((session) => <button className="arena-session-card" key={session.id} type="button" onClick={() => navigate(`/arena/${session.template === 'rebut_sawah' ? 'sawah' : 'speed'}/${session.kodeRoom}`)}>
            <span><b>{session.nama}</b><small>{session.kelas} · {session.template === 'rebut_sawah' ? 'Rebut Sawah' : 'Speed Clash'}</small></span>
            <strong>{session.kodeRoom}</strong>
          </button>)}
        </div>
      </section>
      <footer>TERHUBUNG KE DOLAN PWA API</footer>
    </main>
  );
}
