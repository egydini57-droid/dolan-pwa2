export default function ProgressBar({ value = 0, max = 100, label }) { return <progress value={value} max={max} aria-label={label} />; }
