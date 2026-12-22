export default function Leaderboard({ players }) {
  if (!players.length) return null;
  return <aside className="arena-leaderboard"><h2>Papan skor</h2>{players.slice(0, 5).map((player, index) => <div key={`${player.nama}-${index}`}><span>{index + 1}. {player.nama}</span><b>{player.poin}</b></div>)}</aside>;
}
