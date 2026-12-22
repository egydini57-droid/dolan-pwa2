export function notFound(_req, res) {
  res.status(404).json({ data: null, pesan: 'Endpoint tidak ditemukan' });
}

export function errorHandler(err, _req, res, _next) {
  console.error(err);
  if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ data: null, pesan: 'Data dengan kode tersebut sudah digunakan' });
  if (err.code === 'ER_NO_REFERENCED_ROW_2') return res.status(400).json({ data: null, pesan: 'Relasi data tidak ditemukan' });
  const status = Number(err.status) || 500;
  res.status(status).json({ data: null, pesan: status < 500 ? err.message : 'Terjadi kesalahan pada server' });
}

export function badRequest(message) {
  const error = new Error(message);
  error.status = 400;
  return error;
}
