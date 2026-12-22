import { useNavigate } from 'react-router-dom';
import { SessionsPage } from './ManagementPages.jsx';
import useToastMessage from '../../components/guru/ToastMessage.jsx';
import useSesi from '../../hooks/useSesi.js';

export default function SesiGamePage() {
  const navigate = useNavigate();
  const [showToast, toast] = useToastMessage();
  const { sesi } = useSesi();
  const rows = sesi.map((item) => ({ code: item.kodeRoom, kelas: item.kelas, bab: item.nama, template: item.template === 'rebut_sawah' ? 'Rebut Sawah' : 'Speed Clash', status: item.status === 'berlangsung' ? 'Berlangsung' : item.status === 'selesai' ? 'Selesai' : 'Terjadwal', waktu: item.mulaiAt || item.jadwal || 'Terbaru', peserta: Number(item.peserta) || 0, rata: 0 }));
  return <main className="main"><SessionsPage sessions={rows} onCreate={() => navigate('/guru/sesi/baru')} onToast={showToast} />{toast}</main>;
}
