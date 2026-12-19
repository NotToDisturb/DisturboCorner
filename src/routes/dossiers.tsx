import { createFileRoute, redirect } from '@tanstack/react-router';

export const Route = createFileRoute('/dossiers')({
  beforeLoad: () => {
    throw redirect({ to: '/valorant/dossiers', replace: true });
  },
});
