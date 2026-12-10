const SearchBar = ({ search, setSearch }) => (
  <div className="search-bar">
    <label className="sr-only" htmlFor="job-search">Search jobs</label>
    <input
      id="job-search"
      type="search"
      placeholder="Search job title, company, location or skill..."
      value={search}
      onChange={(event) => setSearch(event.target.value)}
    />
    <button type="button" onClick={() => document.getElementById("jobs")?.scrollIntoView({ behavior: "smooth" })}>
      Search Jobs
    </button>
  </div>
);
export default SearchBar;
