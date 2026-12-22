import { useState } from 'react';
import { SettingsPage } from './ManagementPages.jsx';
import useToastMessage from '../../components/guru/ToastMessage.jsx';

const defaultProfile = { name: 'Nama Guru', school: 'SMA Negeri 1', email: 'guru@sekolah.sch.id', photo: '' };

export default function PengaturanPage() {
  const [showToast, toast] = useToastMessage();
  const [profile, setProfile] = useState(() => {
    try { return { ...defaultProfile, ...JSON.parse(localStorage.getItem('dolan-teacher-profile') || '{}'), ...JSON.parse(localStorage.getItem('dolan-guru') || '{}') }; }
    catch { return defaultProfile; }
  });
  const update = (next) => { setProfile(next); localStorage.setItem('dolan-teacher-profile', JSON.stringify(next)); };
  return <main className="main"><SettingsPage profile={profile} onProfileChange={update} onToast={showToast} />{toast}</main>;
}
