import { TIM } from '../../theme/tokens.js';

export default function TeamBadge({ team }) {
  const color = TIM[team];
  return <span className="team-badge" style={color ? { background: color.bg, color: color.fg } : undefined}>{color?.nama || team}</span>;
}
