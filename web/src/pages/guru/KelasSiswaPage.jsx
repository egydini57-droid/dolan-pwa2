import { useRef, useState } from 'react';
import { TIM } from '../../theme/tokens';

const INITIAL_CLASSES = [
  { id: 1, nama: 'XII IPA 2', kode: 'KLS-7Q2', deskripsi: 'Rekomendasi: 32 siswa · tim default dipakai otomatis di Rebut Sawah.' },
  { id: 2, nama: 'X IPA 1', kode: 'KLS-4M8', deskripsi: 'Kelas X · tahun ajaran 2026/2027.' },
  { id: 3, nama: 'XI IPA 1', kode: 'KLS-0F5', deskripsi: 'Kelas XI · tahun ajaran 2026/2027.' },
];

const INITIAL_STUDENTS = {
  1: [
    ['Rara Anggraini', '20261040', 'A', true], ['Dimas Saputra', '20261041', 'B', true],
    ['Salabila Putri', '20261042', 'C', true], ['Fajar Ramadhan', '20261043', 'D', false],
    ['Nadia Kusuma', '20261044', 'A', true], ['Bagas Pratama', '20261045', 'B', true],
    ['Intan Permata', '20261046', 'C', true], ['Rizky Maulana', '20261047', 'D', true],
  ].map(([nama, nis, tim, aktif], index) => ({ id: index + 1, nama, nis, tim, aktif })),
  2: [
    { id: 21, nama: 'Alya Putri', nis: '20262001', tim: 'A', aktif: true },
    { id: 22, nama: 'Bima Pratama', nis: '20262002', tim: 'B', aktif: true },
    { id: 23, nama: 'Citra Lestari', nis: '20262003', tim: 'C', aktif: true },
  ],
  3: [
    { id: 31, nama: 'Kirana Dewi', nis: '20263001', tim: 'A', aktif: true },
    { id: 32, nama: 'Lukman Hakim', nis: '20263002', tim: 'D', aktif: true },
  ],
};

const makeCode = () => `KLS-${Math.random().toString(36).slice(2, 5).toUpperCase()}`;

function TeamTag({ team }) {
  const color = TIM[team];
  return <span className="class-team" style={{ background: color?.bg, color: color?.fg }}>{color?.nama ?? team}</span>;
}

export default function KelasSiswaPage() {
  const [classes, setClasses] = useState(INITIAL_CLASSES);
  const [students, setStudents] = useState(INITIAL_STUDENTS);
  const [selectedId, setSelectedId] = useState(INITIAL_CLASSES[0].id);
  const [classFormOpen, setClassFormOpen] = useState(false);
  const [studentFormOpen, setStudentFormOpen] = useState(false);
  const [className, setClassName] = useState('');
  const [academicYear, setAcademicYear] = useState('2026/2027 · Ganjil');
  const [studentDraft, setStudentDraft] = useState({ nama: '', nis: '', tim: 'A' });
  const [notice, setNotice] = useState('');
  const fileInput = useRef(null);

  const selectedClass = classes.find((item) => item.id === selectedId) ?? classes[0];
  const selectedStudents = students[selectedClass?.id] ?? [];
  const studentCount = (id) => (students[id] ?? []).length;

  const addClass = (event) => {
    event.preventDefault();
    const nama = className.trim();
    if (!nama) return;
    const newClass = { id: Date.now(), nama, kode: makeCode(), deskripsi: `Tahun ajaran ${academicYear}.` };
    setClasses((current) => [...current, newClass]);
    setStudents((current) => ({ ...current, [newClass.id]: [] }));
    setSelectedId(newClass.id);
    setClassName('');
    setClassFormOpen(false);
    setNotice(`Kelas ${nama} berhasil ditambahkan.`);
  };

  const addStudent = (event) => {
    event.preventDefault();
    const nama = studentDraft.nama.trim();
    const nis = studentDraft.nis.trim();
    if (!nama || !nis) return;
    if (selectedStudents.some((item) => item.nis === nis)) {
      setNotice(`NIS ${nis} sudah terdaftar di kelas ini.`);
      return;
    }
    const newStudent = { id: Date.now(), nama, nis, tim: studentDraft.tim, aktif: true };
    setStudents((current) => ({ ...current, [selectedClass.id]: [...(current[selectedClass.id] ?? []), newStudent] }));
    setStudentDraft({ nama: '', nis: '', tim: 'A' });
    setStudentFormOpen(false);
    setNotice(`${nama} berhasil ditambahkan ke kelas ${selectedClass.nama}.`);
  };

  const editClass = () => {
    const nama = window.prompt('Nama kelas', selectedClass.nama)?.trim();
    if (!nama) return;
    setClasses((current) => current.map((item) => item.id === selectedClass.id ? { ...item, nama } : item));
  };

  const deleteStudent = (student) => {
    if (!window.confirm(`Hapus ${student.nama} dari kelas ${selectedClass.nama}?`)) return;
    setStudents((current) => ({ ...current, [selectedClass.id]: current[selectedClass.id].filter((item) => item.id !== student.id) }));
  };

  const editStudent = (student) => {
    const nama = window.prompt('Nama siswa', student.nama)?.trim();
    if (!nama) return;
    setStudents((current) => ({
      ...current,
      [selectedClass.id]: current[selectedClass.id].map((item) => item.id === student.id ? { ...item, nama } : item),
    }));
  };

  const randomizeTeams = () => {
    const teams = Object.keys(TIM);
    setStudents((current) => ({
      ...current,
      [selectedClass.id]: (current[selectedClass.id] ?? []).map((student) => ({
        ...student,
        tim: teams[Math.floor(Math.random() * teams.length)],
      })),
    }));
    setNotice(`Tim untuk siswa kelas ${selectedClass.nama} sudah diacak.`);
  };

  const downloadTemplate = () => {
    const csv = 'nama,nis,tim\nContoh Siswa,20269999,A\n';
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'template-siswa-dolan.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const importCsv = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const lines = (await file.text()).split(/\r?\n/).filter(Boolean);
    const rows = lines.slice(1).map((line, index) => {
      const [nama, nis, rawTeam] = line.split(',').map((value) => value.trim());
      const tim = rawTeam?.toUpperCase();
      if (!nama || !nis || !TIM[tim]) return null;
      return { id: Date.now() + index, nama, nis, tim, aktif: true };
    }).filter(Boolean);
    const knownNis = new Set(selectedStudents.map((student) => student.nis));
    const additions = rows.filter((student) => {
      if (knownNis.has(student.nis)) return false;
      knownNis.add(student.nis);
      return true;
    });
    setStudents((current) => {
      const existing = current[selectedClass.id] ?? [];
      return { ...current, [selectedClass.id]: [...existing, ...additions] };
    });
    setNotice(`${additions.length} siswa ditambahkan dari ${file.name}.`);
    event.target.value = '';
  };

  return (
    <section className="class-page">
      <header className="class-page__heading">
        <div><h1>Kelas &amp; siswa</h1><p>Siswa bergabung ke kelas dengan kode kelas. Tim default dipakai otomatis di Rebut Sawah.</p></div>
      </header>

      <div className="class-workspace">
        <aside className="class-list-panel">
          <div className="class-list-panel__heading"><h2>Kelas saya</h2><button className="class-primary-button" type="button" onClick={() => setClassFormOpen((open) => !open)}>＋ Kelas</button></div>
          {classFormOpen && (
            <form className="class-create-card" onSubmit={addClass}>
              <label>Nama kelas
                <input autoFocus value={className} onChange={(event) => setClassName(event.target.value)} placeholder="Contoh: XII IPS 1" aria-label="Nama kelas baru" required />
              </label>
              <label>Tahun ajaran
                <select value={academicYear} onChange={(event) => setAcademicYear(event.target.value)} aria-label="Tahun ajaran">
                  <option>2026/2027 · Ganjil</option>
                  <option>2026/2027 · Genap</option>
                  <option>2027/2028 · Ganjil</option>
                  <option>2027/2028 · Genap</option>
                </select>
              </label>
              <div className="class-create-actions">
                <button className="class-create-cancel" type="button" onClick={() => { setClassFormOpen(false); setClassName(''); }}>Batal</button>
                <button className="class-primary-button" type="submit">Simpan</button>
              </div>
            </form>
          )}
          <div className="class-list">
            {classes.map((item) => (
              <button key={item.id} type="button" className={`class-select${selectedId === item.id ? ' is-selected' : ''}`} onClick={() => setSelectedId(item.id)}>
                <span><b>{item.nama}</b><small>Kode bergabung: {item.kode}</small></span><small>{studentCount(item.id)} siswa</small>
              </button>
            ))}
            {classes.length === 0 && <p className="class-empty">Belum ada kelas. Tambahkan kelas untuk mulai.</p>}
          </div>
        </aside>

        {selectedClass ? (
          <section className="student-panel">
            <header className="student-panel__heading">
              <div><h2>{selectedClass.nama}</h2><p>{selectedClass.deskripsi} · Kode bergabung: <b>{selectedClass.kode}</b></p></div>
              <div className="student-toolbar">
                <button type="button" onClick={editClass}>Edit kelas</button>
                <label className="student-toolbar__upload">Impor CSV<input ref={fileInput} type="file" accept=".csv,text/csv" onChange={importCsv} /></label>
                <button type="button" onClick={downloadTemplate}>↓ Download contoh</button>
                <button type="button" onClick={randomizeTeams}>Bagi tim acak</button>
                <button className="class-primary-button" type="button" onClick={() => setStudentFormOpen((open) => !open)}>＋ Tambah siswa</button>
              </div>
            </header>

            {studentFormOpen && (
              <form className="student-add-form" onSubmit={addStudent}>
                <label>Nama siswa
                  <input value={studentDraft.nama} onChange={(event) => setStudentDraft((draft) => ({ ...draft, nama: event.target.value }))} placeholder="Nama lengkap" aria-label="Nama siswa" required />
                </label>
                <label>NIS
                  <input value={studentDraft.nis} onChange={(event) => setStudentDraft((draft) => ({ ...draft, nis: event.target.value }))} placeholder="Nomor induk" aria-label="NIS siswa" required />
                </label>
                <label>Tim default
                  <select value={studentDraft.tim} onChange={(event) => setStudentDraft((draft) => ({ ...draft, tim: event.target.value }))} aria-label="Tim siswa">{Object.keys(TIM).map((team) => <option key={team} value={team}>{TIM[team].nama}</option>)}</select>
                </label>
                <div className="student-add-form__actions">
                  <button type="button" onClick={() => { setStudentFormOpen(false); setStudentDraft({ nama: '', nis: '', tim: 'A' }); }}>Batal</button>
                  <button className="class-primary-button" type="submit">Simpan siswa</button>
                </div>
              </form>
            )}

            {notice && <p className="class-notice" role="status">{notice}<button type="button" onClick={() => setNotice('')} aria-label="Tutup pesan">×</button></p>}

            <div className="student-table-wrap">
              <table className="student-table">
                <thead><tr><th>No</th><th>Nama</th><th>NIS</th><th>Tim default</th><th>Akun</th><th>Aksi</th></tr></thead>
                <tbody>
                  {selectedStudents.map((student, index) => (
                    <tr key={student.id}>
                      <td>{index + 1}</td><td className="student-name">{student.nama}</td><td>{student.nis}</td><td><TeamTag team={student.tim} /></td>
                      <td><span className={`student-account${student.aktif ? ' is-active' : ''}`}>{student.aktif ? 'Aktif' : 'Belum login'}</span></td>
                      <td><div className="student-actions"><button type="button" onClick={() => editStudent(student)}>Edit</button><button type="button" className="is-delete" onClick={() => deleteStudent(student)}>Hapus</button></div></td>
                    </tr>
                  ))}
                  {selectedStudents.length === 0 && <tr><td className="student-empty" colSpan="6">Belum ada siswa di kelas ini.</td></tr>}
                </tbody>
              </table>
            </div>
          </section>
        ) : <p className="class-empty">Pilih atau tambahkan kelas.</p>}
      </div>
    </section>
  );
}
