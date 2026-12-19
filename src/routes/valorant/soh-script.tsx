import { createFileRoute } from '@tanstack/react-router';
import { SoHScriptPage } from '@/sections/valorant/tools/soh-script/SoHScriptPage';

export const Route = createFileRoute('/valorant/soh-script')({
  component: SoHScriptPage,
});
