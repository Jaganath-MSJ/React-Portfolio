import { useEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';
import { scrollToId } from '@/shared/lib/scrollToId';

/**
 * Decides where a page starts after navigation: the section asked for by a menu
 * link on another page (`state.scrollTo`) or by a `/#Section` link, otherwise
 * the top. Back, forward and reload keep the position the browser restores.
 */
export function useRouteScroll() {
  const { pathname, hash, state } = useLocation();
  const navigationType = useNavigationType();
  const firstLoad = useRef(true);

  useEffect(() => {
    const isFirstLoad = firstLoad.current;
    firstLoad.current = false;
    const hashId = hash.slice(1);

    if (navigationType === 'POP') {
      // sections don't exist yet when the browser looks for the hash itself
      if (isFirstLoad && hashId) scrollToId(hashId, 'instant');
      return;
    }

    const target = (state as { scrollTo?: string } | null)?.scrollTo;
    if (target) scrollToId(target);
    else scrollToId(hashId || 'top', 'instant');
  }, [pathname, hash, state, navigationType]);
}
