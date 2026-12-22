import * as Kuis from '../models/kuis.model.js';

export async function daftar(req, res) {
  res.json({ data: await Kuis.daftar(req.guru.id), pesan: 'Daftar kuis' });
}

export async function buat(req, res) {
  const judul = String(req.body.judul || '').trim();
  if (!judul) return res.status(400).json({ data: null, pesan: 'Judul kuis wajib diisi' });
  const data = await Kuis.buat(req.guru.id, { ...req.body, judul });
  res.status(201).json({ data, pesan: 'Kuis dibuat' });
}

export async function detail(req, res) {
  const data = await Kuis.detail(req.params.id, req.guru.id);
  if (!data) return res.status(404).json({ data: null, pesan: 'Kuis tidak ditemukan' });
  res.json({ data, pesan: 'Detail kuis' });
}

export async function ubah(req, res) {
  const judul = String(req.body.judul || '').trim();
  if (!judul) return res.status(400).json({ data: null, pesan: 'Judul kuis wajib diisi' });
  const data = { ...req.body, judul };
  if (!await Kuis.ubah(req.params.id, req.guru.id, data)) return res.status(404).json({ data: null, pesan: 'Kuis tidak ditemukan' });
  res.json({ data: { id: Number(req.params.id), judul, mapel: data.mapel || 'Matematika', bab: data.bab || '', status: data.status === 'siap' ? 'siap' : 'draf' }, pesan: 'Kuis diperbarui' });
}

export async function hapus(req, res) {
  if (!await Kuis.hapus(req.params.id, req.guru.id)) return res.status(404).json({ data: null, pesan: 'Kuis tidak ditemukan' });
  res.json({ data: { id: Number(req.params.id) }, pesan: 'Kuis dihapus' });
}
