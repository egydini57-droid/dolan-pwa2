import StatusBadge from './StatusBadge.jsx';

export default function SesiTable({ sessions, onToast }) {
  return <div className="table-scroll"><table className="data-table"><thead><tr><th>Sesi</th><th>Kelas</th><th>Mode game</th><th>Peserta</th><th>Rata-rata</th><th>Status</th><th>Aksi</th></tr></thead><tbody>{sessions.map((session) => <tr key={session.code}><td><b>{session.bab}</b><small>{session.waktu} · {session.code}</small></td><td>{session.kelas}</td><td>{session.template}</td><td>{session.peserta} siswa</td><td>{session.rata}%</td><td><StatusBadge status={session.status}>{session.status}</StatusBadge></td><td><button className="link" type="button" onClick={() => session.status === 'Selesai' ? onToast(`${session.code} · ${session.kelas} · ${session.rata}% rata-rata`) : window.open(`/arena?kodeRoom=${session.code}`, '_blank', 'noopener,noreferrer')}>{session.status === 'Selesai' ? 'Lihat hasil' : 'Buka smartboard'}</button></td></tr>)}</tbody></table></div>;
}
