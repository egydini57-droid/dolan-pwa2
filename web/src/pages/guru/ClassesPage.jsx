import { useEffect, useState } from 'react';
import { api, ambilKelas, ambilSiswa, PAKAI_DUMMY, tambahSiswa } from '../../services/api.js';
import SiswaTable from '../../components/guru/SiswaTable.jsx';

const INITIAL_CLASSES = ['X IPA 1', 'X IPA 2', 'XI IPA 1', 'XI IPA 2', 'XII IPA 1'].map((nama) => ({
  nama, tahunAjaran: '2026/2027', jumlahSiswa: 0,
}));
const INITIAL_STUDENTS = [
  { name: 'Alya Putri', id: '24001', score: 92, attendance: 'Aktif' },
  { name: 'Bima Pratama', id: '24002', score: 84, attendance: 'Aktif' },
  { name: 'Citra Maharani', id: '24003', score: 76, attendance: 'Aktif' },
  { name: 'Daffa Ramadhan', id: '24004', score: 68, attendance: 'Aktif' },
];
const hasConnectedData = () => PAKAI_DUMMY || Boolean(localStorage.getItem('dolan-token'));
const studentRow = (student) => ({
  name: student.nama, id: student.nis, score: 0, attendance: 'Aktif',
});

export default function ClassesPage({ onToast }) {
  const [classes, setClasses] = useState(INITIAL_CLASSES);
  const [selected, setSelected] = useState(INITIAL_CLASSES[3]);
  const [students, setStudents] = useState(INITIAL_STUDENTS);
  const [localStudents, setLocalStudents] = useState({ 'XI IPA 2': INITIAL_STUDENTS });
  const [query, setQuery] = useState('');
  const [form, setForm] = useState('');
  const [className, setClassName] = useState('');
  const [year, setYear] = useState('2026/2027');
  const [studentName, setStudentName] = useState('');
  const [nis, setNis] = useState('');
  const [team, setTeam] = useState('A');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!hasConnectedData()) return;
    let active = true;
    ambilKelas().then((rows) => {
      if (!active) return;
      setClasses(rows);
      setSelected(rows[0] || null);
      setStudents([]);
    }).catch((error) => { if (active) onToast(error.message); });
    return () => { active = false; };
  }, [onToast]);

  useEffect(() => {
    if (!selected?.id || !hasConnectedData()) return;
    let active = true;
    ambilSiswa(selected.id).then((rows) => {
      if (active) setStudents(rows.map(studentRow));
    }).catch((error) => { if (active) onToast(error.message); });
    return () => { active = false; };
  }, [selected?.id, onToast]);

  function selectClass(item) {
    setSelected(item);
    setStudents(item.id ? [] : localStudents[item.nama] || []);
    setQuery('');
    setForm('');
  }

  function toggleForm(next) {
    setForm((current) => current === next ? '' : next);
  }

  async function saveClass(event) {
    event.preventDefault();
    if (!className.trim() || !year.trim() || saving) return;
    if (classes.some((item) => item.nama.toLowerCase() === className.trim().toLowerCase() && item.tahunAjaran === year.trim())) {
      onToast('Kelas dengan nama dan tahun ajaran tersebut sudah ada');
      return;
    }
    setSaving(true);
    try {
      const data = { nama: className.trim(), tahunAjaran: year.trim() };
      const item = hasConnectedData()
        ? await api('/kelas', { method: 'POST', body: JSON.stringify(data) })
        : { ...data, jumlahSiswa: 0 };
      setClasses((current) => [...current, item]);
      selectClass(item);
      setClassName('');
      onToast('Kelas berhasil ditambahkan');
    } catch (error) {
      onToast(error.message);
    } finally {
      setSaving(false);
    }
  }

  async function saveStudent(event) {
    event.preventDefault();
    if (!selected || !studentName.trim() || !nis.trim() || saving) return;
    if (students.some((student) => String(student.id) === nis.trim())) {
      onToast('NIS sudah terdaftar di kelas ini');
      return;
    }
    setSaving(true);
    try {
      const data = { nama: studentName.trim(), nis: nis.trim(), tim: team };
      if (selected.id && hasConnectedData()) await tambahSiswa(selected.id, data);
      const next = [...students, { name: data.nama, id: data.nis, score: 0, attendance: 'Baru' }];
      setStudents(next);
      if (!selected.id) setLocalStudents((current) => ({ ...current, [selected.nama]: next }));
      setClasses((current) => current.map((item) => (selected.id ? item.id === selected.id : item.nama === selected.nama) ? { ...item, jumlahSiswa: Number(item.jumlahSiswa || 0) + 1 } : item));
      setStudentName('');
      setNis('');
      setTeam('A');
      setForm('');
      setQuery('');
      onToast('Siswa berhasil ditambahkan');
    } catch (error) {
      onToast(error.message);
    } finally {
      setSaving(false);
    }
  }

  const shown = students.filter((student) => student.name.toLowerCase().includes(query.toLowerCase()) || String(student.id).includes(query));
  return <div className="management-page">
    <div className="page-heading">
      <div><span className="tag">Komunitas kelas</span><h1>Kelas & siswa</h1><p className="muted">Atur rombongan belajar dan pantau perkembangan siswa di kelas.</p></div>
      <button className="btn btn--yellow" disabled={!selected} onClick={() => toggleForm('student')}>+ Tambah siswa</button>
    </div>
    <div className="class-layout">
      <aside className="card class-list">
        <div className="section-heading"><h2>Kelas saya</h2><button className="link" onClick={() => toggleForm('class')}>+ Kelas</button></div>
        {form === 'class' && <form className="class-inline-form" onSubmit={saveClass}>
          <h3>Tambah kelas</h3>
          <label className="field"><span>Nama kelas</span><input className="input" autoFocus required placeholder="Contoh: XI IPA 3" value={className} onChange={(e) => setClassName(e.target.value)} /></label>
          <label className="field"><span>Tahun ajaran</span><input className="input" required value={year} onChange={(e) => setYear(e.target.value)} /></label>
          <div className="class-form-actions"><button type="button" className="btn btn--sm btn--ghost" onClick={() => setForm('')}>Batal</button><button className="btn btn--sm btn--yellow" disabled={saving}>Simpan</button></div>
        </form>}
        {classes.map((item) => <button key={item.id || item.nama} className={`class-option${(selected?.id ? selected.id === item.id : selected?.nama === item.nama) ? ' is-on' : ''}`} onClick={() => selectClass(item)}>
          <span className="class-icon">{item.nama.slice(0, 1)}</span><span><b>{item.nama}</b><small>{item.jumlahSiswa || 0} siswa · Matematika</small></span><span>›</span>
        </button>)}
      </aside>
      <section className="card student-card">
        <div className="section-heading"><div><h2>{selected?.nama || 'Belum ada kelas'}</h2><span className="muted">Tahun ajaran {selected?.tahunAjaran || '2026/2027'} · {students.length} siswa</span></div>
          {selected && <button className="btn btn--sm btn--ghost" onClick={() => onToast('Kode kelas: ' + (selected.kodeGabung || 'Belum tersedia'))}>Bagikan kode</button>}
        </div>
        {form === 'student' && selected && <form className="class-inline-form student-inline-form" onSubmit={saveStudent}>
          <h3>Tambah siswa</h3>
          <div className="student-form-fields">
            <label className="field"><span>Nama lengkap</span><input className="input" autoFocus required placeholder="Nama siswa" value={studentName} onChange={(e) => setStudentName(e.target.value)} /></label>
            <label className="field"><span>NIS</span><input className="input" required placeholder="Nomor induk siswa" value={nis} onChange={(e) => setNis(e.target.value)} /></label>
            <label className="field"><span>Tim default</span><select className="input" value={team} onChange={(e) => setTeam(e.target.value)}>{['A', 'B', 'C', 'D'].map((value) => <option key={value} value={value}>Tim {value}</option>)}</select></label>
          </div>
          <div className="class-form-actions"><button type="button" className="btn btn--sm btn--ghost" onClick={() => setForm('')}>Batal</button><button className="btn btn--sm btn--yellow" disabled={saving}>Simpan siswa</button></div>
        </form>}
        <div className="filter-row"><input className="input" placeholder="Cari nama atau nomor induk…" value={query} onChange={(e) => setQuery(e.target.value)} /></div>
        <SiswaTable students={shown} />
      </section>
    </div>
  </div>;
}
