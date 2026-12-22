import { afterEach, describe, expect, mock, test } from 'bun:test';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createMemoryHistory, createRouter, RouterProvider } from '@tanstack/react-router';
import { act, render, screen, waitFor } from '@testing-library/react';
import { bootstrapApp, mountApp } from '@/app/main';
import { AppProviders, router as appRouter } from '@/app/providers';
import { routeTree } from '@/generated/routeTree.gen';

describe('App bootstrap, providers & full TanStack route tree', () => {
  const origGtag = window.gtag;
  const origFetch = globalThis.fetch;

  afterEach(() => {
    window.gtag = origGtag;
    globalThis.fetch = origFetch;
  });

  test('mountApp throws when root element is missing and bootstrapApp mounts when #root exists', async () => {
    expect(() => mountApp(null)).toThrow('Root element #root not found');

    const gtagSpy = mock(() => {});
    window.gtag = gtagSpy;

    const root = document.createElement('div');
    root.id = 'root';
    document.body.appendChild(root);

    await act(async () => {
      bootstrapApp();
      await appRouter.navigate({ to: '/about' });
    });

    await waitFor(() => expect(screen.getByText('ABOUT DISTURBO')).toBeTruthy());
    expect(gtagSpy).toHaveBeenCalled();
    root.remove();
  });

  test('AppProviders syncs document.title for trailing slashes and 404 routes', async () => {
    const gtagSpy = mock(() => {});
    window.gtag = gtagSpy;

    const { unmount } = render(<AppProviders />);
    await act(async () => {
      await appRouter.navigate({ to: '/about/' as '/', hash: 'title=Secret' });
    });
    await waitFor(() => expect(document.title).toContain('ABOUT'));

    await act(async () => {
      await appRouter.navigate({ to: '/does-not-exist-404' as '/' });
    });
    await waitFor(() => expect(screen.getByText('404 // SECTOR_NOT_FOUND')).toBeTruthy());
    expect(document.title).toContain('404');

    await act(async () => {
      await appRouter.navigate({ to: '/' });
    });
    unmount();

    // Share links keep visitor text in the hash; analytics must never receive it
    expect(gtagSpy).toHaveBeenCalled();
    expect(JSON.stringify(gtagSpy.mock.calls)).not.toContain('#');
  });

  test('executes all file-based routes including the 4 legacy tool redirects', async () => {
    globalThis.fetch = mock(
      async () => new Response('[]', { status: 200 }),
    ) as unknown as typeof fetch;

    const visit = async (path: string, expectedPath: string) => {
      const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
      const router = createRouter({
        routeTree,
        history: createMemoryHistory({ initialEntries: [path] }),
      });
      const view = render(
        <QueryClientProvider client={qc}>
          <RouterProvider router={router} />
        </QueryClientProvider>,
      );
      await waitFor(() => expect(router.state.location.pathname).toBe(expectedPath));
      view.unmount();
    };

    await visit('/', '/');
    await visit('/about', '/about');
    await visit('/valorant', '/valorant');
    await visit('/valorant/emails', '/valorant/emails');
    await visit('/valorant/dossiers', '/valorant/dossiers');
    await visit('/valorant/soh-script', '/valorant/soh-script');
    await visit('/valorant/versions', '/valorant/versions');
    await visit('/valorant/legal', '/valorant/legal');

    await visit('/emails', '/valorant/emails');
    await visit('/dossiers', '/valorant/dossiers');
    await visit('/soh-script', '/valorant/soh-script');
    await visit('/versions', '/valorant/versions');
  });
});
