const links = [
  ['/guru/beranda', 'Beranda'], ['/guru/bank-soal', 'Bank soal'], ['/guru/sesi', 'Sesi game'],
  ['/guru/kelas', 'Kelas & siswa'], ['/guru/laporan', 'Laporan'], ['/guru/pengaturan', 'Pengaturan'],
];

export default function GuruLayout({ children, navigate }) {
  return (
    <div className="guru-shell">
      <header className="guru-shell__header">
        <a href="/guru" onClick={(e) => { e.preventDefault(); navigate('/guru'); }}>DOLAN · Guru</a>
        <nav aria-label="Navigasi guru">
          {links.map(([href, label]) => <a key={href} href={href} onClick={(e) => { e.preventDefault(); navigate(href); }}>{label}</a>)}
        </nav>
      </header>
      <main className="guru-shell__content">{children}</main>
    </div>
  );
}
