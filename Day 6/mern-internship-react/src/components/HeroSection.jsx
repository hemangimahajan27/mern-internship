
import SearchBar from './SearchBar';

function HeroSection() {
    return (
        <section className="hero-section" id="home">

            <div className="hero-content">

                <span className="hero-tag">
                    YOUR CAREER JOURNEY STARTS HERE
                </span>

                <h1>
                    Find Your Dream Job
                    <br />
                    Build Your <span>Future</span>
                </h1>

                <p>
                    Discover thousands of job opportunities from
                    leading companies. Find the right opportunity
                    that matches your skills and career goals.
                </p>

                <SearchBar />

                <div className="hero-note">
                    Popular: React Developer, Python Developer,
                    UI/UX Designer
                </div>

            </div>

        </section>
    );
}

export default HeroSection;
