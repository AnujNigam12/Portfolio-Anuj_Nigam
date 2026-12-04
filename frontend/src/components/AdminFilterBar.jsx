import React, { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';

/**
 * Shared search + tab filter for every admin list.
 *
 * Search runs on every keystroke (no debounce, no submit button).
 *
 * useAdminFilter(items, { searchText, getTabs })
 *   - searchText(item) -> string that is matched against the query
 *   - getTabs(items)   -> [{ value, label, match(item) }]  (first tab should be "All")
 *   Returns { query, setQuery, tab, setTab, tabs (with counts), filtered, isFiltering, reset }
 */
export const useAdminFilter = (items, { searchText, getTabs }) => {
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState('all');

  const baseTabs = useMemo(() => getTabs(items), [items]); // eslint-disable-line react-hooks/exhaustive-deps

  const tabs = useMemo(
    () => baseTabs.map((t) => ({ ...t, count: items.filter(t.match).length })),
    [baseTabs, items]
  );

  // If the active tab disappears (e.g. last item of a category deleted) fall back to "All"
  const activeTab = tabs.find((t) => t.value === tab) || tabs[0];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (activeTab && !activeTab.match(item)) return false;
      if (!q) return true;
      return String(searchText(item) || '').toLowerCase().includes(q);
    });
  }, [items, query, activeTab]); // eslint-disable-line react-hooks/exhaustive-deps

  const reset = () => {
    setQuery('');
    setTab('all');
  };

  return {
    query,
    setQuery,
    tab: activeTab ? activeTab.value : 'all',
    setTab,
    tabs,
    filtered,
    isFiltering: query.trim() !== '' || (activeTab && activeTab.value !== 'all'),
    reset,
  };
};

// Joins any mix of strings / arrays / numbers into one searchable string
export const joinSearch = (...parts) =>
  parts
    .flat(2)
    .filter((p) => p !== undefined && p !== null && p !== false)
    .join(' ');

const AdminFilterBar = ({ query, onQueryChange, placeholder = 'Search...', tabs = [], activeTab, onTabChange }) => (
  <div className="space-y-3">
    <div className="relative">
      <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
      <input
        type="text"
        value={query}
        onChange={(e) => onQueryChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-white dark:bg-gray-900 text-sm text-gray-900 dark:text-white border border-gray-200 dark:border-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
      {query && (
        <button
          type="button"
          onClick={() => onQueryChange('')}
          aria-label="Clear search"
          className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-lg text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>

    {tabs.length > 1 && (
      <div className="flex items-center gap-2 overflow-x-auto pb-1" role="tablist">
        {tabs.map((t) => {
          const active = t.value === activeTab;
          return (
            <button
              key={t.value}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onTabChange(t.value)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap flex items-center gap-1.5 transition ${
                active
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                  : 'bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
              }`}
            >
              <span>{t.label}</span>
              <span
                className={`px-1.5 rounded-md text-[10px] font-bold ${
                  active ? 'bg-white/20 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400'
                }`}
              >
                {t.count}
              </span>
            </button>
          );
        })}
      </div>
    )}
  </div>
);

export const NoResults = ({ onReset, label = 'No results match your search or filter.' }) => (
  <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-10 text-center text-gray-500 space-y-3">
    <Search className="w-10 h-10 text-gray-400 mx-auto" />
    <p className="text-sm font-semibold">{label}</p>
    <button type="button" onClick={onReset} className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold">
      Clear filters
    </button>
  </div>
);

export default AdminFilterBar;
