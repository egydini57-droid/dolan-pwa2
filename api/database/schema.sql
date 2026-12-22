CREATE DATABASE IF NOT EXISTS dolan CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE dolan;

CREATE TABLE IF NOT EXISTS guru (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  mapel VARCHAR(100),
  sekolah VARCHAR(150),
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS kelas (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  guru_id INT UNSIGNED NOT NULL,
  nama VARCHAR(120) NOT NULL,
  tahun_ajaran VARCHAR(20),
  kode_gabung VARCHAR(20) NOT NULL UNIQUE,
  CONSTRAINT fk_kelas_guru FOREIGN KEY (guru_id) REFERENCES guru(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS siswa (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  kelas_id INT UNSIGNED NOT NULL,
  nama VARCHAR(120) NOT NULL,
  nis VARCHAR(40) NOT NULL,
  tim_default ENUM('A','B','C','D') NOT NULL DEFAULT 'A',
  login_terakhir DATETIME,
  UNIQUE KEY uq_siswa_kelas_nis (kelas_id, nis),
  CONSTRAINT fk_siswa_kelas FOREIGN KEY (kelas_id) REFERENCES kelas(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS kuis (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  guru_id INT UNSIGNED NOT NULL,
  judul VARCHAR(180) NOT NULL,
  mapel VARCHAR(100),
  bab VARCHAR(150),
  kelas_sasaran VARCHAR(100),
  status ENUM('draf','siap') NOT NULL DEFAULT 'draf',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_kuis_guru FOREIGN KEY (guru_id) REFERENCES guru(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS soal (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  kuis_id INT UNSIGNED NOT NULL,
  tipe ENUM('pilihan_ganda','benar_salah','isian') NOT NULL DEFAULT 'pilihan_ganda',
  teks TEXT NOT NULL,
  bloom ENUM('C1','C2','C3','C4','C5','C6') NOT NULL DEFAULT 'C1',
  kesulitan ENUM('mudah','sedang','sulit') NOT NULL DEFAULT 'sedang',
  durasi_detik INT UNSIGNED NOT NULL DEFAULT 20,
  pembahasan TEXT,
  CONSTRAINT fk_soal_kuis FOREIGN KEY (kuis_id) REFERENCES kuis(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS opsi (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  soal_id INT UNSIGNED NOT NULL,
  huruf ENUM('A','B','C','D') NOT NULL,
  teks VARCHAR(500) NOT NULL,
  is_kunci BOOLEAN NOT NULL DEFAULT FALSE,
  UNIQUE KEY uq_opsi_soal_huruf (soal_id, huruf),
  CONSTRAINT fk_opsi_soal FOREIGN KEY (soal_id) REFERENCES soal(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS sesi (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  guru_id INT UNSIGNED NOT NULL,
  kuis_id INT UNSIGNED NOT NULL,
  kelas_id INT UNSIGNED NOT NULL,
  nama VARCHAR(180) NOT NULL,
  template ENUM('speed_clash','rebut_sawah') NOT NULL DEFAULT 'speed_clash',
  mode ENUM('latihan','arena') NOT NULL DEFAULT 'arena',
  kode_room VARCHAR(12) NOT NULL UNIQUE,
  status ENUM('draf','terjadwal','berlangsung','selesai') NOT NULL DEFAULT 'draf',
  jadwal DATETIME,
  mulai_at DATETIME,
  selesai_at DATETIME,
  CONSTRAINT fk_sesi_guru FOREIGN KEY (guru_id) REFERENCES guru(id),
  CONSTRAINT fk_sesi_kuis FOREIGN KEY (kuis_id) REFERENCES kuis(id),
  CONSTRAINT fk_sesi_kelas FOREIGN KEY (kelas_id) REFERENCES kelas(id)
);

CREATE TABLE IF NOT EXISTS peserta_sesi (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  sesi_id INT UNSIGNED NOT NULL,
  siswa_id INT UNSIGNED NOT NULL,
  tim ENUM('A','B','C','D') NOT NULL DEFAULT 'A',
  poin INT NOT NULL DEFAULT 0,
  tereliminasi BOOLEAN NOT NULL DEFAULT FALSE,
  UNIQUE KEY uq_peserta_sesi (sesi_id, siswa_id),
  CONSTRAINT fk_peserta_sesi FOREIGN KEY (sesi_id) REFERENCES sesi(id) ON DELETE CASCADE,
  CONSTRAINT fk_peserta_siswa FOREIGN KEY (siswa_id) REFERENCES siswa(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS petak_sawah (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  sesi_id INT UNSIGNED NOT NULL,
  baris TINYINT UNSIGNED NOT NULL,
  kolom TINYINT UNSIGNED NOT NULL,
  nilai SMALLINT UNSIGNED NOT NULL DEFAULT 100,
  tim_pemilik ENUM('A','B','C','D'),
  UNIQUE KEY uq_petak_sesi_posisi (sesi_id, baris, kolom),
  CONSTRAINT fk_petak_sesi FOREIGN KEY (sesi_id) REFERENCES sesi(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS latihan (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  siswa_id INT UNSIGNED NOT NULL,
  kuis_id INT UNSIGNED NOT NULL,
  skor INT NOT NULL DEFAULT 0,
  mulai_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  selesai_at DATETIME,
  CONSTRAINT fk_latihan_siswa FOREIGN KEY (siswa_id) REFERENCES siswa(id) ON DELETE CASCADE,
  CONSTRAINT fk_latihan_kuis FOREIGN KEY (kuis_id) REFERENCES kuis(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS jawaban (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  siswa_id INT UNSIGNED NOT NULL,
  soal_id INT UNSIGNED NOT NULL,
  opsi_id INT UNSIGNED,
  sesi_id INT UNSIGNED,
  latihan_id INT UNSIGNED,
  isian VARCHAR(1000),
  benar BOOLEAN NOT NULL DEFAULT FALSE,
  waktu_ms INT UNSIGNED,
  yakin ENUM('ragu','cukup','yakin'),
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_jawaban_siswa FOREIGN KEY (siswa_id) REFERENCES siswa(id),
  CONSTRAINT fk_jawaban_soal FOREIGN KEY (soal_id) REFERENCES soal(id),
  CONSTRAINT fk_jawaban_opsi FOREIGN KEY (opsi_id) REFERENCES opsi(id) ON DELETE SET NULL,
  CONSTRAINT fk_jawaban_sesi FOREIGN KEY (sesi_id) REFERENCES sesi(id) ON DELETE SET NULL,
  CONSTRAINT fk_jawaban_latihan FOREIGN KEY (latihan_id) REFERENCES latihan(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS smartboard (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  guru_id INT UNSIGNED NOT NULL,
  nama VARCHAR(120) NOT NULL,
  kode_pairing VARCHAR(20) NOT NULL UNIQUE,
  terakhir_aktif DATETIME,
  CONSTRAINT fk_smartboard_guru FOREIGN KEY (guru_id) REFERENCES guru(id) ON DELETE CASCADE
);
