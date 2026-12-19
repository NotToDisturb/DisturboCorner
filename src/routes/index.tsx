import { createFileRoute } from '@tanstack/react-router';
import { HubLayout } from '@/sections/hub/layout/HubLayout';
import { HomePage } from '@/sections/hub/pages/HomePage';

export const Route = createFileRoute('/')({
  component: () => (
    <HubLayout>
      <HomePage />
    </HubLayout>
  ),
});
