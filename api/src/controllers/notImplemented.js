export function notImplemented(_req, res) {
  res.status(501).json({ data: null, pesan: 'Endpoint belum diimplementasikan' });
}
