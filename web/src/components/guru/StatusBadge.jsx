export default function StatusBadge({ status, children }) {
  const label = children ?? status;
  const normalized = String(status || label || '').toLowerCase();
  const tone = ['selesai', 'siap', 'aktif', 'baru'].includes(normalized) ? 'siap' : 'draf';
  return <span className={`status status--${tone}`}>{label}</span>;
}
