import { SectionPlaceholder } from "@/components/layout/section-placeholder";

export default function ReturnsPage() {
  return (
    <SectionPlaceholder
      title="Returns"
      description="Analyze return rates, return reasons, and carrier return trends."
      phaseNote="Backed by orders, delivery_shipments, and status_mappings tables."
    />
  );
}
