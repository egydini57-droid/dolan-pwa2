export function errorHandler(err, _req, res, _next) {
  const status = Number(err.status ?? err.statusCode ?? 500);
  if (status >= 500) console.error(err);
  res.status(status).json({
    data: null,
    pesan: status >= 500 ? 'Terjadi kesalahan pada server' : err.message,
  });
}
