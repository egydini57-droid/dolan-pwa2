import * as Siswa from '../models/siswa.model.js';

export async function ubah(req, res) {
  const nama = String(req.body.nama || '').trim(); const nis = String(req.body.nis || '').trim();
  if (!nama || !nis) return res.status(400).json({ data: null, pesan: 'Nama dan NIS wajib diisi' });
  const tim = ['A','B','C','D'].includes(req.body.tim) ? req.body.tim : 'A';
  if (!await Siswa.ubah(req.params.id, req.guru.id, { nama, nis, tim })) return res.status(404).json({ data: null, pesan: 'Siswa tidak ditemukan' });
  res.json({ data: { id: Number(req.params.id), nama, nis, tim }, pesan: 'Data siswa diperbarui' });
}
export async function hapus(req, res) {
  if (!await Siswa.hapus(req.params.id, req.guru.id)) return res.status(404).json({ data: null, pesan: 'Siswa tidak ditemukan' });
  res.json({ data: { id: Number(req.params.id) }, pesan: 'Siswa dihapus' });
}
