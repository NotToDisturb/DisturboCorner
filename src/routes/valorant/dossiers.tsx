import { createFileRoute } from '@tanstack/react-router';
import { DossierGeneratorPage } from '@/sections/valorant/tools/dossiers/DossierGeneratorPage';

export const Route = createFileRoute('/valorant/dossiers')({
  component: DossierGeneratorPage,
});
