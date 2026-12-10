export default function SearchBar({ search, onSearchChange }) {
  return (
    <div className="field grow">
      <label htmlFor="candidate-search">Search candidates</label>
      <input
        id="candidate-search"
        type="search"
        className="input"
        placeholder="Search by name or position"
        value={search}
        onChange={(event) => onSearchChange(event.target.value)}
      />
    </div>
  );
}
