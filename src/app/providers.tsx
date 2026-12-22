import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createRouter, RouterProvider } from '@tanstack/react-router';
import { useEffect } from 'react';
import { normalizePath } from '@/common/utils/path';
import { routeTree } from '@/generated/routeTree.gen';
import { ROUTE_MANIFEST } from '@/sections/registry';

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 10,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

export const router = createRouter({
  routeTree,
  defaultPreload: 'intent',
  scrollRestoration: true,
});

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

const routeMetaByPath = new Map(ROUTE_MANIFEST.map((entry) => [entry.path, entry]));

function syncMetaAndAnalytics(pathname: string, searchStr: string) {
  const meta = routeMetaByPath.get(normalizePath(pathname));
  document.title = meta?.title ?? '404 // SECTOR_NOT_FOUND // DISTURBO.ME';

  if (typeof window.gtag === 'function') {
    // Leave out the URL hash: share links keep the visitor's own text there
    const pageLocation = `${window.location.origin}${pathname}${searchStr}`;
    window.gtag('set', { page_location: pageLocation });
    window.gtag('event', 'page_view', {
      page_path: `${pathname}${searchStr}`,
      page_title: document.title,
      page_location: pageLocation,
    });
  }
}

export function AppProviders() {
  useEffect(() => {
    syncMetaAndAnalytics(window.location.pathname, window.location.search);

    return router.subscribe('onResolved', (event) => {
      syncMetaAndAnalytics(event.toLocation.pathname, event.toLocation.searchStr);
    });
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  );
}
