import StatsCard from "./StatsCard";

const StatsSection = ({ stats }) => (
  <section className="stats-section" aria-label="CareerConnect statistics">
    {stats.map((item) => <StatsCard key={item.id} label={item.label} value={item.value} />)}
  </section>
);
export default StatsSection;
