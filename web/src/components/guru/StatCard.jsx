export default function StatCard({ stat }) {
  return <section className={`card stat tone-${stat.tone}`}>
    <span className="chip-ic" aria-hidden="true">{stat.icon === 'star' ? '☆' : stat.icon === 'check' ? '✓' : '▤'}</span>
    <div className="stat__body"><h2>{stat.title}</h2><span className="muted">{stat.sub}</span><div className="meter"><i style={{ width: `${stat.percent}%` }} /></div><b className="stat__val">{stat.value}</b></div>
  </section>;
}
