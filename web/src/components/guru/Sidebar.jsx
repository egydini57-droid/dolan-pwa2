import { NavLink } from 'react-router-dom';

const links = [
  ['/guru', '⌂', 'Beranda'], ['/guru/bank-soal', '▤', 'Bank soal'], ['/guru/sesi', '◉', 'Sesi game'],
  ['/guru/kelas', '♧', 'Kelas & siswa'], ['/guru/laporan', '▥', 'Laporan'], ['/guru/pengaturan', '⚙', 'Pengaturan'],
];

export default function Sidebar({ onLogout }) {
  return <aside className="guru-sidebar">
    <NavLink className="guru-brand" to="/guru"><span className="brand__mark">D</span><span>DOLAN <small>PWA</small></span></NavLink>
    <button className="guru-sidebar__login" type="button" onClick={onLogout}>↪ Keluar dari akun</button>
    <span className="guru-sidebar__caption">MENU GURU</span>
    <nav aria-label="Navigasi dashboard guru">
      {links.map(([to, icon, label], index) => <NavLink key={to} end={index === 0} to={to} className={({ isActive }) => `guru-sidebar__link${isActive ? ' is-active' : ''}`}><span aria-hidden="true">{icon}</span><b>{label}</b></NavLink>)}
    </nav>
    <NavLink className="guru-sidebar__create" to="/guru/sesi/baru">＋ Buat sesi game</NavLink>
    <a className="guru-sidebar__arena" href="/arena">▣ Buka smartboard</a>
  </aside>;
}
