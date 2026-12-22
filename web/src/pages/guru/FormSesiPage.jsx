import { useNavigate } from 'react-router-dom';
import BuatSesi from '../../components/BuatSesi.jsx';
import useToastMessage from '../../components/guru/ToastMessage.jsx';
import { ambilKelas, ambilKuis, buatSesi } from '../../services/api.js';

export default function FormSesiPage() {
  const navigate = useNavigate();
  const [showToast, toast] = useToastMessage();
  const create = async (selection) => {
    try {
      const [classes, quizzes] = await Promise.all([ambilKelas(), ambilKuis()]);
      const kelas = classes.find((item) => item.nama === selection.kelas);
      if (!kelas) throw new Error(`Kelas ${selection.kelas} belum tersedia. Buat kelas tersebut terlebih dahulu.`);
      const quiz = quizzes.find((item) => item.status === 'siap' && item.bab === selection.babShort && (!item.kelasSasaran || item.kelasSasaran === selection.kelas));
      if (!quiz) throw new Error(`Belum ada kuis siap untuk ${selection.babShort} di ${selection.kelas}.`);
      const session = await buatSesi({ nama: selection.bab, kelasId: kelas.id, kuisId: quiz.id, template: selection.template === 'Rebut Sawah' || selection.template === 'Territory Grid' ? 'rebut_sawah' : 'speed_clash', mode: selection.mode.toLowerCase() === 'arena' ? 'arena' : 'latihan' });
      showToast(`Sesi berhasil dibuat · kode ${session.kodeRoom}`);
      return { ...selection, code: session.kodeRoom, kodeRoom: session.kodeRoom };
    } catch (error) {
      showToast(error.message || 'Sesi gagal dibuat');
      return null;
    }
  };
  return <main className="main"><BuatSesi initialTemplate="speed" onBack={() => navigate('/guru/sesi')} onLaunch={create} />{toast}</main>;
}
