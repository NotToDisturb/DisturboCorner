import { createFileRoute } from '@tanstack/react-router';
import { HubLayout } from '@/sections/hub/layout/HubLayout';
import { AboutPage } from '@/sections/hub/pages/AboutPage';

export const Route = createFileRoute('/about')({
  component: () => (
    <HubLayout>
      <AboutPage />
    </HubLayout>
  ),
});
