import { useSyncExternalStore } from 'react';

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange);
  window.addEventListener('popstate', onChange);
  return () => {
    window.removeEventListener('hashchange', onChange);
    window.removeEventListener('popstate', onChange);
  };
}

/**
 * Share link hash for the current history entry. The inline script in index.html moves it from the
 * address bar into `history.state.shareHash` before any third-party script can read the URL.
 */
export function useShareHash(): string {
  return useSyncExternalStore(subscribe, () => window.history.state?.shareHash ?? '');
}
