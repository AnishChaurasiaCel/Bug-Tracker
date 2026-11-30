import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  page: number;
  totalPages: number;
  total: number;
  onPageChange: (page: number) => void;
}

export default function Pagination({ page, totalPages, total, onPageChange }: PaginationProps) {
  return (
    <div className="flex items-center justify-between border-t border-line px-4 py-3">
      <span className="text-sm text-fg-subtle">{total.toLocaleString()} total</span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          className="flex items-center gap-1 rounded-md border border-line px-2 py-1 text-sm text-fg-muted hover:bg-surface-hover disabled:opacity-40"
        >
          <ChevronLeft size={16} />
          Prev
        </button>
        <span className="text-sm text-fg-muted">
          Page {page} of {totalPages}
        </span>
        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          className="flex items-center gap-1 rounded-md border border-line px-2 py-1 text-sm text-fg-muted hover:bg-surface-hover disabled:opacity-40"
        >
          Next
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}
