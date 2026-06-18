import type { BuildSummary } from "@/lib/schemas/builds";
import { cn } from "@/lib/utils";

type Props = {
  summary: BuildSummary;
};

type ResourceRowProps = {
  label: string;
  consumed: number;
  provided: number;
  unit: string;
};

function ResourceRow({ label, consumed, provided, unit }: ResourceRowProps) {
  if (consumed === 0 && provided === 0) return null;
  const pct = provided > 0 ? Math.min((consumed / provided) * 100, 100) : 100;
  const over = consumed > provided && provided > 0;
  const noPsu = consumed > 0 && provided === 0;

  return (
    <div>
      <div className="flex items-center justify-between text-xs mb-1">
        <span className="text-muted-foreground">{label}</span>
        <span className={cn("font-medium tabular-nums", (over || noPsu) && "text-destructive")}>
          {consumed} {unit}
          {provided > 0 && (
            <span className="text-muted-foreground font-normal"> / {provided} {unit}</span>
          )}
        </span>
      </div>
      {provided > 0 && (
        <div className="h-1.5 rounded-full bg-muted overflow-hidden">
          <div
            className={cn(
              "h-full rounded-full transition-all",
              over ? "bg-destructive" : pct >= 80 ? "bg-amber-500" : "bg-primary",
            )}
            style={{ width: `${pct}%` }}
          />
        </div>
      )}
    </div>
  );
}

export function ResourcePanel({ summary }: Props) {
  const { resources, issues } = summary;
  const hasAnyResource =
    resources.consumedPowerW > 0 ||
    resources.providedPowerW > 0 ||
    resources.consumedRackU > 0 ||
    resources.providedRackU > 0 ||
    resources.consumedDriveBays > 0 ||
    resources.providedDriveBays > 0 ||
    resources.consumedPcieSlots > 0 ||
    resources.providedPcieSlots > 0;

  if (!hasAnyResource && issues.length === 0) return null;

  return (
    <div className="rounded-xl border border-border px-4 py-4 space-y-3">
      <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        Resources
      </h3>

      {issues.length > 0 && (
        <ul className="space-y-1">
          {issues.map((issue) => (
            <li
              key={issue}
              className="flex items-start gap-1.5 text-xs text-destructive"
            >
              <span className="mt-px shrink-0">⚠</span>
              {issue}
            </li>
          ))}
        </ul>
      )}

      {hasAnyResource && (
        <div className="space-y-3">
          <ResourceRow
            label="Power"
            consumed={resources.consumedPowerW}
            provided={resources.providedPowerW}
            unit="W"
          />
          <ResourceRow
            label="Rack space"
            consumed={resources.consumedRackU}
            provided={resources.providedRackU}
            unit="U"
          />
          <ResourceRow
            label="Drive bays"
            consumed={resources.consumedDriveBays}
            provided={resources.providedDriveBays}
            unit=""
          />
          <ResourceRow
            label="PCIe slots"
            consumed={resources.consumedPcieSlots}
            provided={resources.providedPcieSlots}
            unit=""
          />
        </div>
      )}
    </div>
  );
}
