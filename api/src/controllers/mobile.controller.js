import * as Jawaban from '../models/jawaban.model.js';
import * as Kuis from '../models/kuis.model.js';
import * as Latihan from '../models/latihan.model.js';
import * as Opsi from '../models/opsi.model.js';
import * as PesertaSesi from '../models/peserta_sesi.model.js';
import * as Sesi from '../models/sesi.model.js';
import * as Siswa from '../models/siswa.model.js';
import * as Soal from '../models/soal.model.js';
import { tokenFor } from './auth.controller.js';

export async function masuk(req, res) {
  const kode = String(req.body.kodeKelas || '').trim().toUpperCase();
  const nis = String(req.body.nis || '').trim();
  if (!kode || !nis) return res.status(400).json({ data: null, pesan: 'Kode kelas dan NIS wajib diisi' });
  const siswa = await Siswa.byKodeKelasDanNis(kode, nis);
  if (!siswa) return res.status(404).json({ data: null, pesan: 'Kode kelas atau NIS tidak ditemukan' });
  res.json({ data: { token: tokenFor({ id: siswa.id, role: 'siswa', kelasId: siswa.kelasId }), siswa }, pesan: 'Berhasil masuk' });
}

export async function beranda(req, res) {
  const siswa = await Siswa.profil(req.user.id);
  if (!siswa) return res.status(404).json({ data: null, pesan: 'Siswa tidak ditemukan' });
  const [statistik, sesiAktif] = await Promise.all([
    PesertaSesi.statistikSiswa(req.user.id),
    Sesi.aktifUntukKelas(siswa.kelasId),
  ]);
  res.json({ data: { siswa, statistik, sesiAktif }, pesan: 'Beranda siswa' });
}

export async function gabungSesi(req, res) {
  const kodeRoom = String(req.body.kodeRoom || '').trim();
  const sesi = await Sesi.aktifDenganKode(kodeRoom);
  if (!sesi) return res.status(404).json({ data: null, pesan: 'Kode room tidak ditemukan' });
  const siswa = await Siswa.profil(req.user.id);
  if (!siswa || Number(siswa.kelasId) !== Number(sesi.kelasId)) {
    return res.status(404).json({ data: null, pesan: 'Sesi tidak tersedia untuk kelas siswa' });
  }
  await PesertaSesi.gabung(sesi.id, req.user.id);
  res.json({ data: sesi, pesan: 'Berhasil bergabung ke sesi' });
}

export async function daftarLatihan(req, res) {
  res.json({ data: await Kuis.siapUntukKelasSiswa(req.user.id), pesan: 'Daftar latihan' });
}

export async function mulaiLatihan(req, res) {
  const kuis = await Kuis.siapUntukSiswa(Number(req.params.kuisId), req.user.id);
  if (!kuis) return res.status(404).json({ data: null, pesan: 'Latihan tidak tersedia untuk kelas siswa' });
  const id = await Latihan.buat(req.user.id, kuis.id);
  const soal = await Soal.daftarUntukLatihan(kuis.id);
  res.status(201).json({ data: { id, kuisId: kuis.id, soal }, pesan: 'Latihan dimulai' });
}

export async function jawab(req, res) {
  const attempt = await Latihan.aktif(Number(req.params.id), req.user.id);
  if (!attempt) return res.status(404).json({ data: null, pesan: 'Percobaan tidak ditemukan atau sudah selesai' });
  const soal = await Soal.untukLatihan(Number(req.body.soalId), attempt.kuisId);
  if (!soal) return res.status(404).json({ data: null, pesan: 'Soal tidak ditemukan' });

  const opsiId = Number(req.body.opsiId) || null;
  const opsi = opsiId ? await Opsi.untukSoal(opsiId, soal.id) : null;
  if (opsiId && !opsi) return res.status(400).json({ data: null, pesan: 'Pilihan jawaban tidak valid' });
  const isian = String(req.body.isian || '').trim();
  if (!opsiId && !isian) return res.status(400).json({ data: null, pesan: 'Pilih opsi atau isi jawaban terlebih dahulu' });
  const key = await Opsi.kunci(soal.id);
  const benar = opsi ? Boolean(opsi.kunci) : Boolean(key && isian.toLocaleLowerCase() === String(key.teks).trim().toLocaleLowerCase());

  await Jawaban.simpan({
    siswaId: req.user.id,
    soalId: soal.id,
    opsiId,
    latihanId: attempt.id,
    waktuMs: Math.max(0, Number(req.body.waktuMs) || 0),
    yakin: req.body.yakin,
    isian,
    benar,
  });
  const jumlah = await Jawaban.hitungLatihan(attempt.id);
  if (jumlah.total > 0 && jumlah.answered >= jumlah.total) {
    const benarTotal = await Jawaban.jumlahBenar(attempt.id);
    await Latihan.selesaikan(attempt.id, Math.round(benarTotal / jumlah.total * 100));
  }
  res.json({ data: {
    soalId: soal.id,
    benar,
    kunci: key?.huruf || null,
    jawabanBenar: key?.teks || null,
    pembahasan: soal.pembahasan,
    soalTerjawab: jumlah.answered,
    totalSoal: jumlah.total,
    selesai: jumlah.total > 0 && jumlah.answered >= jumlah.total,
  }, pesan: 'Jawaban diterima' });
}

export async function hasil(req, res) {
  const id = Number(req.params.id);
  const data = await Latihan.hasil(id, req.user.id);
  if (!data) return res.status(404).json({ data: null, pesan: 'Percobaan tidak ditemukan' });
  const [akurasiBloom, jawabanSalah] = await Promise.all([
    Jawaban.akurasiBloom(id),
    Jawaban.jawabanSalah(id),
  ]);
  res.json({ data: { ...data, akurasiBloom, jawabanSalah }, pesan: 'Hasil latihan' });
}

export async function peringkat(req, res) {
  res.json({ data: await Siswa.peringkatKelas(req.user.id), pesan: 'Peringkat kelas' });
}
