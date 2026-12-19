import { createFileRoute, redirect } from '@tanstack/react-router';

export const Route = createFileRoute('/soh-script')({
  beforeLoad: () => {
    throw redirect({ to: '/valorant/soh-script', replace: true });
  },
});
