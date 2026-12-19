import { createFileRoute } from '@tanstack/react-router';
import { ValorantOverviewPage } from '@/sections/valorant/pages/ValorantOverviewPage';

export const Route = createFileRoute('/valorant/')({
  component: ValorantOverviewPage,
});
