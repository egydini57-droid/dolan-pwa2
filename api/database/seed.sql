USE dolan;

-- Seed demo non-destructive: jalankan schema.sql lebih dulu.
-- Ganti password_hash dengan hasil bcrypt sebelum akun demo digunakan untuk login.
INSERT INTO guru (id, nama, email, password_hash, mapel, sekolah)
VALUES (1, 'Guru Demo', 'guru@dolan.local', 'GANTI_DENGAN_BCRYPT_HASH', 'Informatika', 'Sekolah Demo')
ON DUPLICATE KEY UPDATE nama = VALUES(nama);

INSERT INTO kelas (id, guru_id, nama, tahun_ajaran, kode_gabung)
VALUES
  (1, 1, 'Kelas VII A', '2026/2027', 'KLS-7A01'),
  (2, 1, 'Kelas VII B', '2026/2027', 'KLS-7B01')
ON DUPLICATE KEY UPDATE nama = VALUES(nama);

INSERT INTO kuis (id, guru_id, judul, mapel, bab, kelas_sasaran, status)
VALUES
  (1, 1, 'Logika Dasar', 'Informatika', 'Berpikir Komputasional', 'VII', 'siap'),
  (2, 1, 'Algoritma Sehari-hari', 'Informatika', 'Algoritma', 'VII', 'siap'),
  (3, 1, 'Pola dan Data', 'Informatika', 'Pengenalan Data', 'VII', 'draf')
ON DUPLICATE KEY UPDATE judul = VALUES(judul);

INSERT INTO siswa (kelas_id, nama, nis, tim_default)
VALUES
  (1, 'Alya Putri', 'DOLAN26001', 'A'), (1, 'Bima Pratama', 'DOLAN26002', 'B'),
  (1, 'Citra Lestari', 'DOLAN26003', 'C'), (1, 'Danu Saputra', 'DOLAN26004', 'D'),
  (1, 'Eka Ramadhan', 'DOLAN26005', 'A'), (1, 'Farah Nabila', 'DOLAN26006', 'B'),
  (1, 'Gilang Akbar', 'DOLAN26007', 'C'), (1, 'Hana Zahra', 'DOLAN26008', 'D'),
  (1, 'Indra Wijaya', 'DOLAN26009', 'A'), (1, 'Jihan Safira', 'DOLAN26010', 'B'),
  (2, 'Kirana Dewi', 'DOLAN26011', 'C'), (2, 'Lukman Hakim', 'DOLAN26012', 'D'),
  (2, 'Maya Anggraini', 'DOLAN26013', 'A'), (2, 'Naufal Rizki', 'DOLAN26014', 'B'),
  (2, 'Oki Firmansyah', 'DOLAN26015', 'C'), (2, 'Putri Amelia', 'DOLAN26016', 'D'),
  (2, 'Qori Azzahra', 'DOLAN26017', 'A'), (2, 'Rafi Maulana', 'DOLAN26018', 'B'),
  (2, 'Salsa Maharani', 'DOLAN26019', 'C'), (2, 'Tegar Prakoso', 'DOLAN26020', 'D')
ON DUPLICATE KEY UPDATE nama = VALUES(nama);
