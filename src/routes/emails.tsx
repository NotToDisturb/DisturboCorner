import { createFileRoute, redirect } from '@tanstack/react-router';

export const Route = createFileRoute('/emails')({
  beforeLoad: () => {
    throw redirect({ to: '/valorant/emails', replace: true });
  },
});
