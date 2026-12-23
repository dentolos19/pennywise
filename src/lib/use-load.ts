import { useCallback, useEffect, useEffectEvent, useState } from "react";

import { useAuth } from "#/components/contexts/auth-context";

/**
 * Loads a page's data in the browser, again whenever `key` changes. A failure also checks the session, so someone whose
 * session ended sees the sign-in page instead of an error.
 */
export function useLoad<T>(load: () => Promise<T>, key = "") {
  const auth = useAuth();
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<{ data?: T; failed: boolean; loading: boolean }>({ failed: false, loading: true });

  const start = useEffectEvent(load);
  const checkSession = useEffectEvent(() => void auth.refresh());

  useEffect(() => {
    let active = true;
    setState({ failed: false, loading: true });
    start()
      .then((data) => {
        if (active) setState({ data, failed: false, loading: false });
      })
      .catch(() => {
        if (!active) return;
        setState({ failed: true, loading: false });
        checkSession();
      });
    return () => {
      active = false;
    };
  }, [key, attempt]);

  const retry = useCallback(() => setAttempt((current) => current + 1), []);
  const setData = useCallback(
    (update: (data: T) => T) =>
      setState((current) => (current.data === undefined ? current : { ...current, data: update(current.data) })),
    [],
  );

  return { ...state, retry, setData };
}
