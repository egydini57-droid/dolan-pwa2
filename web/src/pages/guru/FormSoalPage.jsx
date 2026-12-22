import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ambilDaftarKuis, ambilDetailKuis, PAKAI_DUMMY, simpanSoal, ubahSoal } from '../../services/api.js';
import OpsiInput from '../../components/guru/OpsiInput.jsx';

const LEVELS = ['C1', 'C2', 'C3', 'C4', 'C5', 'C6'];
const EMPTY_OPTIONS = ['', '', '', ''];

export default function FormSoalPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [quizzes, setQuizzes] = useState([]);
  const [quizId, setQuizId] = useState('');
  const [question, setQuestion] = useState('');
  const [type, setType] = useState('pilihan_ganda');
  const [bloom, setBloom] = useState('C2');
  const [options, setOptions] = useState(EMPTY_OPTIONS);
  const [correct, setCorrect] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const list = await ambilDaftarKuis();
        const details = await Promise.all(list.map((item) => ambilDetailKuis(item.id)));
        if (!active) return;
        setQuizzes(details);
        const existing = id ? details.flatMap((quiz) => (quiz.soal || []).map((soal) => ({ ...soal, kuisId: quiz.id }))).find((soal) => String(soal.id) === id) : null;
        if (existing) {
          setQuizId(String(existing.kuisId));
          setQuestion(existing.teks || '');
          setType(existing.tipe || 'pilihan_ganda');
          setBloom(existing.bloom || 'C2');
          setOptions(existing.opsi?.map((option) => option.teks) || EMPTY_OPTIONS);
          setCorrect(Math.max(0, existing.opsi?.findIndex((option) => option.kunci) ?? 0));
        } else if (id) {
          setError('Soal yang akan diedit tidak ditemukan.');
        } else if (details[0]) {
          setQuizId(String(details[0].id));
        }
      } catch (loadError) {
        setError(loadError.message || 'Gagal memuat daftar kuis.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => { active = false; };
  }, [id]);

  const count = type === 'benar_salah' ? 2 : type === 'isian' ? 1 : 4;
  const labels = type === 'benar_salah' ? ['Benar', 'Salah'] : type === 'isian' ? ['Jawaban benar'] : ['A', 'B', 'C', 'D'];

  async function save(event) {
    event.preventDefault();
    setError('');
    if (!quizId) return setError('Pilih kuis terlebih dahulu.');
    if (!question.trim()) return setError('Teks soal wajib diisi.');
    const values = type === 'benar_salah' ? ['Benar', 'Salah'] : options.slice(0, count).map((value) => value.trim());
    if (values.some((value) => !value)) return setError('Isi semua pilihan jawaban.');
    const payload = {
      kuisId: Number(quizId), teks: question.trim(), tipe: type, bloom, durasiDetik: 30,
      opsi: values.map((teks, index) => ({ huruf: String.fromCharCode(65 + index), teks, kunci: index === correct })),
    };
    setSaving(true);
    try {
      if (id) await ubahSoal(id, payload);
      else await simpanSoal(payload);
      navigate('/guru/bank-soal', { replace: true, state: { pesan: id ? 'Soal diperbarui' : 'Soal tersimpan' } });
    } catch (saveError) {
      setError(saveError.message || 'Soal gagal disimpan.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="management-page">
      <header className="page-heading">
        <div><span className="eyebrow">Bank soal</span><h1>{id ? 'Edit soal' : 'Tambah soal'}</h1><p className="muted">Isi pertanyaan dan tandai satu jawaban yang benar.</p></div>
      </header>
      <form className="card answer-editor form-soal-page" onSubmit={save}>
        {loading ? <p className="muted">Memuat kuis…</p> : <>
          <label className="field"><span>Kuis</span><select className="input input--sel" value={quizId} onChange={(event) => setQuizId(event.target.value)} required><option value="">Pilih kuis</option>{quizzes.map((quiz) => <option key={quiz.id} value={quiz.id}>{quiz.bab ? `${quiz.bab} · ` : ''}{quiz.judul}</option>)}</select></label>
          <label className="field"><span>Teks soal</span><textarea className="input" rows="3" value={question} onChange={(event) => setQuestion(event.target.value)} required placeholder="Tulis pertanyaan…" /></label>
          <div className="answer-editor__meta">
            <label className="field"><span>Tipe soal</span><select className="input input--sel" value={type} onChange={(event) => { setType(event.target.value); setOptions(event.target.value === 'benar_salah' ? ['Benar', 'Salah'] : EMPTY_OPTIONS); setCorrect(0); }}><option value="pilihan_ganda">Pilihan ganda</option><option value="benar_salah">Benar/salah</option><option value="isian">Isian singkat</option></select></label>
            <label className="field"><span>Level Bloom</span><select className="input input--sel" value={bloom} onChange={(event) => setBloom(event.target.value)}>{LEVELS.map((level) => <option key={level}>{level}</option>)}</select></label>
          </div>
          <OpsiInput type={type} labels={labels} options={options} correctIndex={correct} onCorrect={setCorrect} onChange={(index, value) => setOptions((all) => all.map((item, optionIndex) => optionIndex === index ? value : item))} legend={type === 'isian' ? 'Jawaban yang benar' : 'Pilihan jawaban — tandai satu yang benar'} />
          {error && <p className="login-error" role="alert">{error}</p>}
          <div className="answer-editor__actions"><button className="btn btn--yellow" type="submit" disabled={saving || loading}>{saving ? 'Menyimpan…' : 'Simpan soal'}</button><button className="btn btn--ghost" type="button" onClick={() => navigate('/guru/bank-soal')}>Batal</button></div>
          {!PAKAI_DUMMY && !localStorage.getItem('dolan-token') && <small className="muted">Masuk ke akun guru sebelum menyimpan soal ke API.</small>}
        </>}
      </form>
    </main>
  );
}
