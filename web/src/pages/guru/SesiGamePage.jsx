import { useMemo, useState } from 'react';

const INITIAL_SESSIONS = [
  { id: 1, name: 'Pemanasan Bab 3', detail: 'Bab 3 · Barisan dan deret · mode Latihan', template: 'Speed Clash', className: 'XI IPA 2', schedule: 'Hari ini, 07.30', status: 'Berlangsung', room: 'DLN-4821' },
  { id: 2, name: 'Turnamen fungsi', detail: 'Bab 2 · Fungsi · mode Arena', template: 'Rebut Sawah', className: 'X IPA 1', schedule: 'Kamis 3 Des, 09.00', status: 'Terjadwal', room: 'DLN-1936' },
  { id: 3, name: 'Remedial Bab 3', detail: 'Bab 3 · Barisan dan deret · mode Latihan', template: 'Speed Clash', className: 'XI IPA 2', schedule: 'Jumat 4 Des, 10.15', status: 'Terjadwal', room: 'DLN-7290' },
  { id: 4, name: 'Kuis gerak manusia', detail: 'Sistem gerak manusia · mode Latihan', template: 'Speed Clash', className: 'XI IPA 1', schedule: 'Senin 30 Nov, 08.00', status: 'Selesai', room: 'DLN-3618' },
  { id: 5, name: 'Rebut Sawah eksponen', detail: 'Bab 1 · Eksponen dan logaritma · mode Arena', template: 'Rebut Sawah', className: 'X IPA 1', schedule: 'Belum dijadwalkan', status: 'Draf', room: 'DLN-8462' },
];

const FILTERS = ['Semua', 'Berlangsung', 'Terjadwal', 'Selesai', 'Draf'];

function StatusBadge({ status }) {
  return <span className={`session-status session-status--${status.toLowerCase()}`}>{status}</span>;
}

export default function SesiGamePage({ navigate = () => {} }) {
  const [sessions, setSessions] = useState(INITIAL_SESSIONS);
  const [filter, setFilter] = useState('Semua');
  const [notice, setNotice] = useState('');

  const counts = useMemo(() => Object.fromEntries(
    ['Berlangsung', 'Terjadwal', 'Selesai', 'Draf'].map((status) => [status, sessions.filter((session) => session.status === status).length]),
  ), [sessions]);

  const visibleSessions = filter === 'Semua' ? sessions : sessions.filter((session) => session.status === filter);

  const openArena = (session) => {
    const gamePath = session.template === 'Rebut Sawah' ? 'sawah' : 'speed';
    navigate(`/arena/${gamePath}/${session.room}`);
  };

  const duplicate = (session) => {
    const copy = { ...session, id: Date.now(), name: `${session.name} (Salinan)`, status: 'Draf', schedule: 'Belum dijadwalkan', room: `DLN-${Math.floor(1000 + Math.random() * 9000)}` };
    setSessions((current) => [...current, copy]);
    setNotice(`Sesi “${session.name}” berhasil diduplikasi.`);
  };

  const remove = (session) => {
    setSessions((current) => current.filter((item) => item.id !== session.id));
    setNotice(`Sesi “${session.name}” dihapus.`);
  };

  const changeStatus = (session) => {
    setSessions((current) => current.map((item) => item.id === session.id ? { ...item, status: 'Berlangsung' } : item));
    openArena(session);
  };

  const actionFor = (session) => {
    if (session.status === 'Berlangsung') return { label: 'Buka di smartboard', kind: 'primary', onClick: () => openArena(session) };
    if (session.status === 'Terjadwal') return { label: 'Mulai sekarang', kind: 'soft', onClick: () => changeStatus(session) };
    if (session.status === 'Selesai') return { label: 'Lihat laporan', kind: 'soft', onClick: () => navigate('/guru/laporan') };
    return { label: 'Lanjutkan', kind: 'soft', onClick: () => navigate('/guru/sesi/baru') };
  };

  return (
    <section className="sessions-page">
      <header className="sessions-heading">
        <div>
          <h1>Sesi game</h1>
          <p>Sesi = kuis + template game + kelas + jadwal. Buka sesi di smartboard saat pelajaran dimulai.</p>
        </div>
        <button className="sessions-create" type="button" onClick={() => navigate('/guru/sesi/baru')}>+ Buat sesi</button>
      </header>

      <div className="sessions-summary" aria-label="Ringkasan sesi">
        <article className="sessions-summary-card">
          <span className="summary-icon summary-icon--live">{counts.Berlangsung}</span>
          <span><b>Berlangsung</b><small>Sedang dimainkan</small></span>
        </article>
        <article className="sessions-summary-card">
          <span className="summary-icon summary-icon--scheduled">{counts.Terjadwal}</span>
          <span><b>Terjadwal</b><small>Minggu ini</small></span>
        </article>
        <article className="sessions-summary-card">
          <span className="summary-icon summary-icon--draft">{counts.Draf}</span>
          <span><b>Draf</b><small>Belum lengkap</small></span>
        </article>
      </div>

      <div className="sessions-filters" role="tablist" aria-label="Filter status sesi">
        {FILTERS.map((item) => {
          const count = item === 'Semua' ? sessions.length : counts[item];
          return (
            <button key={item} type="button" role="tab" aria-selected={filter === item} className={filter === item ? 'is-active' : ''} onClick={() => setFilter(item)}>
              {item} ({count})
            </button>
          );
        })}
      </div>

      {notice && <p className="sessions-notice" role="status">{notice}<button type="button" aria-label="Tutup notifikasi" onClick={() => setNotice('')}>×</button></p>}

      <div className="sessions-table-wrap">
        <table className="sessions-table">
          <thead><tr><th>Sesi</th><th>Template</th><th>Kelas</th><th>Jadwal</th><th>Status</th><th>Aksi</th></tr></thead>
          <tbody>
            {visibleSessions.map((session) => {
              const action = actionFor(session);
              return (
                <tr key={session.id}>
                  <td className="session-name"><b>{session.name}</b><small>{session.detail}</small></td>
                  <td><span className={`session-template ${session.template === 'Speed Clash' ? 'session-template--speed' : 'session-template--sawah'}`}>{session.template}</span></td>
                  <td>{session.className}</td>
                  <td>{session.schedule}</td>
                  <td><StatusBadge status={session.status} /></td>
                  <td>
                    <div className="session-actions">
                      <button type="button" className={`session-action session-action--${action.kind}`} onClick={action.onClick}>{action.label}</button>
                      <button type="button" className="session-action" onClick={() => navigate('/guru/sesi/baru')}>Edit</button>
                      <button type="button" className="session-action" onClick={() => duplicate(session)}>Duplikat</button>
                      <button type="button" className="session-action session-action--delete" onClick={() => remove(session)}>Hapus</button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {visibleSessions.length === 0 && <tr><td className="sessions-empty" colSpan="6">Belum ada sesi dengan status ini.</td></tr>}
          </tbody>
        </table>
      </div>
    </section>
  );
}
