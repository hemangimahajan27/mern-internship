import SearchBar from "./SearchBar";

const HeroSection = ({ title, description, search, setSearch }) => (
  <section className="hero-section">
    <span className="hero-tag">YOUR CAREER STARTS HERE</span>
    <h1>{title}</h1>
    <p>{description}</p>
    <SearchBar search={search} setSearch={setSearch} />
    <div className="hero-note">Find roles that match your skills and ambitions.</div>
  </section>
);
export default HeroSection;
