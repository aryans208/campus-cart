import { useCallback } from 'react';
import { RECENT_KEY } from '../constants';

const read = () => {
  try {
    return JSON.parse(localStorage.getItem(RECENT_KEY)) || [];
  } catch {
    return [];
  }
};

// Recently viewed is a per-browser convenience (works for guests too), not security-sensitive data.
export const getRecentIds = () => read();

export default function useRecentlyViewed() {
  const add = useCallback((id) => {
    const next = [id, ...read().filter((x) => x !== id)].slice(0, 10);
    localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  }, []);
  return { add };
}
