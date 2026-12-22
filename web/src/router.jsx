import { useEffect, useState } from 'react';
import AppRoot from './components/AppRoot';
import ArenaLayout from './layouts/ArenaLayout';
import LoginPage from './pages/guru/LoginPage';
import BerandaPage from './pages/guru/BerandaPage';
import BankSoalPage from './pages/guru/BankSoalPage';
import FormSoalPage from './pages/guru/FormSoalPage';
import SesiGamePage from './pages/guru/SesiGamePage';
import FormSesiPage from './pages/guru/FormSesiPage';
import KelasSiswaPage from './pages/guru/KelasSiswaPage';
import LaporanPage from './pages/guru/LaporanPage';
import PengaturanPage from './pages/guru/PengaturanPage';
import ArenaLoginPage from './pages/arena/ArenaLoginPage';
import ArenaBerandaPage from './pages/arena/ArenaBerandaPage';
import SpeedClashPage from './pages/arena/SpeedClashPage';
import RebutSawahPage from './pages/arena/RebutSawahPage';
import './router.css';

const routes = {
  '/login': <LoginPage />,
  '/guru': <AppRoot />,
  '/guru/beranda': <BerandaPage />,
  '/guru/bank-soal': <BankSoalPage />,
  '/guru/soal/baru': <FormSoalPage />,
  '/guru/sesi': <SesiGamePage />,
  '/guru/sesi/baru': <FormSesiPage />,
  '/guru/kelas': <KelasSiswaPage />,
  '/guru/laporan': <LaporanPage />,
  '/guru/pengaturan': <PengaturanPage />,
  '/arena': <ArenaLoginPage />,
  '/arena/beranda': <ArenaBerandaPage />,
};

function resolve(path) {
  if (path.startsWith('/arena/speed/')) return <SpeedClashPage />;
  if (path.startsWith('/arena/sawah/')) return <RebutSawahPage />;
  if (path.startsWith('/guru/soal/') && path.endsWith('/edit')) return <FormSoalPage />;
  return routes[path] ?? <AppRoot />;
}

export default function Router() {
  const [path, setPath] = useState(window.location.pathname);

  useEffect(() => {
    const onPopState = () => setPath(window.location.pathname);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = (to) => {
    if (to === path) return;
    window.history.pushState({}, '', to);
    setPath(to);
    window.scrollTo(0, 0);
  };

  if (path.startsWith('/guru')) return <AppRoot />;

  const page = resolve(path);
  if (path.startsWith('/arena')) return <ArenaLayout navigate={navigate}>{page}</ArenaLayout>;
  return page;
}
