import { useState } from "react";

/* ---------- Data ---------- */
const FILTERS = ["Semua", "Matematika", "Biologi", "Sejarah"];
const MAPEL = ["Matematika", "Biologi", "Sejarah"];
const KELAS = ["X", "XI", "XII"];
const LEVELS = ["C1", "C2", "C3", "C4", "C5", "C6"];
const TIPE = ["Pilihan ganda", "Benar/salah", "Isian singkat"];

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

const TrashIcon = () => (
  <svg className="icon" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
    <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />
  </svg>
);

/* ---------- Kartu kuis ---------- */
function QuizCard({ quiz, selected, onSelect, onRename, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(quiz.title);
  const n = total(quiz);

  const save = () => {
    const t = draft.trim();
    if (t) onRename(quiz.id, t);
    else setDraft(quiz.title);
    setEditing(false);
  };

  return (
    <article className={`quiz${selected ? " is-on" : ""}`}>
      <div className="quiz__hd">
        <span className={`quiz__code quiz__code--${quiz.mapel.toLowerCase()}`}>{quiz.code}</span>
        <div className="quiz__ttl">
          {editing ? (
            <input
              className="input"
              value={draft}
              autoFocus
              aria-label="Nama kuis"
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && save()}
            />
          ) : (
            <b>{quiz.title}</b>
          )}
          <span className="muted">
            {quiz.mapel} · Kelas {quiz.kelas}
          </span>
        </div>
      </div>

      <div className="quiz__meta">
        <span className="muted">{n} soal</span>
        <span className={`status status--${quiz.status.toLowerCase()}`}>{quiz.status}</span>
      </div>

      <div className="mix" aria-label="Sebaran level Bloom">
        {n === 0 ? (
          <i className="mix__empty" />
        ) : (
          <>
            <i className="mix__low" style={{ flex: quiz.mix.low }} />
            <i className="mix__mid" style={{ flex: quiz.mix.mid }} />
            <i className="mix__hots" style={{ flex: quiz.mix.hots }} />
          </>
        )}
      </div>

      <div className="quiz__act">
        <button className="btn btn--sm btn--blue-soft quiz__see" type="button" onClick={() => onSelect(quiz.id)}>
          Lihat soal
        </button>
        <button
          className="btn btn--sm btn--ghost"
          type="button"
          onClick={() => (editing ? save() : (setDraft(quiz.title), setEditing(true)))}
        >
          {editing ? "Simpan" : "Edit"}
        </button>
        <button className="btn btn--sm btn--ghost btn--icon" type="button" aria-label={`Hapus ${quiz.title}`} onClick={() => onDelete(quiz.id)}>
          <TrashIcon />
        </button>
      </div>
    </article>
  );
}

/* ---------- Baris soal ---------- */
function QuestionRow({ index, q, onSave, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(q.text);

  const save = () => {
    const t = draft.trim();
    if (t) onSave(q.id, t);
    else setDraft(q.text);
    setEditing(false);
  };

  return (
    <tr>
      <td>{index}</td>
      <td className="bt__q">
        {editing ? (
          <input
            className="input"
            value={draft}
            autoFocus
            aria-label="Teks soal"
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && save()}
          />
        ) : (
          q.text
        )}
      </td>
      <td>
        <span className={`bloom bloom--${bucket(q.level)}`}>{q.level}</span>
      </td>
      <td>{q.tipe}</td>
      <td className="bt__nowrap">{q.seconds} dtk</td>
      <td className="bt__act">
        <button className="link" type="button" onClick={() => (editing ? save() : (setDraft(q.text), setEditing(true)))}>
          {editing ? "Simpan" : "Edit"}
        </button>
        <button className="link link--red" type="button" onClick={() => onDelete(q.id)}>
          Hapus
        </button>
      </td>
    </tr>
  );
}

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

  const q = query.trim().toLowerCase();
  const visible = quizzes.filter(
    (z) => (filter === "Semua" || z.mapel === filter) && (!q || z.title.toLowerCase().includes(q) || z.mapel.toLowerCase().includes(q)),
  );
  const selected = quizzes.find((z) => z.id === selectedId) ?? null;

  const updateQuiz = (id, fn) => setQuizzes((all) => all.map((z) => (z.id === id ? fn(z) : z)));

  const renameQuiz = (id, title) => updateQuiz(id, (z) => ({ ...z, title }));

  const deleteQuiz = (id) => {
    const z = quizzes.find((x) => x.id === id);
    if (!z || !window.confirm(`Hapus kuis "${z.title}"?`)) return;
    setQuizzes((all) => all.filter((x) => x.id !== id));
    if (selectedId === id) setSelectedId(null);
    onToast?.("Kuis dihapus");
  };

  const createQuiz = () => {
    const name = nqName.trim();
    if (!name) return;
    const id = `kuis-${Date.now()}`;
    const code = name.replace(/[^A-Za-z0-9]/g, "").slice(0, 2).toUpperCase() || "KU";
    setQuizzes((all) => [
      { id, code, title: name, mapel: nqMapel, kelas: nqKelas, status: "Draf", mix: { low: 0, mid: 0, hots: 0 }, questions: [] },
      ...all,
    ]);
    setSelectedId(id);
    setNqName("");
    setNewQuizOpen(false);
    setFilter("Semua");
    setQuery("");
    onToast?.("Kuis baru dibuat");
  };

  const addQuestion = () => {
    const t = aText.trim();
    if (!t || !selected) return;
    updateQuiz(selected.id, (z) => ({
      ...z,
      mix: { ...z.mix, [bucket(aLevel)]: z.mix[bucket(aLevel)] + 1 },
      questions: [...z.questions, { id: Date.now(), text: t, level: aLevel, tipe: aTipe, seconds: 30 }],
    }));
    setAText("");
    setAddOpen(false);
  };

  const saveQuestion = (qid, text) =>
    updateQuiz(selected.id, (z) => ({ ...z, questions: z.questions.map((x) => (x.id === qid ? { ...x, text } : x)) }));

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
              setAddOpen(true);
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
            <QuizCard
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
                <button className="btn btn--sm" type="button" onClick={() => setAddOpen((v) => !v)}>
                  {addOpen ? "Tutup" : "+ Tambah soal ke kuis"}
                </button>
              </div>
            </div>

            {addOpen && (
              <div className="add">
                <input
                  className="input"
                  placeholder="Tulis soal baru…"
                  aria-label="Soal baru"
                  value={aText}
                  autoFocus
                  onChange={(e) => setAText(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && addQuestion()}
                />
                <select className="input input--sel" value={aLevel} aria-label="Level" onChange={(e) => setALevel(e.target.value)}>
                  {LEVELS.map((l) => (
                    <option key={l}>{l}</option>
                  ))}
                </select>
                <select className="input input--sel" value={aTipe} aria-label="Tipe soal" onChange={(e) => setATipe(e.target.value)}>
                  {TIPE.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
                <button className="btn btn--sm btn--yellow" type="button" onClick={addQuestion}>
                  Simpan
                </button>
              </div>
            )}

            {selected.questions.length === 0 ? (
              <p className="muted detail__empty">Belum ada soal. Tekan “+ Tambah soal ke kuis” untuk mulai.</p>
            ) : (
              <div className="bt__wrap">
                <table className="bt">
                  <thead>
                    <tr>
                      <th>No</th>
                      <th>Soal</th>
                      <th>Bloom</th>
                      <th>Tipe</th>
                      <th>Durasi</th>
                      <th><span className="sr-only">Aksi</span></th>
                    </tr>
                  </thead>
                  <tbody>
                    {selected.questions.map((row, i) => (
                      <QuestionRow key={row.id} index={i + 1} q={row} onSave={saveQuestion} onDelete={deleteQuestion} />
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        ) : (
          <p className="muted">Pilih “Lihat soal” pada salah satu kuis untuk melihat isinya.</p>
        )}
      </section>
    </div>
  );
}