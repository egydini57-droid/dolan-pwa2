import { dummyKelas, dummyKuis, dummyLaporan, dummySesi, dummySoal, dummySiswa } from '../data/dummy.js';

const BASE = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/$/, '');
// Aktifkan hanya saat mengerjakan template UI. Nilai bawaan memakai backend lokal.
export const PAKAI_DUMMY = import.meta.env.VITE_PAKAI_DUMMY === 'true';
export const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || BASE;

function respons(data, pesan = 'Berhasil') {
  return { data, pesan };
}

function panggilDummy(url, opsi = {}) {
  const [path, query = ''] = url.split('?');
  const method = (opsi.method || 'GET').toUpperCase();
  const body = opsi.body ? JSON.parse(opsi.body) : {};

  if (path === '/auth/login' && method === 'POST') {
    return respons({ token: 'dolan-template-token', guru: { id: 1, nama: 'Guru Demo', email: body.email || 'guru@dolanpwa.test', sekolah: 'SMA Nusantara' } }, 'Login berhasil');
  }
  if (path === '/kuis' && method === 'GET') return respons(dummyKuis, 'Daftar kuis');
  if (path === '/kuis' && method === 'POST') {
    const item = { id: Date.now(), status: 'draf', jumlahSoal: 0, ...body };
    dummyKuis.unshift(item);
    return respons(item, 'Kuis dibuat');
  }
  const kuisMatch = path.match(/^\/kuis\/(\d+)$/);
  if (kuisMatch && method === 'PUT') {
    const index = dummyKuis.findIndex((item) => item.id === Number(kuisMatch[1]));
    if (index < 0) throw new Error('Kuis tidak ditemukan');
    dummyKuis[index] = { ...dummyKuis[index], ...body };
    return respons(dummyKuis[index], 'Kuis diperbarui');
  }
  if (kuisMatch && method === 'DELETE') {
    const index = dummyKuis.findIndex((item) => item.id === Number(kuisMatch[1]));
    if (index < 0) throw new Error('Kuis tidak ditemukan');
    const [deleted] = dummyKuis.splice(index, 1);
    return respons({ id: deleted.id }, 'Kuis dihapus');
  }
  if (kuisMatch && method === 'GET') {
    const kuis = dummyKuis.find((item) => item.id === Number(kuisMatch[1]));
    if (!kuis) throw new Error('Kuis tidak ditemukan');
    return respons({ ...kuis, soal: dummySoal.filter((item) => item.kuisId === kuis.id) }, 'Detail kuis');
  }
  if (path === '/soal' && method === 'POST') {
    if (!Array.isArray(body.opsi) || body.opsi.filter((option) => option.kunci).length !== 1) throw new Error('Pilih tepat satu jawaban benar');
    const soal = { id: Date.now(), bloom: 'C2', durasiDetik: 20, ...body };
    soal.opsi = soal.opsi.map((option) => ({ id: Date.now() + Math.random(), ...option }));
    dummySoal.push(soal);
    const kuis = dummyKuis.find((item) => item.id === Number(soal.kuisId));
    if (kuis) kuis.jumlahSoal += 1;
    return respons(soal, 'Soal tersimpan');
  }
  const soalMatch = path.match(/^\/soal\/(\d+)$/);
  if (soalMatch && method === 'PUT') {
    if (!Array.isArray(body.opsi) || body.opsi.filter((option) => option.kunci).length !== 1) throw new Error('Pilih tepat satu jawaban benar');
    const index = dummySoal.findIndex((item) => item.id === Number(soalMatch[1]));
    if (index < 0) throw new Error('Soal tidak ditemukan');
    dummySoal[index] = { ...dummySoal[index], ...body, opsi: body.opsi.map((option) => ({ id: Date.now() + Math.random(), ...option })) };
    return respons(dummySoal[index], 'Soal diperbarui');
  }
  if (path === '/kelas' && method === 'GET') return respons(dummyKelas, 'Daftar kelas');
  if (path === '/kelas' && method === 'POST') {
    const item = { id: Date.now(), tahunAjaran: '2026/2027', kodeGabung: 'KLS-DEMO', jumlahSiswa: 0, ...body };
    dummyKelas.unshift(item);
    return respons(item, 'Kelas berhasil dibuat');
  }
  const siswaMatch = path.match(/^\/kelas\/(\d+)\/siswa$/);
  if (siswaMatch && method === 'GET') return respons(dummySiswa.filter((item) => item.kelasId === Number(siswaMatch[1])), 'Daftar siswa');
  if (siswaMatch && method === 'POST') {
    const item = { id: Date.now(), kelasId: Number(siswaMatch[1]), tim: 'A', ...body };
    dummySiswa.push(item);
    const kelas = dummyKelas.find((entry) => entry.id === item.kelasId);
    if (kelas) kelas.jumlahSiswa += 1;
    return respons(item, 'Siswa ditambahkan');
  }
  if (path === '/sesi' && method === 'GET') {
    const status = new URLSearchParams(query).get('status');
    return respons(status ? dummySesi.filter((item) => item.status === status) : dummySesi, 'Daftar sesi');
  }
  if (path === '/sesi' && method === 'POST') {
    const kelas = dummyKelas.find((item) => item.id === Number(body.kelasId));
    if (!kelas) throw new Error('Kelas tidak ditemukan');
    const item = { id: Date.now(), kodeRoom: String(Math.floor(100000 + Math.random() * 900000)), status: 'terjadwal', peserta: 0, kelas: kelas.nama, ...body };
    dummySesi.unshift(item);
    return respons(item, 'Sesi berhasil dibuat');
  }
  const laporanMatch = path.match(/^\/laporan\/kelas\/(\d+)$/);
  if (laporanMatch && method === 'GET') return respons(dummyLaporan, 'Laporan kelas');
  throw new Error('Endpoint dummy belum tersedia');
}

async function panggil(url, opsi = {}) {
  if (PAKAI_DUMMY) {
    const mock = panggilDummy(url, opsi);
    return mock.data;
  }

  const token = localStorage.getItem('dolan-token') || localStorage.getItem('token');
  const res = await fetch(`${BASE}/api${url}`, {
    ...opsi,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...opsi.headers,
    },
  });
  const json = await res.json().catch(() => ({ data: null, pesan: 'Respons API tidak dapat dibaca' }));
  if (!res.ok) throw new Error(json.pesan || 'Permintaan gagal');
  return json.data;
}

export function api(path, options = {}) { return panggil(path, options); }
export function loginGuru(credentials) { return panggil('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }); }
export function ambilSesi(status) { return panggil(`/sesi${status ? `?status=${encodeURIComponent(status)}` : ''}`); }
export function buatSesi(data) { return panggil('/sesi', { method: 'POST', body: JSON.stringify(data) }); }
export function ambilKelas() { return panggil('/kelas'); }
export function ambilSiswa(kelasId) { return panggil(`/kelas/${kelasId}/siswa`); }
export function tambahSiswa(kelasId, data) { return panggil(`/kelas/${kelasId}/siswa`, { method: 'POST', body: JSON.stringify(data) }); }
export function ambilKuis() { return panggil('/kuis'); }
export const ambilDaftarKuis = ambilKuis;
export function ambilDetailKuis(id) { return panggil(`/kuis/${id}`); }
export function buatKuis(data) { return panggil('/kuis', { method: 'POST', body: JSON.stringify(data) }); }
export function ubahKuis(id, data) { return panggil(`/kuis/${id}`, { method: 'PUT', body: JSON.stringify(data) }); }
export function hapusKuis(id) { return panggil(`/kuis/${id}`, { method: 'DELETE' }); }
export function simpanSoal(soal) { return panggil('/soal', { method: 'POST', body: JSON.stringify(soal) }); }
export function ubahSoal(id, soal) { return panggil(`/soal/${id}`, { method: 'PUT', body: JSON.stringify(soal) }); }
export function ambilLaporan(kelasId) { return panggil(`/laporan/kelas/${kelasId}`); }
