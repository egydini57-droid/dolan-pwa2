export default function Leaderboard({ scores = [] }) { return <ol>{scores.map((item) => <li key={item.id ?? item.nama}>{item.nama}: {item.poin}</li>)}</ol>; }
