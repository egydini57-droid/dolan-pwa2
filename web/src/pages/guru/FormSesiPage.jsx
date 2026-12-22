import BuatSesi from '../../components/BuatSesi';

export default function FormSesiPage({ navigate }) {
  return (
    <BuatSesi
      onBack={() => navigate?.('/guru/bank-soal')}
      onLaunch={(sesi) => navigate?.(`/arena/speed/${sesi.code}`)}
    />
  );
}
