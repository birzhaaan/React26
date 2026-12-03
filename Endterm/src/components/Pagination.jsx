export default function Pagination({ page, totalPages, total, pageSize, onPage }) {
  if (totalPages <= 1) return null;

  const window = [];
  const add = (value) => {
    if (!window.includes(value) && value >= 1 && value <= totalPages) window.push(value);
  };

  add(1);
  for (let offset = -1; offset <= 1; offset += 1) add(page + offset);
  add(totalPages);
  window.sort((a, b) => a - b);

  const from = (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);

  return (
    <nav className="pagination" aria-label="Pagination">
      <button type="button" className="btn btn-ghost" onClick={() => onPage(page - 1)} disabled={page <= 1}>
        ← Prev
      </button>

      <ul>
        {window.map((value, index) => (
          <li key={value}>
            {index > 0 && value - window[index - 1] > 1 && <span className="gap">…</span>}
            <button
              type="button"
              className={`page-btn ${value === page ? "is-current" : ""}`}
              aria-current={value === page ? "page" : undefined}
              onClick={() => onPage(value)}
            >
              {value}
            </button>
          </li>
        ))}
      </ul>

      <button
        type="button"
        className="btn btn-ghost"
        onClick={() => onPage(page + 1)}
        disabled={page >= totalPages}
      >
        Next →
      </button>

      <p className="pagination-range">
        {from}–{to} of {total}
      </p>
    </nav>
  );
}
