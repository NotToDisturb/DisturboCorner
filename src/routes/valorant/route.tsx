import { createFileRoute, Outlet } from '@tanstack/react-router';
import { ValorantLayout } from '@/sections/valorant/layout/ValorantLayout';

export const Route = createFileRoute('/valorant')({
  component: () => (
    <ValorantLayout>
      <Outlet />
    </ValorantLayout>
  ),
});
