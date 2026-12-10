const StatsCard = ({ label, value }) => (
  <article className="stats-card">
    <h2>{value}</h2>
    <p>{label}</p>
  </article>
);
export default StatsCard;
