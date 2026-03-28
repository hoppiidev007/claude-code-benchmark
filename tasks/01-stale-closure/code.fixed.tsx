import { useState, useEffect, useCallback } from "react";

export function useDebounce(callback: (value: string) => void, delay: number) {
  const [value, setValue] = useState("");

  // BUG: callback is captured at initial render — stale closure
  useEffect(() => {
    const timer = setTimeout(() => {
      callback(value);
    }, delay);
    return () => clearTimeout(timer);
  }, [value, delay, callback]);

  return setValue;
}

export function SearchBox({
  onSearch,
}: {
  onSearch: (query: string) => void;
}) {
  const setQuery = useDebounce(onSearch, 300);

  return (
    <input
      data-testid="search-input"
      onChange={(e) => setQuery(e.target.value)}
      placeholder="Search..."
    />
  );
}
