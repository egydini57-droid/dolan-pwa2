import { useEffect, useState } from "react";
import "./App.css";
const NAV = [
    { label: "Beranda", href: "#beranda", icon: <path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/> },
    { label: "Soal", href: "#bank", active: true, icon: <path d="M4 5h16M4 12h16M4 19h10"/> },
    {
        label: "Game",
        href: "#sesi",
        icon: (<>
        <rect x="2" y="7" width="20" height="11" rx="5"/>
        <path d="M7 12.5h4M9 10.5v4"/>
      </>),
    },
    {
        label: "Kelas",
        href: "#kelas",
        icon: (<>
        <circle cx="9" cy="8" r="3.5"/>
        <path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6"/>
      </>),
    },
    { label: "Laporan", href: "#laporan", icon: <path d="M5 20V10M12 20V4M19 20v-7"/> },
    {
        label: "Atur",
        href: "#pengaturan",
        icon: (<>
        <circle cx="12" cy="12" r="3"/>
        <path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>
      </>),
    },
];
const STATS = [
    { label: "Total soal · Bab 3 Barisan dan deret", value: "24", unit: "soal", percent: 100, color: "var(--vio)" },
    { label: "Sudah direview · siap dipakai di game", value: "18", unit: "dari 24", percent: 75, color: "var(--cyn)" },
    { label: "Soal HOTS · level C4–C6", value: "25", unit: "%", percent: 25, color: "var(--mag)" },
];
const LEADERBOARD = [
    { name: "XI IPA 2", points: "1.240" },
    { name: "X MIPA 1", points: "1.105" },
    { name: "XI IPS 1", points: "980" },
    { name: "XII IPA 3", points: "870" },
];
const QUESTIONS = [
    { id: 1, level: "C2", text: "Suku ke-5 barisan aritmetika 3, 7, 11, … adalah?", type: "Pilihan ganda", seconds: 20, color: "var(--lem)" },
    { id: 2, level: "C3", text: "Jumlah 10 suku pertama deret 2 + 4 + 6 + … adalah?", type: "Pilihan ganda", seconds: 30, color: "var(--cyn)" },
    {
        id: 3,
        level: "C4",
        text: "Tabungan naik Rp5.000 per minggu dari Rp20.000. Kapan mencapai Rp100.000?",
        type: "Isian singkat",
        seconds: 45,
        color: "var(--mag)",
        light: true,
    },
];
const NOTICES = [
    { id: 1, title: "Sesi selesai", detail: "Speed Clash · XI IPA 2", icon: "✓", color: "var(--cyn)" },
    { id: 2, title: "6 soal perlu review", detail: "Hasil impor CSV Bab 3", icon: "!", color: "var(--ora)" },
    { id: 3, title: "Smartboard terhubung", detail: "Ruang XI IPA 2", icon: "▭", color: "var(--lem)" },
];
const INVITES = [
    { id: 1, initials: "GM", name: "[Guru Matematika]", detail: "Membagikan 30 soal Bab 2 Fungsi", color: "var(--mag)", light: true },
    { id: 2, initials: "GF", name: "[Guru Fisika]", detail: "Mengajak menyusun soal lintas mapel", color: "var(--cyn)" },
];
/* ---------- Papan Territory Grid (hero) ---------- */
const GRID_SIZE = 25;
const TEAMS = [
    { name: "Tim A", cls: "a", color: "var(--mag)" },
    { name: "Tim B", cls: "b", color: "var(--lem)" },
    { name: "Tim C", cls: "d", color: "var(--cyn)" },
];
const emptyGrid = () => Array(GRID_SIZE).fill(-1);
function useTerritoryGame(runId) {
    const [cells, setCells] = useState(emptyGrid);
    useEffect(() => {
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (reduce) {
            const next = emptyGrid();
            for (let i = 0; i < 14; i++)
                next[Math.floor(Math.random() * GRID_SIZE)] = Math.floor(Math.random() * 3);
            setCells(next);
            return;
        }
        setCells(emptyGrid());
        const timer = window.setInterval(() => {
            setCells((prev) => {
                const free = prev.flatMap((v, i) => (v === -1 ? [i] : []));
                if (free.length === 0)
                    return emptyGrid();
                const pick = free[Math.floor(Math.random() * free.length)];
                const next = [...prev];
                next[pick] = Math.floor(Math.random() * 3);
                return next;
            });
        }, 650);
        return () => window.clearInterval(timer);
    }, [runId]);
    const scores = TEAMS.map((_, t) => cells.filter((c) => c === t).length * 10);
    return { cells, scores };
}
/* ---------- Tema terang / gelap ---------- */
function useTheme() {
    const [override, setOverride] = useState(null);
    const systemDark = typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches;
    const isDark = override ? override === "dark" : systemDark;
    useEffect(() => {
        if (override)
            document.documentElement.dataset.theme = override;
    }, [override]);
    return { isDark, toggle: () => setOverride(isDark ? "light" : "dark") };
}
/* ---------- Komponen kecil ---------- */
function Rail() {
    return (<nav className="rail" aria-label="Menu utama">
      <div className="logo">AK</div>
      {NAV.map((item) => (<a key={item.label} href={item.href} className={item.active ? "on" : undefined} aria-current={item.active ? "page" : undefined}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            {item.icon}
          </svg>
          {item.label}
        </a>))}
    </nav>);
}
function Hero() {
    const [runId, setRunId] = useState(0);
    const { cells, scores } = useTerritoryGame(runId);
    return (<section className="box hero">
      <div>
        <h1>Jadikan Bab 3 arena yang bikin kelas rebutan jawab</h1>
        <p>24 soal siap. Pilih mode, hubungkan smartboard, dan mulai pertandingan.</p>
        <button className="go" type="button" onClick={() => setRunId((n) => n + 1)}>
          Buat sesi game <span aria-hidden="true">▶</span>
        </button>
        <div className="score" aria-live="polite">
          {TEAMS.map((team, i) => (<span key={team.name}>
              <i style={{ background: team.color }}/>
              {team.name} <b>{scores[i]}</b>
            </span>))}
        </div>
      </div>
      <div className="grid" aria-hidden="true">
        {cells.map((owner, i) => (<div key={i} className={owner === -1 ? "c" : `c ${TEAMS[owner].cls}`}/>))}
      </div>
    </section>);
}
function Leaderboard() {
    return (<section className="box lead">
      <h2>Papan skor minggu ini</h2>
      <ol className="lb">
        {LEADERBOARD.map((row, i) => (<li key={row.name}>
            <span className="rk">{i + 1}</span>
            <b>{row.name}</b>
            <em>{row.points}</em>
          </li>))}
      </ol>
    </section>);
}
function StatCard({ stat }) {
    return (<section className="box stat">
      <div className="sub">{stat.label}</div>
      <div className="n">
        {stat.value} <small>{stat.unit}</small>
      </div>
      <div className="meter">
        <b style={{ width: `${stat.percent}%`, background: stat.color }}/>
      </div>
    </section>);
}
function ModeCard({ code, title, description, variant }) {
    const [used, setUsed] = useState(false);
    return (<section className={`box mode ${variant}`}>
      <span className="big">{code}</span>
      <div>
        <h3>{title}</h3>
        <p>{description}</p>
      </div>
      <button className={`use${used ? " on" : ""}`} type="button" onClick={() => setUsed((v) => !v)}>
        {used ? "Terpakai" : "Pakai"}
      </button>
    </section>);
}
function QuestionList() {
    return (<section className="box qs">
      <div className="hd">
        <h2>Soal terbaru · Bab 3</h2>
        <button className="add" type="button">
          + Tambah soal
        </button>
      </div>
      {QUESTIONS.map((q) => {
            const badge = { background: q.color, color: q.light ? "#fff" : undefined };
            return (<div className="q" key={q.id}>
            <span className="lv" style={badge}>
              {q.level}
            </span>
            <div>
              <b>{q.text}</b>
              <span className="sub">{q.type}</span>
            </div>
            <span className="tm">{q.seconds} dtk</span>
            <button className="ed" type="button">
              Edit
            </button>
          </div>);
        })}
    </section>);
}
function ImportCard() {
    const [cancelled, setCancelled] = useState(false);
    return (<section className="box imp">
      <h2>Impor terakhir</h2>
      <div className="f">
        <b>bank_soal_bab3_barisan_deret.csv</b>
        <span className="sub">{cancelled ? "Impor dibatalkan" : "13 dari 20 soal"}</span>
      </div>
      <div className="meter">
        <b style={{ width: cancelled ? "0%" : "65%", background: "var(--ora)", transition: "width .4s" }}/>
      </div>
      <button className="stop" type="button" onClick={() => setCancelled((v) => !v)}>
        {cancelled ? "Impor ulang" : "Batalkan impor"}
      </button>
    </section>);
}
function Notifications() {
    return (<section className="box">
      <h2>Notifikasi</h2>
      {NOTICES.map((n) => (<div className="n-row" key={n.id}>
          <span className="ic" style={{ background: n.color }}>
            {n.icon}
          </span>
          <div>
            <b>{n.title}</b>
            <span className="sub">{n.detail}</span>
          </div>
        </div>))}
    </section>);
}
function TipCard() {
    return (<section className="box tip">
      <h2>Tips hari ini</h2>
      <b>Campur level Bloom</b>
      <div className="sub">Siapkan 1 soal C4 tiap 3 soal C1–C2 supaya siswa tidak hanya adu cepat.</div>
    </section>);
}
function InviteRow({ invite }) {
    const [accepted, setAccepted] = useState(false);
    return (<div className="share">
      <span className="ic" style={{ background: invite.color, color: invite.light ? "#fff" : undefined }}>
        {invite.initials}
      </span>
      <div>
        <b>{invite.name}</b>
        <span className="sub">{invite.detail}</span>
      </div>
      <button className="acc" type="button" disabled={accepted} onClick={() => setAccepted(true)}>
        {accepted ? "Diterima" : "Terima"}
      </button>
    </div>);
}
function Invites() {
    return (<section className="box">
      <h2>Ajakan berbagi soal</h2>
      {INVITES.map((inv) => (<InviteRow key={inv.id} invite={inv}/>))}
    </section>);
}
/* ---------- Halaman utama ---------- */
export default function App() {
    const { isDark, toggle } = useTheme();
    return (<div className="shell">
      <Rail />

      <div>
        <header className="bar">
          <div className="hi">
            Selamat datang kembali, <b>[Nama Guru]</b>
          </div>
          <div className="who">
            <button className="chip" type="button" onClick={toggle}>
              {isDark ? "Mode terang" : "Mode gelap"}
            </button>
            <span className="chip">Matematika · SMA</span>
            <div className="av">RZ</div>
          </div>
        </header>

        <div className="bento">
          <Hero />
          <Leaderboard />

          {STATS.map((s) => (<StatCard key={s.label} stat={s}/>))}

          <ModeCard variant="sc" code="SC" title="Speed Clash" description="Adu cepat menjawab benar. Cocok untuk pemanasan."/>
          <ModeCard variant="tg" code="TG" title="Territory Grid" description="Tim merebut petak. Petak sulit bernilai lebih tinggi."/>

          <QuestionList />

          <aside className="side">
            <ImportCard />
            <Notifications />
            <TipCard />
            <Invites />
          </aside>
        </div>
      </div>
    </div>);
}