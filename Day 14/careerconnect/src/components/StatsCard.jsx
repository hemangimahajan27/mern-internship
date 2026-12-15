export default function StatsCard({ label, value, tone = "neutral" }) {
  return (
    <div className={`stats-card tone-${tone}`}>
      <p className="stats-label">{label}</p>
      <p className="stats-value">{value}</p>
    </div>
  );
}
