import React, { useState } from "react";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { cn } from "../../utils/cn";

export interface Column<T> {
  header: string;
  accessor: (item: T) => React.ReactNode;
  className?: string;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  pagination?: boolean;
  pageSize?: number;
  searchable?: boolean;
  searchPlaceholder?: string;
  searchFilter?: (item: T, query: string) => boolean;
}

export function DataTable<T>({
  columns,
  data,
  pagination = true,
  pageSize = 10,
  searchable = false,
  searchPlaceholder = "Search records...",
  searchFilter,
}: DataTableProps<T>) {
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  // Filter records
  const filteredData = searchable && searchFilter && searchQuery
    ? data.filter((item) => searchFilter(item, searchQuery))
    : data;

  // Paginate records
  const totalRecords = filteredData.length;
  const totalPages = pagination ? Math.ceil(totalRecords / pageSize) : 1;
  const startIndex = pagination ? (currentPage - 1) * pageSize : 0;
  const paginatedData = pagination ? filteredData.slice(startIndex, startIndex + pageSize) : filteredData;

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  return (
    <div className="flex flex-col gap-4 w-full">
      {/* Search Bar */}
      {searchable && (
        <div className="relative max-w-sm flex items-center">
          <Search className="absolute left-3 text-text-muted h-4 w-4" />
          <input
            type="text"
            placeholder={searchPlaceholder}
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1); // Reset page to 1
            }}
            className="w-full bg-surface border border-border rounded-lg pl-10 pr-4 py-2 text-sm text-text-primary placeholder:text-text-muted outline-none transition focus:border-primary focus:glow-blue"
          />
        </div>
      )}

      {/* Mobile app records */}
      <div className="mobile-record-list hidden flex-col gap-3">
        {paginatedData.length > 0 ? (
          paginatedData.map((row, rowIdx) => (
            <article key={rowIdx} className="rounded-2xl border border-border bg-surface p-4 shadow-card">
              <dl className="flex flex-col divide-y divide-border/50">
                {columns.map((col, colIdx) => (
                  <div key={colIdx} className="flex items-start justify-between gap-4 py-2.5 first:pt-0 last:pb-0">
                    <dt className="max-w-[38%] shrink-0 text-[9px] font-black uppercase tracking-[0.12em] text-text-muted">
                      {col.header}
                    </dt>
                    <dd className={cn("min-w-0 text-right text-xs text-text-primary", col.className)}>
                      {col.accessor(row)}
                    </dd>
                  </div>
                ))}
              </dl>
            </article>
          ))
        ) : (
          <div className="rounded-2xl border border-dashed border-border bg-surface px-5 py-12 text-center text-sm font-medium text-text-muted">
            No matching records found.
          </div>
        )}
      </div>

      {/* Desktop table grid */}
      <div className="desktop-record-table overflow-hidden border border-border rounded-xl bg-surface">
        <div className="overflow-x-auto w-full">
          <table className="min-w-full divide-y divide-border text-left text-sm">
            <thead className="bg-elevated text-xs font-semibold text-text-secondary uppercase tracking-wider border-b border-border">
              <tr>
                {columns.map((col, idx) => (
                  <th key={idx} className={cn("px-6 py-4.5 font-bold", col.className)}>
                    {col.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {paginatedData.length > 0 ? (
                paginatedData.map((row, rowIdx) => (
                  <tr key={rowIdx} className="hover:bg-elevated/40 transition duration-150">
                    {columns.map((col, colIdx) => (
                      <td key={colIdx} className={cn("px-6 py-4 text-text-primary", col.className)}>
                        {col.accessor(row)}
                      </td>
                    ))}
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={columns.length} className="px-6 py-12 text-center text-text-muted font-medium">
                    No matching records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination controls */}
      {pagination && totalPages > 1 && (
        <div className="flex items-center justify-between gap-3 text-sm px-1">
          <span className="text-text-secondary font-medium mobile-pagination-copy">
            Showing <strong className="text-text-primary">{startIndex + 1}</strong> to{" "}
            <strong className="text-text-primary">{Math.min(startIndex + pageSize, totalRecords)}</strong> of{" "}
            <strong className="text-text-primary">{totalRecords}</strong> records
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="p-1.5 rounded-lg border border-border bg-surface text-text-secondary hover:text-text-primary hover:border-text-secondary disabled:opacity-30 disabled:cursor-not-allowed transition"
              aria-label="Previous page"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="flex items-center text-text-primary font-bold px-1">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded-lg border border-border bg-surface text-text-secondary hover:text-text-primary hover:border-text-secondary disabled:opacity-30 disabled:cursor-not-allowed transition"
              aria-label="Next page"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
export default DataTable;
