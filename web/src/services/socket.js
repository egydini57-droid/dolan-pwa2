// Titik integrasi Socket.IO. Pasang socket.io-client sebelum mengaktifkan koneksi browser.
export function connectSocket() {
  if (typeof window !== 'undefined' && window.dolanSocket) return window.dolanSocket;
  return null;
}
