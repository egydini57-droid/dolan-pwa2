import { useEffect, useState } from "react";
import "./App.css";
import BuatSesi from "./components/BuatSesi";
import BankSoal from "./components/BankSoal";
import SesiGamePage from "./pages/guru/SesiGamePage";
import KelasSiswaPage from "./pages/guru/KelasSiswaPage";

/* ---------- Data ---------- */
const NAV = [
  { id: "beranda", label: "Beranda", short: "Beranda" },
  { id: "bank", label: "Bank soal", short: "Soal" },
  { id: "sesi", label: "Sesi game", short: "Game" },
  { id: "kelas", label: "Kelas & siswa", short: "Kelas" },
  { id: "laporan", label: "Laporan", short: "Laporan" },
  { id: "atur", label: "Pengaturan", short: "Atur" },
];

const PAGE_BY_PATH = {
  "/guru": "beranda",
  "/guru/beranda": "beranda",
  "/guru/bank-soal": "bank",
  "/guru/sesi": "sesi",
  "/guru/sesi/baru": "buat-sesi",
  "/guru/kelas": "kelas",
  "/guru/laporan": "laporan",
  "/guru/pengaturan": "atur",
};

const PATH_BY_PAGE = {
  beranda: "/guru",
  bank: "/guru/bank-soal",
  sesi: "/guru/sesi",
  kelas: "/guru/kelas",
  laporan: "/guru/laporan",
  atur: "/guru/pengaturan",
  "buat-sesi": "/guru/sesi/baru",
};

const pageForPath = (path) => PAGE_BY_PATH[path] ?? (path.includes("/soal/") ? "bank" : "beranda");

const ICONS = {
  beranda: <path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />,
  bank: <path d="M4 5h16M4 12h16M4 19h10" />,
  sesi: (
    <>
      <rect x="2" y="7" width="20" height="11" rx="5" />
      <path d="M7 12.5h4M9 10.5v4" />
    </>
  ),
  kelas: (
    <>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6" />
    </>
  ),
  laporan: <path d="M5 20V10M12 20V4M19 20v-7" />,
  atur: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" />
    </>
  ),
  check: <path d="M5 12l5 5 9-10" />,
  alert: <path d="M12 4l9 16H3zM12 10v4M12 17h.01" />,
  screen: (
    <>
      <rect x="3" y="4" width="18" height="12" rx="2" />
      <path d="M8 20h8M12 16v4" />
    </>
  ),
  star: <path d="M12 3l2.7 5.8 6.3.7-4.7 4.3 1.3 6.2L12 17l-5.6 3 1.3-6.2L3 9.5l6.3-.7z" />,
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
};

function Icon({ name, size = 22 }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
      {ICONS[name]}
    </svg>
  );
}

const STATS = [
  { id: 1, title: "Total soal", sub: "Bab 3 · Barisan dan deret", value: "24 soal", percent: 100, tone: "orange", icon: "bank" },
  { id: 2, title: "Sudah direview", sub: "Siap dipakai di game", value: "18 dari 24", percent: 75, tone: "teal", icon: "check" },
  { id: 3, title: "Soal HOTS", sub: "Level C4–C6", value: "25%", percent: 25, tone: "blue", icon: "star" },
];

const MODES = [
  { id: "sc", code: "SC", title: "Speed Clash", desc: "Adu cepat menjawab benar. Cocok untuk pemanasan.", tone: "orange" },
  { id: "tg", code: "TG", title: "Territory Grid", desc: "Tim merebut petak. Petak sulit bernilai lebih tinggi.", tone: "blue" },
];

const NOTICES = [
  { id: 1, title: "Sesi selesai", detail: "Speed Clash · XI IPA 2", icon: "check", tone: "teal" },
  { id: 2, title: "6 soal perlu review", detail: "Hasil impor CSV Bab 3", icon: "alert", tone: "orange" },
  { id: 3, title: "Smartboard terhubung", detail: "Ruang XI IPA 2", icon: "screen", tone: "blue" },
];

const INVITES = [
  { id: 1, initials: "GM", name: "[Guru Matematika]", detail: "Membagikan 30 soal Bab 2 Fungsi", tone: "pink" },
  { id: 2, initials: "GF", name: "[Guru Fisika]", detail: "Mengajak menyusun soal lintas mapel", tone: "teal" },
];

const INITIAL_QUESTIONS = [
  { id: 1, level: "C2", text: "Suku ke-5 barisan aritmetika 3, 7, 11, … adalah?", type: "Pilihan ganda", seconds: 20 },
  { id: 2, level: "C3", text: "Jumlah 10 suku pertama deret 2 + 4 + 6 + … adalah?", type: "Pilihan ganda", seconds: 30 },
  { id: 3, level: "C4", text: "Tabungan naik Rp5.000 per minggu dari Rp20.000. Kapan mencapai Rp100.000?", type: "Isian singkat", seconds: 45 },
];

/* ---------- Papan tim (hero) ---------- */
const TEAMS = [
  { key: "A", cls: "ta" },
  { key: "B", cls: "tb" },
  { key: "C", cls: "tc" },
  { key: "D", cls: "td" },
];
const CELLS = 12;
const STAR = 5;
const LETTER_AT = { 0: 0, 3: 1, 8: 2, 11: 3 }; // posisi petak yang menampilkan huruf tim

const emptyBoard = () => Array(CELLS).fill(-1);
const prefersReduced = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function useBoard(runId) {
  const [cells, setCells] = useState(() => {
    const b = emptyBoard();
    if (prefersReduced()) {
      for (let i = 0; i < 7; i++) {
        const p = Math.floor(Math.random() * CELLS);
        if (p !== STAR) b[p] = Math.floor(Math.random() * TEAMS.length);
      }
    }
    return b;
  });

  useEffect(() => {
    if (prefersReduced()) return;
    const timer = window.setInterval(() => {
      setCells((prev) => {
        const free = prev.flatMap((v, i) => (v === -1 && i !== STAR ? [i] : []));
        if (free.length === 0) return emptyBoard();
        const next = [...prev];
        next[free[Math.floor(Math.random() * free.length)]] = Math.floor(Math.random() * TEAMS.length);
        return next;
      });
    }, 700);
    return () => window.clearInterval(timer);
  }, [runId]);

  const scores = TEAMS.map((_, t) => cells.filter((c) => c === t).length * 10);
  return { cells, scores };
}

/* ---------- Tema ---------- */
function useTheme() {
  const [override, setOverride] = useState(null);
  const systemDark =
    typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches;
  const isDark = override ? override === "dark" : systemDark;
  useEffect(() => {
    if (override) document.documentElement.dataset.theme = override;
  }, [override]);
  return { isDark, toggle: () => setOverride(isDark ? "light" : "dark") };
}

/* ---------- Komponen ---------- */
function Header({ page, setPage, isDark, toggleTheme }) {
  return (
    <header className="top">
      <div className="top__in">
        <button className="brand" type="button" onClick={() => setPage("beranda")} aria-label="Ke Beranda">
          <span className="brand__mark">D</span>
          <span className="brand__name">DOLAN</span>
        </button>

        <nav className="tabs" aria-label="Menu utama">
          {NAV.map((n) => (
            <button
              key={n.id}
              type="button"
              className={`tab${page === n.id ? " is-on" : ""}`}
              aria-current={page === n.id ? "page" : undefined}
              onClick={() => setPage(n.id)}
            >
              {n.label}
            </button>
          ))}
        </nav>

        <div className="me">
          <button className="pill" type="button" onClick={toggleTheme}>
            {isDark ? "Mode terang" : "Mode gelap"}
          </button>
          <div className="me__txt">
            <b>[Nama Guru]</b>
            <span>Matematika · SMA</span>
          </div>
          <div className="avatar">RZ</div>
        </div>
      </div>
    </header>
  );
}

function BottomNav({ page, setPage }) {
  return (
    <nav className="bottom" aria-label="Menu utama">
      {NAV.map((n) => (
        <button
          key={n.id}
          type="button"
          className={`bottom__item${page === n.id ? " is-on" : ""}`}
          aria-current={page === n.id ? "page" : undefined}
          onClick={() => setPage(n.id)}
        >
          <Icon name={n.id} size={22} />
          <span>{n.short}</span>
        </button>
      ))}
    </nav>
  );
}

function Hero({ onCreate }) {
  const [runId, setRunId] = useState(0);
  const { cells, scores } = useBoard(runId);

  const create = () => {
    setRunId((n) => n + 1);
    onCreate();
  };

  return (
    <section className="card hero">
      <div className="hero__txt">
        <span className="tag">Beranda guru</span>
        <h1>Ubah bab jadi arena kelas</h1>
        <p>24 soal Bab 3 siap. Pilih mode, hubungkan smartboard, lalu mulai pertandingan.</p>
        <button className="btn btn--yellow" type="button" onClick={create}>
          Buat sesi game <Icon name="arrow" size={20} />
        </button>
        <div className="scores" aria-live="polite">
          {TEAMS.map((t, i) => (
            <span key={t.key} className={`score ${t.cls}`}>
              Tim {t.key} <b>{scores[i]}</b>
            </span>
          ))}
        </div>
      </div>

      <div className="board" aria-hidden="true">
        {cells.map((owner, i) => {
          const isStar = i === STAR;
          const cls = isStar ? "cell cell--star" : owner === -1 ? "cell" : `cell ${TEAMS[owner].cls}`;
          return (
            <div key={i} className={cls}>
              {isStar ? <Icon name="star" size={26} /> : LETTER_AT[i] !== undefined ? TEAMS[LETTER_AT[i]].key : null}
            </div>
          );
        })}
      </div>
    </section>
  );
}

function StatCard({ stat }) {
  return (
    <section className={`card stat tone-${stat.tone}`}>
      <span className="chip-ic">
        <Icon name={stat.icon} />
      </span>
      <div className="stat__body">
        <h2>{stat.title}</h2>
        <span className="muted">{stat.sub}</span>
        <div className="meter">
          <i style={{ width: `${stat.percent}%` }} />
        </div>
        <b className="stat__val">{stat.value}</b>
      </div>
    </section>
  );
}

function ModeCard({ mode, active, onToggle }) {
  return (
    <section className={`card mode tone-${mode.tone}`}>
      <span className="mode__code">{mode.code}</span>
      <div className="mode__body">
        <h2>{mode.title}</h2>
        <p className="muted">{mode.desc}</p>
        <button
          className={`btn btn--sm${active ? " btn--ghost" : ""}`}
          type="button"
          aria-pressed={active}
          onClick={onToggle}
        >
          {active ? "Terpakai ✓" : "Pakai"}
        </button>
      </div>
    </section>
  );
}

function QuestionRow({ q, onSave }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(q.text);

  const save = () => {
    const t = draft.trim();
    if (t) onSave(q.id, t);
    else setDraft(q.text);
    setEditing(false);
  };

  return (
    <li className="q">
      <span className={`lv lv-${q.level.toLowerCase()}`}>{q.level}</span>
      <div className="q__txt">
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
          <b>{q.text}</b>
        )}
        <span className="muted">{q.type}</span>
      </div>
      <span className="q__time">{q.seconds} dtk</span>
      <button
        className="btn btn--sm btn--ghost"
        type="button"
        onClick={() => (editing ? save() : (setDraft(q.text), setEditing(true)))}
      >
        {editing ? "Simpan" : "Edit"}
      </button>
    </li>
  );
}

function QuestionList() {
  const [questions, setQuestions] = useState(INITIAL_QUESTIONS);
  const [adding, setAdding] = useState(false);
  const [text, setText] = useState("");
  const [level, setLevel] = useState("C2");

  const add = () => {
    const t = text.trim();
    if (!t) return;
    setQuestions((qs) => [...qs, { id: Date.now(), level, text: t, type: "Pilihan ganda", seconds: 30 }]);
    setText("");
    setAdding(false);
  };

  const save = (id, t) => setQuestions((qs) => qs.map((q) => (q.id === id ? { ...q, text: t } : q)));

  return (
    <section className="card qs">
      <div className="qs__hd">
        <h2>Soal terbaru · Bab 3</h2>
        <button className="btn btn--sm" type="button" onClick={() => setAdding((v) => !v)}>
          {adding ? "Tutup" : "+ Tambah soal"}
        </button>
      </div>

      {adding && (
        <div className="add">
          <input
            className="input"
            placeholder="Tulis soal baru…"
            value={text}
            aria-label="Soal baru"
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && add()}
          />
          <select className="input input--sel" value={level} aria-label="Level" onChange={(e) => setLevel(e.target.value)}>
            {["C1", "C2", "C3", "C4", "C5", "C6"].map((l) => (
              <option key={l}>{l}</option>
            ))}
          </select>
          <button className="btn btn--sm btn--yellow" type="button" onClick={add}>
            Simpan
          </button>
        </div>
      )}

      <ul className="qlist">
        {questions.map((q) => (
          <QuestionRow key={q.id} q={q} onSave={save} />
        ))}
      </ul>
    </section>
  );
}

function ImportCard() {
  const [cancelled, setCancelled] = useState(false);
  return (
    <section className="card imp">
      <h2>Impor terakhir</h2>
      <div className="imp__row">
        <span className="csv">CSV</span>
        <div className="imp__info">
          <b>bank_soal_bab3_barisan_deret.csv</b>
          <span className="muted">{cancelled ? "Impor dibatalkan" : "65% · 13 dari 20 soal"}</span>
          <div className="meter meter--orange">
            <i style={{ width: cancelled ? "0%" : "65%" }} />
          </div>
        </div>
        <button className={`btn btn--sm${cancelled ? "" : " btn--red"}`} type="button" onClick={() => setCancelled((v) => !v)}>
          {cancelled ? "Impor ulang" : "Batal"}
        </button>
      </div>
    </section>
  );
}

function Notifications() {
  return (
    <section className="card">
      <h2>Notifikasi</h2>
      <ul className="plain">
        {NOTICES.map((n) => (
          <li className="row" key={n.id}>
            <span className={`chip-ic tone-${n.tone}`}>
              <Icon name={n.icon} />
            </span>
            <div>
              <b>{n.title}</b>
              <span className="muted">{n.detail}</span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function TipCard() {
  return (
    <section className="card tip">
      <h2>Tips hari ini</h2>
      <b>Campur level Bloom</b>
      <p>Siapkan 1 soal C4 tiap 3 soal C1–C2 supaya siswa tidak hanya adu cepat.</p>
    </section>
  );
}

function InviteRow({ invite }) {
  const [accepted, setAccepted] = useState(false);
  return (
    <li className="row">
      <span className={`chip-ic chip-ic--round tone-${invite.tone}`}>{invite.initials}</span>
      <div className="row__grow">
        <b>{invite.name}</b>
        <span className="muted">{invite.detail}</span>
      </div>
      <button className="btn btn--sm" type="button" disabled={accepted} onClick={() => setAccepted(true)}>
        {accepted ? "Diterima" : "Terima"}
      </button>
    </li>
  );
}

function Invites() {
  return (
    <section className="card">
      <h2>Ajakan berbagi soal</h2>
      <ul className="plain">
        {INVITES.map((inv) => (
          <InviteRow key={inv.id} invite={inv} />
        ))}
      </ul>
    </section>
  );
}

function Placeholder({ title, onBack }) {
  return (
    <section className="card empty">
      <h1>{title}</h1>
      <p className="muted">Halaman ini belum dibuat. Untuk sekarang, semua fitur ada di Beranda.</p>
      <button className="btn btn--yellow" type="button" onClick={onBack}>
        Kembali ke Beranda
      </button>
    </section>
  );
}

/* ---------- Halaman utama ---------- */
export default function App() {
  const { isDark, toggle } = useTheme();
  const [page, setPage] = useState(() => pageForPath(window.location.pathname));
  const [activeMode, setActiveMode] = useState(null);
  const [toast, setToast] = useState("");

  useEffect(() => {
    const syncPage = () => setPage(pageForPath(window.location.pathname));
    window.addEventListener("popstate", syncPage);
    return () => window.removeEventListener("popstate", syncPage);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(""), 2800);
    return () => window.clearTimeout(t);
  }, [toast]);

  const TEMPLATE_BY_MODE = { sc: "speed", tg: "territory" };

  const setPageAndUrl = (nextPage) => {
    const path = PATH_BY_PAGE[nextPage];
    if (path && path !== window.location.pathname) window.history.pushState({}, "", path);
    setPage(nextPage);
  };

  const openCreateSession = () => setPageAndUrl("buat-sesi");

  const handleLaunch = (s) => setToast(`Sesi dibuat · kode ${s.code} · ${s.template}`);

  const navigateFromSessions = (path) => {
    if (PAGE_BY_PATH[path]) {
      setPageAndUrl(PAGE_BY_PATH[path]);
      return;
    }
    window.history.pushState({}, "", path);
    window.dispatchEvent(new PopStateEvent("popstate"));
  };

  const navigateTab = (id) => setPageAndUrl(id);


  const current = NAV.find((n) => n.id === page);

  return (
    <div className="app app--sidebar-layout">
      <aside className="dashboard-sidebar">
        <a className="dashboard-brand" href="/guru" onClick={(event) => { event.preventDefault(); navigateTab("beranda"); }}>
          <span className="dashboard-brand__mark">D</span><span><b>DOLAN</b><small>PWA</small></span>
        </a>
        <button className="dashboard-logout" type="button" onClick={() => setToast("Fitur keluar akun belum dihubungkan.")}>↪ Keluar dari akun</button>
        <p className="dashboard-sidebar__label">MENU GURU</p>
        <nav className="dashboard-sidebar__nav" aria-label="Menu guru">
          {NAV.map((item) => (
            <button key={item.id} type="button" className={page === item.id ? "is-active" : ""} onClick={() => navigateTab(item.id)}>
              <span aria-hidden="true">{item.id === "beranda" ? "⌂" : item.id === "bank" ? "▤" : item.id === "sesi" ? "◉" : item.id === "kelas" ? "♧" : item.id === "laporan" ? "▥" : "⚙"}</span>{item.label}
            </button>
          ))}
        </nav>
        <button className="dashboard-sidebar__create" type="button" onClick={openCreateSession}>＋ Buat sesi game</button>
      </aside>

      <div className="dashboard-content">
      <Header page={page} setPage={setPage} isDark={isDark} toggleTheme={toggle} />

      <main className="main">
        {page === "buat-sesi" ? (
          <BuatSesi
            key={activeMode ?? "none"}
            initialTemplate={TEMPLATE_BY_MODE[activeMode] ?? "speed"}
            onBack={() => setPageAndUrl("bank")}
            onLaunch={handleLaunch}
          />
        ) : page === "bank" ? (
          <BankSoal onUseInSession={() => setPageAndUrl("buat-sesi")} onToast={setToast} />
        ) : page === "sesi" ? (
          <SesiGamePage navigate={navigateFromSessions} />
        ) : page === "kelas" ? (
          <KelasSiswaPage />
        ) : page !== "beranda" ? (
          <Placeholder title={current.label} onBack={() => setPageAndUrl("beranda")} />
        ) : (
          <div className="layout">
            <div className="col">
              <Hero onCreate={openCreateSession} />

              <div className="stats">
                {STATS.map((s) => (
                  <StatCard key={s.id} stat={s} />
                ))}
              </div>

              <div className="modes">
                {MODES.map((m) => (
                  <ModeCard
                    key={m.id}
                    mode={m}
                    active={activeMode === m.id}
                    onToggle={() => setActiveMode(activeMode === m.id ? null : m.id)}
                  />
                ))}
              </div>

              <QuestionList />
              <ImportCard />
            </div>

            <aside className="col">
              <Notifications />
              <TipCard />
              <Invites />
            </aside>
          </div>
        )}
      </main>

      <BottomNav page={page} setPage={navigateTab} />

      <div className={`toast${toast ? " is-on" : ""}`} role="status" aria-live="polite">
        {toast}
      </div>
      </div>
    </div>
  );
}
