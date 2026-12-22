import { useState } from "react";

/* ---------- Data ---------- */
const KELAS = ["X IPA 1", "X IPA 2", "XI IPA 1", "XI IPA 2", "XII IPA 1", "XII IPA 2"];

const BAB = [
  { id: 1, label: "Bab 1 · Eksponen dan logaritma" },
  { id: 2, label: "Bab 2 · Fungsi" },
  { id: 3, label: "Bab 3 · Barisan dan deret" },
  { id: 4, label: "Bab 4 · Limit fungsi" },
];

const TEMPLATES = [
  {
    id: "speed",
    title: "Speed Clash",
    badge: "MVP",
    desc: "Tercepat menjawab benar dapat poin terbanyak. Buzzer di HP siswa.",
    meta: "C1–C2 · individu",
  },
  {
    id: "territory",
    title: "Rebut Sawah",
    badge: "Bonus",
    desc: "Tim bergiliran merebut petak papan di smartboard.",
    meta: "C2–C3 · tim",
  },
  {
    id: "coin",
    title: "Coin Wager",
    badge: "Semester depan",
    desc: "Siswa mempertaruhkan koin sesuai keyakinan sebelum jawaban dibuka.",
    meta: "C4–C5 · metakognisi",
  },
];

const PLAY_MODES = [
  { id: "latihan", label: "Latihan", note: "semua siswa main sampai akhir" },
  { id: "arena", label: "Arena", note: "eliminasi + revival" },
];

const MAX_SOAL = 24;

const makeCode = () => `DLN-${Math.floor(1000 + Math.random() * 9000)}`;

/* ---------- Komponen ---------- */
export default function BuatSesi({ initialTemplate = "speed", onBack, onLaunch }) {
  const [kelas, setKelas] = useState("XI IPA 2");
  const [babId, setBabId] = useState(3);
  const [jumlah, setJumlah] = useState(10);
  const [template, setTemplate] = useState(initialTemplate);
  const [mode, setMode] = useState("latihan");
  const [session, setSession] = useState(null);

  const bab = BAB.find((b) => b.id === babId);
  const tpl = TEMPLATES.find((t) => t.id === template);
  const modeInfo = PLAY_MODES.find((m) => m.id === mode);
  const babShort = bab.label.split(" · ")[0];
  const jumlahOk = Number.isInteger(jumlah) && jumlah >= 1 && jumlah <= MAX_SOAL;

  const launch = () => {
    if (!jumlahOk) return;
    const s = {
      code: makeCode(),
      kelas,
      bab: bab.label,
      babShort,
      jumlah,
      template: tpl.title,
      mode: modeInfo.label,
    };
    setSession(s);
    const result = onLaunch?.(s);
    Promise.resolve(result).then((updated) => {
      if (updated === null) setSession(null);
      else if (updated?.code || updated?.kodeRoom) {
        setSession((current) => current ? { ...current, ...updated, code: updated.code || updated.kodeRoom } : current);
      }
    });
  };

  /* ----- Tampilan smartboard (setelah tombol ditekan) ----- */
  if (session) {
    return (
      <section className="card board-live" aria-live="polite">
        <span className="tag">Smartboard · menunggu siswa</span>
        <h1>{session.template}</h1>
        <p className="muted">
          {session.kelas} · {session.bab} · {session.jumlah} soal · mode {session.mode}
        </p>
        <div className="board-live__code">
          <span className="muted">Siswa masuk dengan kode</span>
          <b>{session.code}</b>
        </div>
        <div className="board-live__act">
          <button className="btn btn--ghost" type="button" onClick={() => setSession(null)}>
            ← Ubah pengaturan
          </button>
          <button className="btn btn--yellow" type="button" onClick={onBack}>
            Selesai
          </button>
        </div>
      </section>
    );
  }

  /* ----- Form buat sesi ----- */
  return (
    <div className="sesi">
      <button className="sesi__back" type="button" onClick={onBack}>
        ← Kembali ke bank soal
      </button>
      <h1 className="sesi__title">Buat sesi game</h1>

      {/* 1 · Materi */}
      <section className="card">
        <h2>1 · Pilih materi</h2>
        <div className="sesi__grid">
          <label className="field">
            <span>Kelas</span>
            <select className="input" value={kelas} onChange={(e) => setKelas(e.target.value)}>
              {KELAS.map((k) => (
                <option key={k}>{k}</option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Bab</span>
            <select className="input" value={babId} onChange={(e) => setBabId(Number(e.target.value))}>
              {BAB.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.label}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Jumlah soal</span>
            <input
              className="input"
              type="number"
              min={1}
              max={MAX_SOAL}
              value={Number.isNaN(jumlah) ? "" : jumlah}
              onChange={(e) => setJumlah(e.target.value === "" ? NaN : Number(e.target.value))}
            />
            {!jumlahOk && <small className="field__err">Isi 1–{MAX_SOAL} soal</small>}
          </label>
        </div>
      </section>

      {/* 2 · Template */}
      <section className="card">
        <h2>2 · Pilih template game</h2>
        <div className="tpls" role="radiogroup" aria-label="Template game">
          {TEMPLATES.map((t) => (
            <button
              key={t.id}
              type="button"
              role="radio"
              aria-checked={template === t.id}
              className={`tpl${template === t.id ? " is-on" : ""}`}
              onClick={() => setTemplate(t.id)}
            >
              <span className="tpl__hd">
                <b>{t.title}</b>
                <span className={`tpl__badge tpl__badge--${t.id}`}>{t.badge}</span>
              </span>
              <span className="tpl__desc">{t.desc}</span>
              <span className="tpl__meta">{t.meta}</span>
            </button>
          ))}
        </div>
      </section>

      {/* 3 · Mode */}
      <section className="card">
        <h2>3 · Mode permainan</h2>
        <div className="modes-pick" role="radiogroup" aria-label="Mode permainan">
          {PLAY_MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              role="radio"
              aria-checked={mode === m.id}
              className={`mpick${mode === m.id ? " is-on" : ""}`}
              onClick={() => setMode(m.id)}
            >
              <b>{m.label}</b> · {m.note}
            </button>
          ))}
        </div>
      </section>

      {/* Bar siap */}
      <div className="ready">
        <p>
          Siap:{" "}
          <b>
            {tpl.title} · mode {modeInfo.label} · {jumlahOk ? jumlah : "?"} soal {babShort}
          </b>
        </p>
        <button className="btn btn--orange" type="button" disabled={!jumlahOk} onClick={launch}>
          Tampilkan di smartboard
        </button>
      </div>
    </div>
  );
}
