import { TIM } from '../../theme/tokens';
export default function TeamBadge({ team }) { const color = TIM[team]; return <span style={{ backgroundColor: color?.bg, color: color?.fg }}>{color?.nama ?? team}</span>; }
