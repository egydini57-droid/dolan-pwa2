export const dummyKuis = [
  { id: 1, judul: 'Barisan dan deret', mapel: 'Matematika', bab: 'Bab 3', kelasSasaran: 'XI IPA 2', status: 'siap', jumlahSoal: 2 },
  { id: 2, judul: 'Fungsi', mapel: 'Matematika', bab: 'Bab 2', kelasSasaran: 'XI IPA 2', status: 'siap', jumlahSoal: 3 },
  { id: 3, judul: 'Eksponen dan logaritma', mapel: 'Matematika', bab: 'Bab 1', kelasSasaran: 'X IPA 1', status: 'draf', jumlahSoal: 2 },
];

export const dummyKelas = [
  { id: 1, nama: 'XI IPA 2', tahunAjaran: '2026/2027', kodeGabung: 'KLS-7Q2', jumlahSiswa: 10 },
  { id: 2, nama: 'X IPA 1', tahunAjaran: '2026/2027', kodeGabung: 'KLS-8P4', jumlahSiswa: 10 },
];

export const dummySiswa = [
  { id: 1, kelasId: 1, nama: 'Alya Putri', nis: '20261001', tim: 'A' }, { id: 2, kelasId: 1, nama: 'Bima Pratama', nis: '20261002', tim: 'B' },
  { id: 3, kelasId: 1, nama: 'Citra Maharani', nis: '20261003', tim: 'C' }, { id: 4, kelasId: 1, nama: 'Daffa Ramadhan', nis: '20261004', tim: 'D' },
  { id: 5, kelasId: 1, nama: 'Eka Wulandari', nis: '20261005', tim: 'A' }, { id: 6, kelasId: 1, nama: 'Farhan Akbar', nis: '20261006', tim: 'B' },
  { id: 7, kelasId: 1, nama: 'Gita Lestari', nis: '20261007', tim: 'C' }, { id: 8, kelasId: 1, nama: 'Hanif Maulana', nis: '20261008', tim: 'D' },
  { id: 9, kelasId: 1, nama: 'Intan Permata', nis: '20261009', tim: 'A' }, { id: 10, kelasId: 1, nama: 'Jihan Safitri', nis: '20261010', tim: 'B' },
  { id: 11, kelasId: 2, nama: 'Kirana Ayu', nis: '20262001', tim: 'C' }, { id: 12, kelasId: 2, nama: 'Lukman Hakim', nis: '20262002', tim: 'D' },
  { id: 13, kelasId: 2, nama: 'Maya Salsabila', nis: '20262003', tim: 'A' }, { id: 14, kelasId: 2, nama: 'Naufal Rizki', nis: '20262004', tim: 'B' },
  { id: 15, kelasId: 2, nama: 'Oki Setiawan', nis: '20262005', tim: 'C' }, { id: 16, kelasId: 2, nama: 'Putri Amelia', nis: '20262006', tim: 'D' },
  { id: 17, kelasId: 2, nama: 'Qori Ananda', nis: '20262007', tim: 'A' }, { id: 18, kelasId: 2, nama: 'Rafi Firmansyah', nis: '20262008', tim: 'B' },
  { id: 19, kelasId: 2, nama: 'Salsa Nabila', nis: '20262009', tim: 'C' }, { id: 20, kelasId: 2, nama: 'Tio Prakoso', nis: '20262010', tim: 'D' },
];

export const dummySesi = [
  { id: 1, nama: 'Latihan Barisan', template: 'speed_clash', mode: 'latihan', kodeRoom: '482193', status: 'terjadwal', kelasId: 1, kelas: 'XI IPA 2', peserta: 10 },
  { id: 2, nama: 'Arena Fungsi', template: 'rebut_sawah', mode: 'arena', kodeRoom: '731604', status: 'draf', kelasId: 1, kelas: 'XI IPA 2', peserta: 0 },
  { id: 3, nama: 'Eksponen Seru', template: 'speed_clash', mode: 'latihan', kodeRoom: '261845', status: 'selesai', kelasId: 2, kelas: 'X IPA 1', peserta: 10 },
];

export const dummyLaporan = {
  akurasiBloom: [
    { bloom: 'C1', persenBenar: 88 }, { bloom: 'C2', persenBenar: 82 }, { bloom: 'C3', persenBenar: 74 },
    { bloom: 'C4', persenBenar: 68 }, { bloom: 'C5', persenBenar: 79 }, { bloom: 'C6', persenBenar: 71 },
  ],
};

export const dummySoal = [
  { id: 1, kuisId: 1, tipe: 'pilihan_ganda', teks: 'Suku ke-5 barisan 3, 7, 11, ... adalah?', bloom: 'C2', durasiDetik: 20, opsi: [{ huruf: 'A', teks: '19', kunci: true }, { huruf: 'B', teks: '20' }, { huruf: 'C', teks: '21' }, { huruf: 'D', teks: '23' }] },
  { id: 2, kuisId: 1, tipe: 'pilihan_ganda', teks: 'Jumlah 10 suku pertama deret 2 + 4 + 6 + ... adalah?', bloom: 'C3', durasiDetik: 30, opsi: [{ huruf: 'A', teks: '100' }, { huruf: 'B', teks: '110', kunci: true }, { huruf: 'C', teks: '120' }, { huruf: 'D', teks: '200' }] },
];
