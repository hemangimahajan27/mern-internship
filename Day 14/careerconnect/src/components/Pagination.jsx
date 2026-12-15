export default function Pagination({ pagination, onPageChange }) {
  if (!pagination || pagination.totalPages <= 1) return null;

  const { page, totalPages } = pagination;

  return (
    <nav className="pagination" aria-label="Pagination">
      <button type="button" className="btn" onClick={() => onPageChange(page - 1)} disabled={page <= 1}>
        ← Previous
      </button>
      <span aria-live="polite">Page {page} of {totalPages}</span>
      <button type="button" className="btn" onClick={() => onPageChange(page + 1)} disabled={page >= totalPages}>
        Next →
      </button>
    </nav>
  );
}
