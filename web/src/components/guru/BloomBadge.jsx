const bucket = (level) => (level === 'C1' || level === 'C2' ? 'low' : level === 'C3' ? 'mid' : 'hots');

export default function BloomBadge({ level }) {
  return <span className={`bloom bloom--${bucket(level)}`}>{level}</span>;
}
