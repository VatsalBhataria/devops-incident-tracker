export default function StatsGrid({ stats }) {
  const cards = [
    { label: 'Total Incidents', value: stats.total, className: 'stat-total' },
    { label: 'Open', value: stats.Open, className: 'stat-open' },
    { label: 'Investigating', value: stats.Investigating, className: 'stat-investigating' },
    { label: 'Resolved', value: stats.Resolved, className: 'stat-resolved' },
  ];

  return (
    <section className="stats-grid" aria-label="Incident summary statistics">
      {cards.map((card) => (
        <div className={`stat-card ${card.className}`} key={card.label}>
          <span className="stat-label">{card.label}</span>
          <h2 className="stat-value">{card.value}</h2>
        </div>
      ))}
    </section>
  );
}
