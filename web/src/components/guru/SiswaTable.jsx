import StatusBadge from './StatusBadge.jsx';

export default function SiswaTable({ students }) {
  return <div className="table-scroll"><table className="data-table"><thead><tr><th>Nama siswa</th><th>Nomor induk</th><th>Rerata nilai</th><th>Kehadiran game</th></tr></thead><tbody>{students.map((student) => <tr key={student.id}><td><b>{student.name}</b></td><td>{student.id}</td><td><span className="grade-pill">{student.score}%</span></td><td><StatusBadge status={student.attendance}>{student.attendance}</StatusBadge></td></tr>)}</tbody></table>{!students.length && <p className="muted">Tidak ada siswa yang cocok.</p>}</div>;
}
