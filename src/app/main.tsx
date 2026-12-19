import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@/app/design-system.css';
import { AppProviders } from '@/app/providers';

export function mountApp(rootEl: HTMLElement | null): void {
  if (!rootEl) {
    throw new Error('Root element #root not found');
  }

  createRoot(rootEl).render(
    <StrictMode>
      <AppProviders />
    </StrictMode>,
  );
}

export function bootstrapApp(): void {
  const container = document.getElementById('root');
  if (container) {
    mountApp(container);
  }
}

bootstrapApp();
