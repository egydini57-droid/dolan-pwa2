import * as Sesi from '../models/sesi.model.js';

export async function daftar(req, res) { res.json({ data: await Sesi.daftar(req.guru.id, req.query.status), pesan: 'Daftar sesi' }); }
export async function buat(req, res) {
  const kelasId = Number(req.body.kelasId);
  if (!Number.isInteger(kelasId) || kelasId < 1) return res.status(400).json({ data: null, pesan: 'Kelas wajib dipilih' });
  const data = { kelasId, kuisId: req.body.kuisId ? Number(req.body.kuisId) : null, nama: String(req.body.nama || 'Sesi game').trim(), template: req.body.template === 'rebut_sawah' ? 'rebut_sawah' : 'speed_clash', mode: req.body.mode === 'arena' ? 'arena' : 'latihan', jadwal: req.body.jadwal || null };
  const created = await Sesi.buat(req.guru.id, data);
  if (created.error) return res.status(400).json({ data: null, pesan: created.error });
  res.status(201).json({ data: created, pesan: 'Sesi berhasil dibuat' });
}
export async function ubah(req, res) {
  const valid = ['draf', 'terjadwal', 'berlangsung', 'selesai'];
  const status = valid.includes(req.body.status) ? req.body.status : 'draf';
  const nama = String(req.body.nama || 'Sesi game').trim();
  if (!await Sesi.ubah(req.params.id, req.guru.id, { nama, status, jadwal: req.body.jadwal })) return res.status(404).json({ data: null, pesan: 'Sesi tidak ditemukan' });
  res.json({ data: { id: Number(req.params.id), nama, status }, pesan: 'Sesi diperbarui' });
}
export async function hapus(req, res) {
  if (!await Sesi.hapus(req.params.id, req.guru.id)) return res.status(404).json({ data: null, pesan: 'Sesi tidak ditemukan' });
  res.json({ data: { id: Number(req.params.id) }, pesan: 'Sesi dihapus' });
}
