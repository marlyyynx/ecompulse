import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PackageCheck, RotateCcw, Truck, PhoneCall } from "lucide-react";

const PLACEHOLDER_METRICS = [
  {
    title: "Confirmed Orders",
    value: "—",
    subtitle: "Placeholder — awaiting Google Sheets sync",
    icon: PhoneCall,
  },
  {
    title: "Delivery Rate",
    value: "—",
    subtitle: "Placeholder — awaiting DHD EcoTrack integration",
    icon: Truck,
  },
  {
    title: "Return Rate",
    value: "—",
    subtitle: "Placeholder — awaiting status mappings",
    icon: RotateCcw,
  },
  {
    title: "Active Products",
    value: "—",
    subtitle: "Placeholder — awaiting order ingestion",
    icon: PackageCheck,
  },
];

const PLACEHOLDER_RECENT_ORDERS = [
  {
    internalId: "00000000-0000-0000-0000-000000000001",
    youcanId: "YC-DEMO-1001",
    wilaya: "16 - Alger / الجزائر",
    method: "Home",
    product: "Sample Product (Demo)",
    status: "Placeholder",
  },
  {
    internalId: "00000000-0000-0000-0000-000000000002",
    youcanId: "YC-DEMO-1002",
    wilaya: "25 - Constantine / قسنطينة",
    method: "Stopdesk",
    product: "Produit Exemple (Démo)",
    status: "Placeholder",
  },
];

export default function DashboardOverviewPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Overview
          </h1>
          <p className="text-sm text-slate-500">
            Multi-tenant analytics foundation for Algerian e-commerce operations.
          </p>
        </div>
        <Badge variant="warning">Phase 1 Foundation — Placeholder View</Badge>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {PLACEHOLDER_METRICS.map((metric) => {
          const Icon = metric.icon;
          return (
            <Card key={metric.title}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-slate-600">
                  {metric.title}
                </CardTitle>
                <Icon className="h-4 w-4 text-slate-400" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-slate-900">
                  {metric.value}
                </div>
                <p className="mt-1 text-xs text-slate-500">{metric.subtitle}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Order Identifier Separation (Demo Schema)</CardTitle>
              <CardDescription>
                Illustrates internal UUID, YouCan ID, and Arabic/French/English
                wilaya rendering. Not live customer data.
              </CardDescription>
            </div>
            <Badge variant="secondary">Demo Only</Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <th className="py-3 pr-4 font-medium">YouCan ID</th>
                  <th className="py-3 pr-4 font-medium">Wilaya (AR/FR)</th>
                  <th className="py-3 pr-4 font-medium">Method</th>
                  <th className="py-3 pr-4 font-medium">Product</th>
                  <th className="py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {PLACEHOLDER_RECENT_ORDERS.map((row) => (
                  <tr key={row.internalId} className="text-slate-700">
                    <td className="py-3 pr-4 font-mono text-xs">{row.youcanId}</td>
                    <td className="py-3 pr-4" dir="auto">
                      {row.wilaya}
                    </td>
                    <td className="py-3 pr-4">{row.method}</td>
                    <td className="py-3 pr-4" dir="auto">
                      {row.product}
                    </td>
                    <td className="py-3">
                      <Badge variant="outline">{row.status}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
