import SawahPlot from './SawahPlot.jsx';

export default function SawahBoard({ plots }) { return <div className="sawah-live__grid">{plots.map((plot) => <SawahPlot key={`${plot.baris}-${plot.kolom}`} plot={plot} />)}</div>; }
