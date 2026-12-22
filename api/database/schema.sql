CREATE DATABASE IF NOT EXISTS dolan CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE dolan;

CREATE TABLE IF NOT EXISTS guru (
  id INT PRIMARY KEY AUTO_INCREMENT,
  nama VARCHAR(100) NOT NULL,
  email VARCHAR(120) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  mapel VARCHAR(60) NOT NULL DEFAULT 'Matematika',
  sekolah VARCHAR(120) NOT NULL DEFAULT '',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS smartboard (
  id INT PRIMARY KEY AUTO_INCREMENT,
  guru_id INT NOT NULL,
  nama VARCHAR(80) NOT NULL,
  kode_pairing VARCHAR(10) NOT NULL UNIQUE,
  terakhir_aktif DATETIME NULL,
  FOREIGN KEY (guru_id) REFERENCES guru(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS kelas (
  id INT PRIMARY KEY AUTO_INCREMENT,
  guru_id INT NOT NULL,
  nama VARCHAR(40) NOT NULL,
  tahun_ajaran VARCHAR(20) NOT NULL DEFAULT '2026/2027',
  kode_gabung VARCHAR(10) NOT NULL UNIQUE,
  FOREIGN KEY (guru_id) REFERENCES guru(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS siswa (
  id INT PRIMARY KEY AUTO_INCREMENT,
  kelas_id INT NOT NULL,
  nama VARCHAR(100) NOT NULL,
  nis VARCHAR(20) NOT NULL,
  tim_default CHAR(1) NOT NULL DEFAULT 'A',
  login_terakhir DATETIME NULL,
  UNIQUE KEY uq_siswa_nis_kelas (kelas_id, nis),
  FOREIGN KEY (kelas_id) REFERENCES kelas(id) ON DELETE CASCADE,
  CHECK (tim_default IN ('A','B','C','D'))
);

CREATE TABLE IF NOT EXISTS kuis (
  id INT PRIMARY KEY AUTO_INCREMENT,
  guru_id INT NOT NULL,
  judul VARCHAR(150) NOT NULL,
  mapel VARCHAR(60) NOT NULL DEFAULT 'Matematika',
  bab VARCHAR(60) NOT NULL DEFAULT '',
  kelas_sasaran VARCHAR(10) NOT NULL DEFAULT '',
  status ENUM('draf','siap') NOT NULL DEFAULT 'draf',
  FOREIGN KEY (guru_id) REFERENCES guru(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS soal (
  id INT PRIMARY KEY AUTO_INCREMENT,
  kuis_id INT NOT NULL,
  tipe ENUM('pg','bs','isian') NOT NULL DEFAULT 'pg',
  teks TEXT NOT NULL,
  bloom ENUM('C1','C2','C3','C4','C5','C6') NOT NULL DEFAULT 'C2',
  kesulitan ENUM('mudah','sedang','sulit') NOT NULL DEFAULT 'sedang',
  durasi_detik INT NOT NULL DEFAULT 30,
  pembahasan TEXT NOT NULL,
  FOREIGN KEY (kuis_id) REFERENCES kuis(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS opsi (
  id INT PRIMARY KEY AUTO_INCREMENT,
  soal_id INT NOT NULL,
  huruf CHAR(1) NOT NULL,
  teks VARCHAR(255) NOT NULL,
  is_kunci BOOLEAN NOT NULL DEFAULT FALSE,
  UNIQUE KEY uq_opsi_huruf (soal_id, huruf),
  FOREIGN KEY (soal_id) REFERENCES soal(id) ON DELETE CASCADE,
  CHECK (huruf IN ('A','B','C','D'))
);

CREATE TABLE IF NOT EXISTS sesi (
  id INT PRIMARY KEY AUTO_INCREMENT,
  guru_id INT NOT NULL,
  kuis_id INT NULL,
  kelas_id INT NOT NULL,
  nama VARCHAR(100) NOT NULL,
  template ENUM('speed_clash','rebut_sawah') NOT NULL DEFAULT 'speed_clash',
  mode ENUM('latihan','arena') NOT NULL DEFAULT 'latihan',
  kode_room CHAR(6) NOT NULL UNIQUE,
  status ENUM('draf','terjadwal','berlangsung','selesai') NOT NULL DEFAULT 'terjadwal',
  jadwal DATETIME NULL,
  mulai_at DATETIME NULL,
  selesai_at DATETIME NULL,
  FOREIGN KEY (guru_id) REFERENCES guru(id) ON DELETE CASCADE,
  FOREIGN KEY (kelas_id) REFERENCES kelas(id),
  FOREIGN KEY (kuis_id) REFERENCES kuis(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS peserta_sesi (
  id INT PRIMARY KEY AUTO_INCREMENT,
  sesi_id INT NOT NULL,
  siswa_id INT NOT NULL,
  tim CHAR(1) NOT NULL DEFAULT 'A',
  poin INT NOT NULL DEFAULT 0,
  tereliminasi BOOLEAN NOT NULL DEFAULT FALSE,
  UNIQUE KEY uq_peserta_sesi (sesi_id, siswa_id),
  FOREIGN KEY (sesi_id) REFERENCES sesi(id) ON DELETE CASCADE,
  FOREIGN KEY (siswa_id) REFERENCES siswa(id) ON DELETE CASCADE,
  CHECK (tim IN ('A','B','C','D'))
);

CREATE TABLE IF NOT EXISTS petak_sawah (
  id INT PRIMARY KEY AUTO_INCREMENT,
  sesi_id INT NOT NULL,
  baris TINYINT NOT NULL,
  kolom TINYINT NOT NULL,
  nilai INT NOT NULL DEFAULT 100,
  tim_pemilik CHAR(1) NULL DEFAULT NULL,
  UNIQUE KEY uq_petak_sawah_posisi (sesi_id, baris, kolom),
  FOREIGN KEY (sesi_id) REFERENCES sesi(id) ON DELETE CASCADE,
  CHECK (nilai IN (100,200,300,500)),
  CHECK (tim_pemilik IS NULL OR tim_pemilik IN ('A','B','C','D'))
);

CREATE TABLE IF NOT EXISTS latihan (
  id INT PRIMARY KEY AUTO_INCREMENT,
  siswa_id INT NOT NULL,
  kuis_id INT NOT NULL,
  skor INT NOT NULL DEFAULT 0,
  mulai_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  selesai_at DATETIME NULL,
  FOREIGN KEY (siswa_id) REFERENCES siswa(id) ON DELETE CASCADE,
  FOREIGN KEY (kuis_id) REFERENCES kuis(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS jawaban (
  id INT PRIMARY KEY AUTO_INCREMENT,
  siswa_id INT NOT NULL,
  soal_id INT NOT NULL,
  opsi_id INT NULL,
  sesi_id INT NULL,
  latihan_id INT NULL,
  isian VARCHAR(255) NULL,
  benar BOOLEAN NOT NULL DEFAULT FALSE,
  waktu_ms INT NOT NULL DEFAULT 0,
  yakin ENUM('ragu','cukup','yakin') NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_latihan_soal (latihan_id, soal_id),
  FOREIGN KEY (siswa_id) REFERENCES siswa(id) ON DELETE CASCADE,
  FOREIGN KEY (soal_id) REFERENCES soal(id) ON DELETE CASCADE,
  FOREIGN KEY (opsi_id) REFERENCES opsi(id) ON DELETE SET NULL,
  FOREIGN KEY (sesi_id) REFERENCES sesi(id) ON DELETE CASCADE,
  FOREIGN KEY (latihan_id) REFERENCES latihan(id) ON DELETE CASCADE
);
