import { TIM } from '../../theme/tokens.js';

export default function SawahPlot({ plot }) {
  const team = plot.timPemilik ? TIM[plot.timPemilik] : null;
  return <div className="sawah-live__plot" style={team ? { background: team.bg, color: team.fg } : undefined} aria-label={team ? `Petak dimiliki tim ${team.nama}` : 'Petak kosong'}>{team?.nama?.slice(0, 1) || '·'}</div>;
}
