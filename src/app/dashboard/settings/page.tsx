import { SectionPlaceholder } from "@/components/layout/section-placeholder";

export default function SettingsPage() {
  return (
    <SectionPlaceholder
      title="Settings"
      description="Tenant configuration, team memberships, and role-based access control."
      phaseNote="Backed by tenants, memberships, and audit_logs tables."
    />
  );
}
