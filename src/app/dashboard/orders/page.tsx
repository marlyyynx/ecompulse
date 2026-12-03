import { SectionPlaceholder } from "@/components/layout/section-placeholder";

export default function OrdersPage() {
  return (
    <SectionPlaceholder
      title="Orders"
      description="Unified order ledger with strict separation of YouCan, Ecotrack, and DHD identifiers."
      phaseNote="Backed by orders table with tenant-scoped RLS."
    />
  );
}
