export default function Pagination({ page, totalPages, onPage, loading }) {
  const lastPage = Math.max(1, totalPages || 0);
  if (page === 1 && lastPage === 1) return null;

  return (
    <nav aria-label="Pagination" className="mt-5 flex flex-wrap items-center justify-center gap-4 text-sm">
      <button type="button" className="rounded-lg border px-3 py-2 disabled:opacity-50" disabled={loading || page <= 1} onClick={() => onPage(Math.min(page - 1, lastPage))}>
        Previous
      </button>
      <span aria-live="polite">Page {page} of {lastPage}</span>
      <button type="button" className="rounded-lg border px-3 py-2 disabled:opacity-50" disabled={loading || page >= lastPage} onClick={() => onPage(page + 1)}>
        Next
      </button>
    </nav>
  );
}
