import { createFileRoute } from '@tanstack/react-router';
import { ValorantLegalPage } from '@/sections/valorant/pages/ValorantLegalPage';

export const Route = createFileRoute('/valorant/legal')({
  component: ValorantLegalPage,
});
