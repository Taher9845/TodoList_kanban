import React, { useState, useEffect, useCallback } from 'react';
import { Search } from 'lucide-react';

interface SearchBarProps {
  onSearch: (query: string) => void;
}

const SearchBar: React.FC<SearchBarProps> = React.memo(({ onSearch }) => {
  const [query, setQuery] = useState('');
  const inputId = 'kanban-search-input';

  useEffect(() => {
    const debounce = setTimeout(() => {
      onSearch(query.trim());
    }, 300);
    return () => clearTimeout(debounce);
  }, [query, onSearch]);

  const handleShortcut = useCallback((e: KeyboardEvent) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      document.getElementById(inputId)?.focus();
    }
  }, []);

  useEffect(() => {
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, [handleShortcut]);

  return (
    <div className="relative w-full md:w-96">
      <Search
        size={18}
        className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
        aria-hidden="true"
      />
      <input
        id={inputId}
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search tasks by title, tag, or assignee... (Ctrl+K)"
        aria-label="Search tasks"
        className="w-full py-2 pl-9 pr-3 border border-neutral-300 rounded-lg 
                   text-sm placeholder:text-neutral-400 outline-none
                   focus:border-primary-400 focus:ring-2 focus:ring-primary-500
                   transition-all"
      />
      {query && (
        <button
          onClick={() => setQuery('')}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600"
          aria-label="Clear search"
        >
          ✕
        </button>
      )}
    </div>
  );
});

SearchBar.displayName = 'SearchBar';
export default SearchBar;
