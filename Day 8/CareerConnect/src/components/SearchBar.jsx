export default function SearchBar({ searchTerm, onSearchChange }) {
  const handleChange = (event) => onSearchChange(event.target.value);

  return (
    <div className="field">
      <label htmlFor="job-search">Search by job title</label>
      <input
        id="job-search"
        type="text"
        className="input"
        placeholder="e.g. React, Developer, Designer"
        value={searchTerm}
        onChange={handleChange}
      />
    </div>
  );
}
