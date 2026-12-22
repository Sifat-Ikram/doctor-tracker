"use client";

import { useEffect, useState } from "react";

// Returns a value that changes only after `delay` ms of no changes.
// Used so search inputs do not fire an API request on every keystroke.
export function useDebounce(value, delay = 350) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}
