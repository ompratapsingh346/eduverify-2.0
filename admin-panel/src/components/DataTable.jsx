import React, { useState, useMemo } from 'react';
import { Search, ChevronUp, ChevronDown, ChevronsLeft, ChevronsRight, ChevronLeft, ChevronRight } from 'lucide-react';
import StatusBadge from './StatusBadge';

/**
 * Reusable DataTable component
 * Props:
 *  - columns: [{ key, label, render?, sortable?, width? }]
 *  - data: array of row objects
 *  - loading: bool
 *  - searchable: bool (shows search bar)
 *  - searchPlaceholder: string
 *  - pageSize: number (default 10)
 *  - onRowClick: fn(row)
 *  - emptyMessage: string
 *  - actions: fn(row) => ReactNode
 */
export default function DataTable({
  columns = [],
  data = [],
  loading = false,
  searchable = false,
  searchPlaceholder = 'Search...',
  pageSize = 10,
  onRowClick,
  emptyMessage = 'No records found',
  actions,
  stickyHeader = true,
}) {
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState(null);
  const [sortDir, setSortDir] = useState('asc');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(new Set());

  const filtered = useMemo(() => {
    if (!search) return data;
    const q = search.toLowerCase();
    return data.filter(row =>
      columns.some(col => {
        const val = row[col.key];
        return val && String(val).toLowerCase().includes(q);
      })
    );
  }, [data, search, columns]);

  const sorted = useMemo(() => {
    if (!sortKey) return filtered;
    return [...filtered].sort((a, b) => {
      const av = a[sortKey], bv = b[sortKey];
      if (av == null) return 1;
      if (bv == null) return -1;
      const cmp = String(av).localeCompare(String(bv), undefined, { numeric: true });
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [filtered, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const pageData = sorted.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const handleSort = (key) => {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('asc'); }
  };

  const toggleSelect = (id) => {
    setSelected(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        {searchable && (
          <div className="p-4 border-b border-slate-100">
            <div className="h-8 w-64 rounded-lg shimmer" />
          </div>
        )}
        <div className="divide-y divide-slate-100">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="p-4 flex gap-4">
              {columns.map((c, j) => (
                <div key={j} className="h-4 rounded shimmer flex-1" style={{ maxWidth: c.width || '100%' }} />
              ))}
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden flex flex-col">
      {/* Search bar */}
      {searchable && (
        <div className="px-4 py-3 border-b border-slate-100 flex items-center gap-2">
          <div className="relative flex-1 max-w-xs">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1); }}
              placeholder={searchPlaceholder}
              className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20"
            />
          </div>
          <span className="text-[11px] text-slate-400 font-medium ml-auto">{sorted.length} record{sorted.length !== 1 ? 's' : ''}</span>
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto flex-1">
        <table className="w-full text-left border-collapse text-xs">
          <thead className={`bg-slate-50 border-b border-slate-200 ${stickyHeader ? 'sticky top-0 z-10' : ''}`}>
            <tr>
              {columns.map(col => (
                <th
                  key={col.key}
                  className={`py-2.5 px-4 text-[10px] font-bold uppercase tracking-wider text-slate-500 whitespace-nowrap ${col.sortable ? 'cursor-pointer select-none hover:text-slate-800' : ''}`}
                  style={{ width: col.width }}
                  onClick={col.sortable ? () => handleSort(col.key) : undefined}
                >
                  <span className="flex items-center gap-1">
                    {col.label}
                    {col.sortable && (
                      <span className="flex flex-col">
                        <ChevronUp className={`w-2.5 h-2.5 -mb-0.5 ${sortKey === col.key && sortDir === 'asc' ? 'text-indigo-600' : 'text-slate-300'}`} />
                        <ChevronDown className={`w-2.5 h-2.5 ${sortKey === col.key && sortDir === 'desc' ? 'text-indigo-600' : 'text-slate-300'}`} />
                      </span>
                    )}
                  </span>
                </th>
              ))}
              {actions && <th className="py-2.5 px-4 text-right text-[10px] font-bold uppercase tracking-wider text-slate-500">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {pageData.length === 0 ? (
              <tr>
                <td colSpan={columns.length + (actions ? 1 : 0)} className="py-16 text-center">
                  <p className="text-sm font-medium text-slate-400">{emptyMessage}</p>
                </td>
              </tr>
            ) : (
              pageData.map((row, i) => (
                <tr
                  key={row.id || i}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  className={`border-b border-slate-100 data-row ${onRowClick ? 'cursor-pointer' : ''}`}
                >
                  {columns.map(col => (
                    <td key={col.key} className="py-3 px-4 text-slate-700 align-middle" style={{ width: col.width }}>
                      {col.render ? col.render(row[col.key], row) : (
                        col.key === 'status' ? <StatusBadge status={row[col.key]} /> : (
                          <span className={col.mono ? 'font-mono font-medium text-slate-900' : ''}>
                            {row[col.key] ?? '—'}
                          </span>
                        )
                      )}
                    </td>
                  ))}
                  {actions && (
                    <td className="py-3 px-4 text-right align-middle">
                      <div onClick={e => e.stopPropagation()}>{actions(row)}</div>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {sorted.length > pageSize && (
        <div className="px-4 py-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 bg-slate-50/50">
          <span>Page {currentPage} of {totalPages} ({sorted.length} records)</span>
          <div className="flex items-center gap-1">
            <PagBtn onClick={() => setPage(1)} disabled={currentPage === 1}><ChevronsLeft className="w-3.5 h-3.5" /></PagBtn>
            <PagBtn onClick={() => setPage(p => p - 1)} disabled={currentPage === 1}><ChevronLeft className="w-3.5 h-3.5" /></PagBtn>
            <PagBtn onClick={() => setPage(p => p + 1)} disabled={currentPage === totalPages}><ChevronRight className="w-3.5 h-3.5" /></PagBtn>
            <PagBtn onClick={() => setPage(totalPages)} disabled={currentPage === totalPages}><ChevronsRight className="w-3.5 h-3.5" /></PagBtn>
          </div>
        </div>
      )}
    </div>
  );
}

function PagBtn({ children, onClick, disabled }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-200 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
    >
      {children}
    </button>
  );
}
