export default function Pagination({ pagination, onPage }) {
  if (!pagination || pagination.pages <= 1) return pagination ? <p className="muted center-text">{pagination.total} total</p> : null;
  const { page, pages, total } = pagination;
  return (
    <div className="row center pager">
      <button className="btn btn-outline btn-sm" disabled={page <= 1} onClick={() => onPage(page - 1)}>← Prev</button>
      <span>Page {page} of {pages} · {total} total</span>
      <button className="btn btn-outline btn-sm" disabled={page >= pages} onClick={() => onPage(page + 1)}>Next →</button>
    </div>
  );
}
