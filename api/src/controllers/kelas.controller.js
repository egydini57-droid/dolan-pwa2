import * as Kelas from '../models/kelas.model.js';

export async function daftar(req, res) { res.json({ data: await Kelas.daftar(req.guru.id), pesan: 'Daftar kelas' }); }
export async function buat(req, res) {
  const nama = String(req.body.nama || '').trim();
  if (!nama) return res.status(400).json({ data: null, pesan: 'Nama kelas wajib diisi' });
  const data = await Kelas.buat(req.guru.id, nama, req.body.tahunAjaran || '2026/2027');
  res.status(201).json({ data, pesan: 'Kelas berhasil dibuat' });
}
export async function ubah(req, res) {
  const nama = String(req.body.nama || '').trim();
  if (!nama) return res.status(400).json({ data: null, pesan: 'Nama kelas wajib diisi' });
  const tahunAjaran = req.body.tahunAjaran || '2026/2027';
  if (!await Kelas.ubah(req.params.id, req.guru.id, nama, tahunAjaran)) return res.status(404).json({ data: null, pesan: 'Kelas tidak ditemukan' });
  res.json({ data: { id: Number(req.params.id), nama, tahunAjaran }, pesan: 'Kelas diperbarui' });
}
export async function hapus(req, res) {
  if (!await Kelas.hapus(req.params.id, req.guru.id)) return res.status(404).json({ data: null, pesan: 'Kelas tidak ditemukan' });
  res.json({ data: { id: Number(req.params.id) }, pesan: 'Kelas dihapus' });
}
export async function daftarSiswa(req, res) {
  if (!await Kelas.milikGuru(req.params.id, req.guru.id)) return res.status(404).json({ data: null, pesan: 'Kelas tidak ditemukan' });
  res.json({ data: await Kelas.siswa(req.params.id), pesan: 'Daftar siswa' });
}
export async function tambahSiswa(req, res) {
  if (!await Kelas.milikGuru(req.params.id, req.guru.id)) return res.status(404).json({ data: null, pesan: 'Kelas tidak ditemukan' });
  const nama = String(req.body.nama || '').trim(); const nis = String(req.body.nis || '').trim();
  if (!nama || !nis) return res.status(400).json({ data: null, pesan: 'Nama dan NIS wajib diisi' });
  const data = await Kelas.tambahSiswa(req.params.id, { nama, nis, tim: ['A','B','C','D'].includes(req.body.tim) ? req.body.tim : 'A' });
  res.status(201).json({ data, pesan: 'Siswa ditambahkan' });
}
