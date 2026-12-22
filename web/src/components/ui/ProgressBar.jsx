export default function ProgressBar({ value = 0, label }) {
  const percentage = Math.min(100, Math.max(0, Number(value) || 0));
  return <div className="meter" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percentage}><i style={{ width: `${percentage}%` }} /></div>;
}
