import { useEffect } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';

/**
 * For a list the api pages by ?page=. Deciding the last row of the last page leaves that page empty while
 * others still wait: go to the page that is last now, keeping the rest of the URL and what the shell was
 * told to say. `read` is the page as the api answered it, null until then; it must keep its identity
 * between renders.
 */
export function useLeaveEmptyPage(read: { items: unknown[]; page: number; pageSize: number; total: number } | null) {
  const [params, setParams] = useSearchParams();
  const location = useLocation();
  useEffect(() => {
    if (!read) return;
    const asked = Number(params.get('page')) || 1;
    const last = Math.ceil(read.total / read.pageSize);
    // An answer for another page than the URL's is the one being replaced.
    if (read.page !== asked || read.items.length || read.total === 0 || last >= asked) return;
    const next = new URLSearchParams(params);
    next.set('page', String(last));
    setParams(next, { replace: true, state: location.state });
  }, [read, params, setParams, location.state]);
}

/** A list's overflow state — the api's pages, previous and next. Nothing at all for a single page. */
export function Pager({ page, pageSize, total, onPage }: { page: number; pageSize: number; total: number; onPage: (n: number) => void }) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (pages <= 1) return null;
  return (
    <nav className="actions pager" aria-label="แบ่งหน้า">
      <button type="button" className="btn btn-secondary" disabled={page <= 1} onClick={() => onPage(page - 1)}>
        หน้าก่อน
      </button>
      <span className="help">หน้า {page} จาก {pages}</span>
      <button type="button" className="btn btn-secondary" disabled={page >= pages} onClick={() => onPage(page + 1)}>
        หน้าถัดไป
      </button>
    </nav>
  );
}
