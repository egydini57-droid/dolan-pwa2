import { useNavigate } from 'react-router-dom';
import BankSoal from '../../components/BankSoal.jsx';
import useToastMessage from '../../components/guru/ToastMessage.jsx';

export default function BankSoalPage() {
  const navigate = useNavigate();
  const [showToast, toast] = useToastMessage();
  return <main className="main"><BankSoal onUseInSession={() => navigate('/guru/sesi/baru')} onToast={showToast} />{toast}</main>;
}
