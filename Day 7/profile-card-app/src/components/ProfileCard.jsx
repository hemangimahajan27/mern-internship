
function ProfileCard({
    name,
    role,
    location,
    experience,
    skills,
    isAvailable
}) {
    return (
        <div className="profile-card">
            <h2>{name}</h2>

            <h3>{role}</h3>

            <p>
                <strong>Location:</strong> {location}
            </p>

            <p>
                <strong>Experience:</strong> {experience} years
            </p>

            <div className="skills-section">
                <strong>Skills:</strong>

                <ul>
                    {skills.map((skill, index) => (
                        <li key={index}>{skill}</li>
                    ))}
                </ul>
            </div>

            {isAvailable && (
                <p className="available">
                    Available for Opportunities
                </p>
            )}
        </div>
        
    );
}

export default ProfileCard;
