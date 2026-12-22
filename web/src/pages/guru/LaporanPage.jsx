import { ReportsPage } from './ManagementPages.jsx';
import useToastMessage from '../../components/guru/ToastMessage.jsx';

export default function LaporanPage() {
  const [showToast, toast] = useToastMessage();
  return <main className="main"><ReportsPage onToast={showToast} />{toast}</main>;
}
