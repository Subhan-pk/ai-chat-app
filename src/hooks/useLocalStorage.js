import { useCallback, useState } from 'react';

/** useState persisted to localStorage. Safe against quota/parse errors. */
export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const stored = window.localStorage.getItem(key);
      return stored !== null ? JSON.parse(stored) : initialValue;
    } catch {
      return initialValue;
    }
  });

  const setStoredValue = useCallback(
    (next) => {
      setValue((prev) => {
        const resolved = typeof next === 'function' ? next(prev) : next;
        try {
          window.localStorage.setItem(key, JSON.stringify(resolved));
        } catch {
          // Quota exceeded or storage unavailable — keep state in memory.
        }
        return resolved;
      });
    },
    [key],
  );

  return [value, setStoredValue];
}
