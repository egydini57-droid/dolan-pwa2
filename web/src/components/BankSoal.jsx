import { useEffect, useState } from "react";
import KuisCard from "./guru/KuisCard.jsx";
import SoalTable from "./guru/SoalTable.jsx";
import OpsiInput from "./guru/OpsiInput.jsx";
import { ambilDaftarKuis, ambilDetailKuis, buatKuis, hapusKuis, PAKAI_DUMMY, simpanSoal, ubahKuis, ubahSoal } from "../services/api.js";

/* ---------- Data ---------- */
const FILTERS = ["Semua", "Matematika", "Biologi", "Sejarah"];
const MAPEL = ["Matematika", "Biologi", "Sejarah"];
const KELAS = ["X", "XI", "XII"];
const LEVELS = ["C1", "C2", "C3", "C4", "C5", "C6"];
const TIPE = ["Pilihan ganda", "Benar/salah", "Isian singkat"];
let draftQuestionId = -1;

// low = C1–C2, mid = C3, hots = C4–C6
const bucket = (level) => (level === "C1" || level === "C2" ? "low" : level === "C3" ? "mid" : "hots");

const INITIAL_QUIZZES = [
  {
    id: "bab3", code: "B3", title: "Bab 3 · Barisan dan deret", mapel: "Matematika", kelas: "XI", status: "Siap",
    mix: { low: 10, mid: 8, hots: 6 },
    questions: [
      { id: 1, text: "Suku ke-5 barisan aritmetika 3, 7, 11, … adalah?", level: "C2", tipe: "Pilihan ganda", seconds: 20 },
      { id: 2, text: "Jumlah 10 suku pertama deret 2 + 4 + 6 + … adalah?", level: "C3", tipe: "Pilihan ganda", seconds: 30 },
      { id: 3, text: "Rasio barisan geometri 5, 15, 45, … adalah 3.", level: "C1", tipe: "Benar/salah", seconds: 15 },
      { id: 4, text: "Tabungan naik Rp5.000 per minggu dari Rp20.000. Kapan mencapai Rp100.000?", level: "C4", tipe: "Isian singkat", seconds: 45 },
    ],
  },
   {
    id: "bab2", code: "B2", title: "Bab 2 · Fungsi", mapel: "Matematika", kelas: "X", status: "Siap",
    mix: { low: 12, mid: 10, hots: 8 },
    questions: [
      { id: 11, text: "Jika f(x) = 2x + 3, berapakah f(4)?", level: "C2", tipe: "Pilihan ganda", seconds: 20 },
      { id: 12, text: "Tentukan daerah asal f(x) = √(x − 2).", level: "C2", tipe: "Pilihan ganda", seconds: 20 },
      { id: 13, text: "Bandingkan (f∘g)(2) dan (g∘f)(2) untuk f(x) = x², g(x) = x + 1.", level: "C4", tipe: "Isian singkat", seconds: 45 },
    ],
  },
    {
    id: "bab1", code: "B1", title: "Bab 1 · Eksponen dan logaritma", mapel: "Matematika", kelas: "X", status: "Draf",
    mix: { low: 5, mid: 4, hots: 3 },
    questions: [
      { id: 21, text: "Nilai dari 2³ × 2² adalah?", level: "C1", tipe: "Pilihan ganda", seconds: 15 },
      { id: 22, text: "Sederhanakan ²log 8 + ²log 4.", level: "C3", tipe: "Isian singkat", seconds: 30 },
    ],
  },
   {
    id: "gerak", code: "BIO", title: "Sistem gerak manusia", mapel: "Biologi", kelas: "XI", status: "Siap",
    mix: { low: 8, mid: 6, hots: 4 },
    questions: [
      { id: 31, text: "Tulang paha disebut juga?", level: "C1", tipe: "Pilihan ganda", seconds: 15 },
      { id: 32, text: "Jelaskan perbedaan otot polos dan otot lurik.", level: "C2", tipe: "Pilihan ganda", seconds: 30 },
      { id: 33, text: "Analisis dampak kurang gerak terhadap kepadatan tulang.", level: "C4", tipe: "Isian singkat", seconds: 45 },
    ],
  },
    {
    id: "pergerakan", code: "SEJ", title: "Pergerakan nasional", mapel: "Sejarah", kelas: "XI", status: "Draf",
    mix: { low: 4, mid: 3, hots: 2 },
    questions: [
      { id: 41, text: "Kapan Budi Utomo didirikan?", level: "C1", tipe: "Pilihan ganda", seconds: 15 },
      { id: 42, text: "Mengapa Sumpah Pemuda dianggap titik balik perjuangan?", level: "C4", tipe: "Isian singkat", seconds: 45 },
    ],
  },
];

const total = (q) => q.mix.low + q.mix.mid + q.mix.hots;

/* ---------- Halaman Bank soal ---------- */
export default function BankSoal({ onUseInSession, onToast }) {
  const [quizzes, setQuizzes] = useState(INITIAL_QUIZZES);
  const [selectedId, setSelectedId] = useState("bab3");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("Semua");

  const [newQuizOpen, setNewQuizOpen] = useState(false);
  const [nqName, setNqName] = useState("");
  const [nqMapel, setNqMapel] = useState("Matematika");
  const [nqKelas, setNqKelas] = useState("XI");

  const [addOpen, setAddOpen] = useState(false);
  const [aText, setAText] = useState("");
  const [aLevel, setALevel] = useState("C2");
  const [aTipe, setATipe] = useState("Pilihan ganda");
  const [aOptions, setAOptions] = useState(["", "", "", ""]);
  const [aCorrect, setACorrect] = useState(0);
  const [editingQuestionId, setEditingQuestionId] = useState(null);

  useEffect(() => {
    if (!PAKAI_DUMMY && !localStorage.getItem("dolan-token")) return;
    let aktif = true;
    ambilDaftarKuis()
      .then((items) => Promise.all(items.map((item) => ambilDetailKuis(item.id))))
      .then((items) => {
        if (!aktif) return;
        const mapped = items.map((item) => {
          const questions = (item.soal || []).map((row) => ({
            id: row.id,
            text: row.teks,
            level: row.bloom || "C2",
            tipe: row.tipe === "benar_salah" || row.tipe === "bs" ? "Benar/salah" : row.tipe === "isian" ? "Isian singkat" : "Pilihan ganda",
            seconds: row.durasiDetik || 30,
            opsi: row.opsi || [],
          }));
          const mix = { low: 0, mid: 0, hots: 0 };
          questions.forEach((row) => { mix[bucket(row.level)] += 1; });
          const title = item.bab && !item.judul.startsWith(item.bab) ? `${item.bab} · ${item.judul}` : item.judul;
          return {
            id: item.id,
            code: item.judul.replace(/[^A-Za-z0-9]/g, "").slice(0, 3).toUpperCase() || "KUI",
            title,
            mapel: item.mapel || "Matematika",
            kelas: item.kelasSasaran || "—",
            status: item.status === "siap" ? "Siap" : "Draf",
            mix,
            questions,
          };
        });
        setQuizzes(mapped);
        setSelectedId(mapped[0]?.id ?? null);
      })
      .catch((error) => onToast?.(error.message));
    return () => { aktif = false; };
  }, [onToast]);

  const q = query.trim().toLowerCase();
  const visible = quizzes.filter(
    (z) => (filter === "Semua" || z.mapel === filter) && (!q || z.title.toLowerCase().includes(q) || z.mapel.toLowerCase().includes(q)),
  );
  const selected = quizzes.find((z) => z.id === selectedId) ?? null;

  const updateQuiz = (id, fn) => setQuizzes((all) => all.map((z) => (z.id === id ? fn(z) : z)));

  const renameQuiz = async (id, title) => {
    const current = quizzes.find((item) => item.id === id);
    if (!current) return;
    try {
      if (PAKAI_DUMMY || localStorage.getItem("dolan-token")) {
        await ubahKuis(id, { judul: title, mapel: current.mapel, bab: "", kelasSasaran: current.kelas, status: current.status === "Siap" ? "siap" : "draf" });
      }
      updateQuiz(id, (z) => ({ ...z, title }));
    } catch (error) { onToast?.(error.message); }
  };

  const deleteQuiz = (id) => {
    const z = quizzes.find((x) => x.id === id);
    if (!z || !window.confirm(`Hapus kuis "${z.title}"?`)) return;
    Promise.resolve(PAKAI_DUMMY || localStorage.getItem("dolan-token") ? hapusKuis(id) : null)
      .then(() => {
        setQuizzes((all) => all.filter((x) => x.id !== id));
        if (selectedId === id) setSelectedId(null);
        onToast?.("Kuis dihapus");
      })
      .catch((error) => onToast?.(error.message));
  };

  const createQuiz = async () => {
    const name = nqName.trim();
    if (!name) return;
    try {
      const saved = PAKAI_DUMMY || localStorage.getItem("dolan-token")
        ? await buatKuis({ judul: name, mapel: nqMapel, bab: "", kelasSasaran: `Kelas ${nqKelas}`, status: "draf" })
        : { id: `kuis-${Date.now()}`, judul: name, mapel: nqMapel, kelasSasaran: `Kelas ${nqKelas}`, status: "draf" };
      const id = saved.id;
      const code = name.replace(/[^A-Za-z0-9]/g, "").slice(0, 2).toUpperCase() || "KU";
      setQuizzes((all) => [{ id, code, title: saved.judul, mapel: saved.mapel, kelas: saved.kelasSasaran, status: "Draf", mix: { low: 0, mid: 0, hots: 0 }, questions: [] }, ...all]);
      setSelectedId(id);
      setNqName("");
      setNewQuizOpen(false);
      setFilter("Semua");
      setQuery("");
      onToast?.("Kuis baru dibuat");
    } catch (error) { onToast?.(error.message); }
  };

  const openNewQuestion = () => {
    setEditingQuestionId(null);
    setAText("");
    setALevel("C2");
    setATipe("Pilihan ganda");
    setAOptions(["", "", "", ""]);
    setACorrect(0);
    setAddOpen(true);
  };

  const openEditQuestion = (question) => {
    setEditingQuestionId(question.id);
    setAText(question.text);
    setALevel(question.level);
    setATipe(question.tipe);
    setAOptions(question.opsi?.map((option) => option.teks) || ["", "", "", ""]);
    setACorrect(Math.max(0, question.opsi?.findIndex((option) => option.kunci) ?? 0));
    setAddOpen(true);
    document.getElementById("kuis-detail")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const addQuestion = async () => {
    const teks = aText.trim();
    if (!teks || !selected) return;
    const count = aTipe === "Benar/salah" ? 2 : aTipe === "Isian singkat" ? 1 : 4;
    const values = aTipe === "Benar/salah" ? ["Benar", "Salah"] : aOptions.slice(0, count).map((value) => value.trim());
    if (values.some((value) => !value)) {
      onToast?.("Isi semua pilihan jawaban terlebih dahulu");
      return;
    }
    const payload = {
      kuisId: selected.id,
      teks,
      tipe: aTipe === "Benar/salah" ? "benar_salah" : aTipe === "Isian singkat" ? "isian" : "pilihan_ganda",
      bloom: aLevel,
      durasiDetik: 30,
      opsi: values.map((value, index) => ({ huruf: String.fromCharCode(65 + index), teks: value, kunci: index === aCorrect })),
    };
    try {
      const shouldSave = PAKAI_DUMMY || localStorage.getItem("dolan-token");
      const saved = editingQuestionId
        ? (shouldSave ? await ubahSoal(editingQuestionId, payload) : { ...payload, id: editingQuestionId })
        : (shouldSave ? await simpanSoal(payload) : { ...payload, id: draftQuestionId-- });
      const question = { id: saved.id, text: saved.teks || teks, level: saved.bloom || aLevel, tipe: aTipe, seconds: saved.durasiDetik || 30, opsi: saved.opsi || payload.opsi };
      updateQuiz(selected.id, (quiz) => {
        const questions = editingQuestionId
          ? quiz.questions.map((item) => item.id === editingQuestionId ? question : item)
          : [...quiz.questions, question];
        const mix = { low: 0, mid: 0, hots: 0 };
        questions.forEach((item) => { mix[bucket(item.level)] += 1; });
        return { ...quiz, questions, mix };
      });
      setAText("");
      setAddOpen(false);
      setEditingQuestionId(null);
      onToast?.(editingQuestionId ? "Soal diperbarui" : "Soal tersimpan");
    } catch (error) { onToast?.(error.message); }
  };

  const deleteQuestion = (qid) => {
    const target = selected.questions.find((x) => x.id === qid);
    if (!target) return;
    updateQuiz(selected.id, (z) => ({
      ...z,
      mix: { ...z.mix, [bucket(target.level)]: Math.max(0, z.mix[bucket(target.level)] - 1) },
      questions: z.questions.filter((x) => x.id !== qid),
    }));
  };

  return (
    <div className="bank">
      {/* Judul */}
      <div className="bank__hd">
        <div>
          <h1>Bank soal</h1>
          <p className="muted">Kuis adalah kumpulan soal per bab. Satu kuis bisa dipakai di banyak sesi game.</p>
        </div>
        <div className="bank__top-act">
          <button
            className="btn btn--sm btn--ghost"
            type="button"
            disabled={!selected}
            onClick={() => {
              openNewQuestion();
              document.getElementById("kuis-detail")?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
          >
            + Tambah soal
          </button>
          <button className="btn btn--sm" type="button" onClick={() => setNewQuizOpen((v) => !v)}>
            {newQuizOpen ? "Tutup" : "+ Kuis baru"}
          </button>
        </div>
      </div>

      {/* Form kuis baru */}
      {newQuizOpen && (
        <section className="card add add--card">
          <input
            className="input"
            placeholder="Nama kuis, mis. Bab 4 · Limit fungsi"
            aria-label="Nama kuis baru"
            value={nqName}
            autoFocus
            onChange={(e) => setNqName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && createQuiz()}
          />
          <select className="input input--sel" value={nqMapel} aria-label="Mata pelajaran" onChange={(e) => setNqMapel(e.target.value)}>
            {MAPEL.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
          <select className="input input--sel" value={nqKelas} aria-label="Kelas" onChange={(e) => setNqKelas(e.target.value)}>
            {KELAS.map((k) => (
              <option key={k} value={k}>
                Kelas {k}
              </option>
            ))}
          </select>
          <button className="btn btn--sm btn--yellow" type="button" onClick={createQuiz}>
            Buat kuis
          </button>
        </section>
      )}

      {/* Cari + filter */}
      <div className="bank__tools">
        <input
          className="input bank__search"
          type="search"
          placeholder="Cari kuis atau bab…"
          aria-label="Cari kuis"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <div className="chips" role="group" aria-label="Filter mata pelajaran">
          {FILTERS.map((f) => (
            <button key={f} type="button" className={`chip${filter === f ? " is-on" : ""}`} aria-pressed={filter === f} onClick={() => setFilter(f)}>
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Kartu kuis */}
      {visible.length === 0 ? (
        <section className="card bank__none">
          <b>Kuis tidak ditemukan</b>
          <span className="muted">Coba kata kunci atau filter lain, atau buat kuis baru.</span>
        </section>
      ) : (
        <div className="quizzes">
          {visible.map((z) => (
            <KuisCard
              key={z.id}
              quiz={z}
              selected={z.id === selectedId}
              onSelect={(id) => {
                setSelectedId(id);
                setAddOpen(false);
              }}
              onRename={renameQuiz}
              onDelete={deleteQuiz}
            />
          ))}
        </div>
      )}

      {/* Legenda */}
      <div className="legend" aria-label="Keterangan warna">
        <span><i className="mix__low" /> C1–C2</span>
        <span><i className="mix__mid" /> C3</span>
        <span><i className="mix__hots" /> C4–C6 (HOTS)</span>
      </div>

      {/* Detail soal dalam kuis */}
      <section className="card detail" id="kuis-detail">
        {selected ? (
          <>
            <div className="detail__hd">
              <div>
                <h2>Soal dalam kuis: {selected.title}</h2>
                <span className="muted">
                  {selected.mapel} · Kelas {selected.kelas} · {total(selected)} soal
                  {selected.questions.length < total(selected) ? " (contoh ditampilkan sebagian)" : ""}
                </span>
              </div>
              <div className="detail__act">
                <button className="btn btn--sm btn--teal" type="button" onClick={onUseInSession}>
                  Pakai di sesi
                </button>
                <button className="btn btn--sm" type="button" onClick={() => addOpen ? setAddOpen(false) : openNewQuestion()}>
                  {addOpen ? "Tutup" : "+ Tambah soal ke kuis"}
                </button>
              </div>
            </div>

            {addOpen && (
              <div className="answer-editor">
                <h3>{editingQuestionId ? "Edit soal dan jawaban" : "Tambah soal dan jawaban"}</h3>
                <input
                  className="input"
                  placeholder="Tulis pertanyaan…"
                  aria-label="Soal baru"
                  value={aText}
                  autoFocus
                  onChange={(e) => setAText(e.target.value)}
                />
                <div className="answer-editor__meta">
                  <label className="field"><span>Level Bloom</span><select className="input input--sel" value={aLevel} onChange={(e) => setALevel(e.target.value)}>{LEVELS.map((level) => <option key={level}>{level}</option>)}</select></label>
                  <label className="field"><span>Tipe soal</span><select className="input input--sel" value={aTipe} onChange={(e) => { setATipe(e.target.value); setAOptions(e.target.value === "Benar/salah" ? ["Benar", "Salah"] : ["", "", "", ""]); setACorrect(0); }}>{TIPE.map((type) => <option key={type}>{type}</option>)}</select></label>
                </div>
                <OpsiInput type={aTipe === "Benar/salah" ? "benar_salah" : aTipe === "Isian singkat" ? "isian" : "pilihan_ganda"} labels={aTipe === "Benar/salah" ? ["Benar", "Salah"] : aTipe === "Isian singkat" ? ["Jawaban benar"] : ["A", "B", "C", "D"]} options={aOptions} correctIndex={aCorrect} onCorrect={setACorrect} onChange={(index, value) => setAOptions((all) => all.map((item, itemIndex) => itemIndex === index ? value : item))} legend={aTipe === "Isian singkat" ? "Jawaban yang benar" : "Isi pilihan jawaban, lalu tandai satu jawaban benar"} />
                <div className="answer-editor__actions"><button className="btn btn--sm btn--yellow" type="button" onClick={addQuestion}>Simpan soal</button><button className="btn btn--sm btn--ghost" type="button" onClick={() => { setAddOpen(false); setEditingQuestionId(null); }}>Batal</button></div>
              </div>
            )}

            {selected.questions.length === 0 ? (
              <p className="muted detail__empty">Belum ada soal. Tekan “+ Tambah soal ke kuis” untuk mulai.</p>
            ) : (
              <SoalTable questions={selected.questions} onEdit={openEditQuestion} onDelete={deleteQuestion} />
            )}
          </>
        ) : (
          <p className="muted">Pilih “Lihat soal” pada salah satu kuis untuk melihat isinya.</p>
        )}
      </section>
    </div>
  );
}
