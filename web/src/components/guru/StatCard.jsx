import Card from '../ui/Card';
export default function StatCard({ title, value, children }) { return <Card><h2>{title}</h2><strong>{value}</strong>{children}</Card>; }
