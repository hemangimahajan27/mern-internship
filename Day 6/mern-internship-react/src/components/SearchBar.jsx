
function SearchBar() {
    return (
        <div className="search-bar">

            <div className="search-field">
                <label>Job Title</label>
                <input
                    type="text"
                    placeholder="e.g. React Developer"
                />
            </div>

            <div className="search-field">
                <label>Location</label>
                <input
                    type="text"
                    placeholder="e.g. Pune"
                />
            </div>

            <button className="search-btn">
                Search Jobs
            </button>

        </div>
    );
}

export default SearchBar;
