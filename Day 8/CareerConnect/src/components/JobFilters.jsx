export default function JobFilters({
  locations,
  employmentTypes,
  selectedLocation,
  selectedType,
  onLocationChange,
  onTypeChange,
  onClear,
  hasActiveFilters,
}) {
  return (
    <>
      <div className="field">
        <label htmlFor="filter-location">Location</label>
        <select
          id="filter-location"
          className="input"
          value={selectedLocation}
          onChange={(e) => onLocationChange(e.target.value)}
        >
          <option value="">All locations</option>
          {locations.map((location) => (
            <option key={location} value={location}>{location}</option>
          ))}
        </select>
      </div>

      <div className="field">
        <label htmlFor="filter-type">Employment type</label>
        <select
          id="filter-type"
          className="input"
          value={selectedType}
          onChange={(e) => onTypeChange(e.target.value)}
        >
          <option value="">All types</option>
          {employmentTypes.map((type) => (
            <option key={type} value={type}>{type}</option>
          ))}
        </select>
      </div>

      <div className="field field-action">
        <button type="button" className="btn ghost" onClick={onClear} disabled={!hasActiveFilters}>
          Clear filters
        </button>
      </div>
    </>
  );
}
