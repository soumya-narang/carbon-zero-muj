'use client';

import { useEffect, useEffectEvent, useState } from 'react';

/**
 * Loads data whenever `key` changes.
 * `fetcher` is an async function returning the data; `key` is a string describing
 * the request (e.g. its URL), so a new key triggers a new load.
 * Returns { data, error, loading, reload }.
 */
export function useApiData(fetcher, key) {
  const [nonce, setNonce] = useState(0);
  const [state, setState] = useState({ key: null, data: null, error: '' });
  const requestKey = `${key}#${nonce}`;
  const run = useEffectEvent(() => fetcher());

  useEffect(() => {
    let cancelled = false;
    run().then(
      (data) => !cancelled && setState({ key: requestKey, data, error: '' }),
      (err) => !cancelled && setState({ key: requestKey, data: null, error: err.message })
    );
    return () => {
      cancelled = true;
    };
  }, [requestKey]);

  return {
    data: state.data,
    error: state.error,
    loading: state.key !== requestKey,
    reload: () => setNonce((n) => n + 1),
  };
}
