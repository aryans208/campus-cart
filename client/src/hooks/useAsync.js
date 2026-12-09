import { useCallback, useEffect, useRef, useState } from 'react';
import { getErrorMessage } from '../api/axios';

// Runs an async loader whenever `deps` change and exposes { data, loading, error, reload }.
// Stale responses (from an earlier request) are ignored, which prevents flicker when filters change quickly.
export default function useAsync(loader, deps = []) {
  const [state, setState] = useState({ data: null, loading: true, error: null });
  const counter = useRef(0);

  const run = useCallback(() => {
    const id = ++counter.current;
    setState((s) => ({ ...s, loading: true, error: null }));
    loader()
      .then((data) => id === counter.current && setState({ data, loading: false, error: null }))
      .catch((err) => id === counter.current && setState({ data: null, loading: false, error: getErrorMessage(err), status: err.response?.status }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    run();
    return () => {
      counter.current++;
    };
  }, [run]);

  return { ...state, reload: run };
}
