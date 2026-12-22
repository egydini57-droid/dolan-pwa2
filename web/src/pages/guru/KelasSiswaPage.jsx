import { ClassesPage } from './ManagementPages.jsx';
import useToastMessage from '../../components/guru/ToastMessage.jsx';

export default function KelasSiswaPage() {
  const [showToast, toast] = useToastMessage();
  return <main className="main"><ClassesPage onToast={showToast} />{toast}</main>;
}
