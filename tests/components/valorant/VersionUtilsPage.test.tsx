import { afterEach, describe, expect, mock, test } from 'bun:test';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { VersionUtilsPage } from '@/sections/valorant/tools/versions/VersionUtilsPage';

describe('VersionUtilsPage', () => {
  const origFetch = globalThis.fetch;

  afterEach(() => {
    globalThis.fetch = origFetch;
  });

  test('renders loading, filtered release/PBE manifests, targets, copy actions, and error states', async () => {
    const writeText = mock(async (_t: string) => {});
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    globalThis.fetch = mock(async (input: string | URL | Request) => {
      const url = String(input);
      if (url.includes('manifests.json')) {
        return new Response(
          JSON.stringify([
            { manifest: 'AAA111', branch: 'release', version: '06.11.00.1' },
            { manifest: 'BBB222', branch: 'pbe', version: '06.08.00.2' },
          ]),
          { status: 200 },
        );
      }
      return new Response(
        JSON.stringify({
          order: ['6.11', '6.01'],
          data: {
            '6.11': { unreal_engine: '4.27', umodel: 'u', fmodel: 'GAME_Valorant_6_11' },
            '6.01': { unreal_engine: '4.26', umodel: 'u', fmodel: 'GAME_Valorant_6_01' },
          },
        }),
        { status: 200 },
      );
    }) as unknown as typeof fetch;

    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={qc}>
        <VersionUtilsPage />
      </QueryClientProvider>,
    );

    await waitFor(() =>
      expect(screen.getByText('[ENTER_VERSION_TO_SEARCH_MANIFESTS]')).toBeTruthy(),
    );

    const queryInput = screen.getByLabelText(/QUERY_VALORANT_VERSION/i);
    fireEvent.change(queryInput, { target: { value: '6' } });

    expect(screen.getByText('AAA111')).toBeTruthy();
    expect(screen.queryByText('BBB222')).toBeNull();
    expect(screen.getByText('GAME_Valorant_6_11')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /\[PBE: OFF\]/i }));
    expect(screen.getByText('BBB222')).toBeTruthy();

    fireEvent.click(screen.getByText('AAA111'));
    fireEvent.click(screen.getByRole('button', { name: /COPY_ALL/i }));
    fireEvent.click(screen.getByRole('button', { name: 'COPY' }));
    expect(writeText).toHaveBeenCalledTimes(3);

    fireEvent.change(queryInput, { target: { value: '99.99' } });
    expect(screen.getByText('[NO_MATCHING_MANIFESTS]')).toBeTruthy();

    globalThis.fetch = mock(
      async () => new Response('err', { status: 500 }),
    ) as unknown as typeof fetch;
    const errQc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={errQc}>
        <VersionUtilsPage />
      </QueryClientProvider>,
    );
    await waitFor(() =>
      expect(screen.getByText('[ERR // FAILED_TO_FETCH_MANIFESTS]')).toBeTruthy(),
    );
    expect(screen.getByText('[ERR // FAILED_TO_FETCH_UE_VERSIONS]')).toBeTruthy();
  });
});
