USE dolan;

-- Akun lokal untuk demo: guru@dolanpwa.test / password. Ganti sebelum dipakai bersama.
INSERT INTO guru (nama,email,password_hash,mapel,sekolah) VALUES
('Guru Demo','guru@dolanpwa.test','$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy','Matematika','SMA Nusantara')
ON DUPLICATE KEY UPDATE id=LAST_INSERT_ID(id);
SET @guru_id=LAST_INSERT_ID();

INSERT INTO kelas (guru_id,nama,tahun_ajaran,kode_gabung) VALUES
(@guru_id,'XI IPA 2','2026/2027','KLS-7Q2'),(@guru_id,'X IPA 1','2026/2027','KLS-8P4')
ON DUPLICATE KEY UPDATE nama=VALUES(nama);
SET @kelas_a=(SELECT id FROM kelas WHERE kode_gabung='KLS-7Q2');
SET @kelas_b=(SELECT id FROM kelas WHERE kode_gabung='KLS-8P4');

INSERT INTO kuis (guru_id,judul,mapel,bab,kelas_sasaran,status)
SELECT @guru_id,'Barisan dan deret','Matematika','Bab 3','XI IPA 2','siap'
WHERE NOT EXISTS (SELECT 1 FROM kuis WHERE guru_id=@guru_id AND judul='Barisan dan deret');
INSERT INTO kuis (guru_id,judul,mapel,bab,kelas_sasaran,status)
SELECT @guru_id,'Fungsi','Matematika','Bab 2','XI IPA 2','siap'
WHERE NOT EXISTS (SELECT 1 FROM kuis WHERE guru_id=@guru_id AND judul='Fungsi');
INSERT INTO kuis (guru_id,judul,mapel,bab,kelas_sasaran,status)
SELECT @guru_id,'Eksponen dan logaritma','Matematika','Bab 1','X IPA 1','draf'
WHERE NOT EXISTS (SELECT 1 FROM kuis WHERE guru_id=@guru_id AND judul='Eksponen dan logaritma');
SET @kuis_a=(SELECT id FROM kuis WHERE guru_id=@guru_id AND judul='Barisan dan deret' ORDER BY id LIMIT 1);
SET @kuis_b=(SELECT id FROM kuis WHERE guru_id=@guru_id AND judul='Fungsi' ORDER BY id LIMIT 1);

INSERT INTO soal (kuis_id,tipe,teks,bloom,kesulitan,durasi_detik,pembahasan)
SELECT k.id,'pg','Suku ke-5 barisan 3, 7, 11, ... adalah?','C2','mudah',20,'Barisan memiliki beda 4. Suku kelima adalah 3 + 4 × 4 = 19.'
FROM kuis k WHERE k.guru_id=@guru_id AND k.judul='Barisan dan deret'
AND NOT EXISTS (SELECT 1 FROM soal s WHERE s.kuis_id=k.id);
INSERT IGNORE INTO opsi (soal_id,huruf,teks,is_kunci)
SELECT s.id,p.huruf,p.teks,p.is_kunci
FROM soal s
JOIN kuis k ON k.id=s.kuis_id
JOIN (
  SELECT 'A' AS huruf,'19' AS teks,TRUE AS is_kunci
  UNION ALL SELECT 'B','20',FALSE
  UNION ALL SELECT 'C','21',FALSE
  UNION ALL SELECT 'D','23',FALSE
) p
WHERE k.guru_id=@guru_id AND k.judul='Barisan dan deret'
  AND s.teks='Suku ke-5 barisan 3, 7, 11, ... adalah?';
INSERT INTO soal (kuis_id,tipe,teks,bloom,kesulitan,durasi_detik,pembahasan)
SELECT k.id,'pg','Jumlah 10 suku pertama deret 2 + 4 + 6 + ... adalah?','C3','sedang',30,'Jumlah 10 bilangan genap pertama adalah 10 × 11 = 110.'
FROM kuis k WHERE k.guru_id=@guru_id AND k.judul='Barisan dan deret'
AND (SELECT COUNT(*) FROM soal s WHERE s.kuis_id=k.id)<2;
INSERT IGNORE INTO opsi (soal_id,huruf,teks,is_kunci)
SELECT s.id,p.huruf,p.teks,p.is_kunci
FROM soal s
JOIN kuis k ON k.id=s.kuis_id
JOIN (
  SELECT 'A' AS huruf,'100' AS teks,FALSE AS is_kunci
  UNION ALL SELECT 'B','110',TRUE
  UNION ALL SELECT 'C','120',FALSE
  UNION ALL SELECT 'D','200',FALSE
) p
WHERE k.guru_id=@guru_id AND k.judul='Barisan dan deret'
  AND s.teks='Jumlah 10 suku pertama deret 2 + 4 + 6 + ... adalah?';

INSERT IGNORE INTO siswa (kelas_id,nama,nis,tim_default) VALUES
(@kelas_a,'Alya Putri','20261001','A'),(@kelas_a,'Bima Pratama','20261002','B'),(@kelas_a,'Citra Maharani','20261003','C'),(@kelas_a,'Daffa Ramadhan','20261004','D'),
(@kelas_a,'Eka Wulandari','20261005','A'),(@kelas_a,'Farhan Akbar','20261006','B'),(@kelas_a,'Gita Lestari','20261007','C'),(@kelas_a,'Hanif Maulana','20261008','D'),
(@kelas_a,'Intan Permata','20261009','A'),(@kelas_a,'Jihan Safitri','20261010','B'),(@kelas_b,'Kirana Ayu','20262001','C'),(@kelas_b,'Lukman Hakim','20262002','D'),
(@kelas_b,'Maya Salsabila','20262003','A'),(@kelas_b,'Naufal Rizki','20262004','B'),(@kelas_b,'Oki Setiawan','20262005','C'),(@kelas_b,'Putri Amelia','20262006','D'),
(@kelas_b,'Qori Ananda','20262007','A'),(@kelas_b,'Rafi Firmansyah','20262008','B'),(@kelas_b,'Salsa Nabila','20262009','C'),(@kelas_b,'Tio Prakoso','20262010','D');

INSERT IGNORE INTO sesi (guru_id,kuis_id,kelas_id,nama,template,mode,kode_room,status) VALUES
(@guru_id,@kuis_a,@kelas_a,'Latihan Barisan','speed_clash','latihan','482193','terjadwal'),
(@guru_id,@kuis_b,@kelas_a,'Arena Fungsi','rebut_sawah','arena','731604','draf');
