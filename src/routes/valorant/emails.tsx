import { createFileRoute } from '@tanstack/react-router';
import { EmailGeneratorPage } from '@/sections/valorant/tools/emails/EmailGeneratorPage';

export const Route = createFileRoute('/valorant/emails')({
  component: EmailGeneratorPage,
});
