import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Closes an open modal whenever the route/tab changes so no stale
 * page-specific modal lingers after navigating away.
 */
export function useAutoCloseOnRouteChange(isOpen: boolean, onClose: () => void) {
  const location = useLocation();
  const mounted = useRef(false);
  const prevPathname = useRef(location.pathname);
  const onCloseRef = useRef(onClose);
  const isOpenRef = useRef(isOpen);

  onCloseRef.current = onClose;
  isOpenRef.current = isOpen;

  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      prevPathname.current = location.pathname;
      return;
    }
    if (location.pathname !== prevPathname.current) {
      prevPathname.current = location.pathname;
      if (isOpenRef.current) onCloseRef.current();
    }
  }, [location.pathname]);
}
