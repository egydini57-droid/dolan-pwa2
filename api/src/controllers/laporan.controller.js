import * as Laporan from '../models/laporan.model.js';

export async function perKelas(req, res) {
  const data = await Laporan.perKelas(req.params.id, req.guru.id);
  if (!data) return res.status(404).json({ data: null, pesan: 'Kelas tidak ditemukan' });
  res.json({ data, pesan: 'Laporan kelas' });
}
