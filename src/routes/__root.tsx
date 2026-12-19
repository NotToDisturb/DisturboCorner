import { createRootRoute, Outlet } from '@tanstack/react-router';
import { NotFoundPage } from '@/sections/hub/pages/NotFoundPage';

export const Route = createRootRoute({
  component: () => <Outlet />,
  notFoundComponent: NotFoundPage,
});
