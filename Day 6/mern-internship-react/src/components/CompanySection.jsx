
function CompanySection() {

    const companies = [
        { id: 1, name: "Google", category: "Technology" },
        { id: 2, name: "Microsoft", category: "Software" },
        { id: 3, name: "Infosys", category: "IT Services" },
        { id: 4, name: "Amazon", category: "E-commerce" }
    ];

    return (
        <section className="company-section" id="companies">

            <div className="section-heading">
                <span>OUR PARTNERS</span>
                <h2>Top Companies Hiring</h2>
                <p>
                    Connect with leading organizations
                    and discover your next opportunity.
                </p>
            </div>

            <div className="company-container">

                {companies.map((company) => (
                    <div className="company-card" key={company.id}>

                        <div className="company-logo">
                            {company.name.charAt(0)}
                        </div>

                        <h3>{company.name}</h3>

                        <p>{company.category}</p>

                    </div>
                ))}

            </div>

        </section>
    );
}

export default CompanySection;
