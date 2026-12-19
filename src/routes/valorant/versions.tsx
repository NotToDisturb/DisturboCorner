import { createFileRoute } from '@tanstack/react-router';
import { VersionUtilsPage } from '@/sections/valorant/tools/versions/VersionUtilsPage';

export const Route = createFileRoute('/valorant/versions')({
  component: VersionUtilsPage,
});
