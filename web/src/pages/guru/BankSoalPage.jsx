import BankSoal from '../../components/BankSoal';

export default function BankSoalPage({ navigate }) {
  return <BankSoal onUseInSession={() => navigate?.('/guru/sesi/baru')} onToast={() => {}} />;
}
