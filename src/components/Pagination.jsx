function Pagination({ currentPage, totalResults, pageSize = 10, onPageChange }) {
  // OMDb API accepts page 1..100 (maximum 1,000 results)
  const totalPages = Math.min(100, Math.ceil(totalResults / pageSize));
  if (totalPages <= 1) return null;

  const start = Math.max(1, currentPage - 2);
  const end = Math.min(totalPages, start + 4);
  const adjustedStart = Math.max(1, end - 4);
  const pages = [];
  for (let p = adjustedStart; p <= end; p += 1) {
    pages.push(p);
  }

  return (
    <nav className="pagination" aria-label="Search results pagination">
      <button
        type="button"
        className="page-btn"
        disabled={currentPage <= 1}
        onClick={() => onPageChange(currentPage - 1)}
      >
        &larr; Prev
      </button>

      {adjustedStart > 1 && (
        <>
          <button
            type="button"
            className="page-btn"
            onClick={() => onPageChange(1)}
          >
            1
          </button>
          {adjustedStart > 2 && <span className="page-ellipsis">&hellip;</span>}
        </>
      )}

      {pages.map((page) => (
        <button
          key={page}
          type="button"
          className={page === currentPage ? 'page-btn active' : 'page-btn'}
          aria-current={page === currentPage ? 'page' : undefined}
          onClick={() => onPageChange(page)}
        >
          {page}
        </button>
      ))}

      {end < totalPages && (
        <>
          {end < totalPages - 1 && <span className="page-ellipsis">&hellip;</span>}
          <button
            type="button"
            className="page-btn"
            onClick={() => onPageChange(totalPages)}
          >
            {totalPages}
          </button>
        </>
      )}

      <button
        type="button"
        className="page-btn"
        disabled={currentPage >= totalPages}
        onClick={() => onPageChange(currentPage + 1)}
      >
        Next &rarr;
      </button>
    </nav>
  );
}

export default Pagination;
