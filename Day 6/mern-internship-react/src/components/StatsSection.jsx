
function StatsSection() {

    const stats = [
        { id: 1, number: "10,000+", label: "Available Jobs" },
        { id: 2, number: "5,000+", label: "Companies" },
        { id: 3, number: "25,000+", label: "Candidates" },
        { id: 4, number: "1,500+", label: "Successful Placements" }
    ];

    return (
        <section className="stats-section">

            <div className="stats-container">

                {stats.map((stat) => (
                    <div className="stat-card" key={stat.id}>
                        <h2>{stat.number}</h2>
                        <p>{stat.label}</p>
                    </div>
                ))}

            </div>

        </section>
    );
}

export default StatsSection;
