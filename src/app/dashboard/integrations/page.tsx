import { SectionPlaceholder } from "@/components/layout/section-placeholder";

export default function IntegrationsPage() {
  return (
    <SectionPlaceholder
      title="Integrations"
      description="Manage Google Sheets and DHD EcoTrack connections (server-side credentials only)."
      phaseNote="Restricted to owner and admin roles via RLS."
    />
  );
}
