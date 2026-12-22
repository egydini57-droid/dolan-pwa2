import { Navigate, Route, Routes } from "react-router-dom";
import GuruLayout from "./layouts/GuruLayout";
import ArenaLayout from "./layouts/ArenaLayout";
import LoginPage from "./pages/guru/LoginPage";
import BerandaPage from "./pages/guru/BerandaPage";
import BankSoalPage from "./pages/guru/BankSoalPage";
import FormSoalPage from "./pages/guru/FormSoalPage";
import SesiGamePage from "./pages/guru/SesiGamePage";
import FormSesiPage from "./pages/guru/FormSesiPage";
import KelasSiswaPage from "./pages/guru/KelasSiswaPage";
import LaporanPage from "./pages/guru/LaporanPage";
import PengaturanPage from "./pages/guru/PengaturanPage";
import ArenaLoginPage from "./pages/arena/ArenaLoginPage";
import ArenaBerandaPage from "./pages/arena/ArenaBerandaPage";
import SpeedClashPage from "./pages/arena/SpeedClashPage";
import RebutSawahPage from "./pages/arena/RebutSawahPage";
import StartupPage from "./pages/StartupPage";

export default function AppRouter() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/guru" element={<GuruLayout />}>
        <Route index element={<BerandaPage />} />
        <Route path="bank-soal" element={<BankSoalPage />} />
        <Route path="soal/baru" element={<FormSoalPage />} />
        <Route path="soal/:id/edit" element={<FormSoalPage />} />
        <Route path="sesi" element={<SesiGamePage />} />
        <Route path="sesi/baru" element={<FormSesiPage />} />
        <Route path="kelas" element={<KelasSiswaPage />} />
        <Route path="laporan" element={<LaporanPage />} />
        <Route path="pengaturan" element={<PengaturanPage />} />
      </Route>
      <Route path="/arena" element={<ArenaLayout />}>
        <Route index element={<ArenaLoginPage />} />
        <Route path="beranda" element={<ArenaBerandaPage />} />
        <Route path="speed/:kodeRoom" element={<SpeedClashPage />} />
        <Route path="sawah/:kodeRoom" element={<RebutSawahPage />} />
      </Route>
      <Route path="/" element={<StartupPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
