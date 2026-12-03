import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface SectionPlaceholderProps {
  title: string;
  description: string;
  phaseNote: string;
}

export function SectionPlaceholder({
  title,
  description,
  phaseNote,
}: SectionPlaceholderProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            {title}
          </h1>
          <p className="text-sm text-slate-500">{description}</p>
        </div>
        <Badge variant="outline">Phase 1 Foundation</Badge>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{title} Module</CardTitle>
          <CardDescription>{phaseNote}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50 p-8 text-center text-sm text-slate-500">
            Database schema and tenant-isolated RLS policies are ready.
            Analytics and ingestion workflows will be enabled in upcoming phases.
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
