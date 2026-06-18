import type { BuildItemDTO, ResourceAggregate } from "@/lib/schemas/builds";

export type CompatibilityResult = {
  issues: string[];
  resources: ResourceAggregate;
};

export function aggregateResources(items: BuildItemDTO[]): ResourceAggregate {
  const agg: ResourceAggregate = {
    consumedPowerW: 0,
    providedPowerW: 0,
    consumedRackU: 0,
    providedRackU: 0,
    consumedDriveBays: 0,
    providedDriveBays: 0,
    consumedPcieSlots: 0,
    providedPcieSlots: 0,
  };

  for (const item of items) {
    if (!item.resources) continue;
    const { provides, consumes } = item.resources;
    const q = item.quantity;

    if (provides) {
      agg.providedPowerW += (provides.powerW ?? 0) * q;
      agg.providedRackU += (provides.rackU ?? 0) * q;
      agg.providedDriveBays += (provides.driveBays ?? 0) * q;
      agg.providedPcieSlots += (provides.pcieSlots ?? 0) * q;
    }
    if (consumes) {
      agg.consumedPowerW += (consumes.powerW ?? 0) * q;
      agg.consumedRackU += (consumes.rackU ?? 0) * q;
      agg.consumedDriveBays += (consumes.driveBays ?? 0) * q;
      agg.consumedPcieSlots += (consumes.pcieSlots ?? 0) * q;
    }
  }

  return agg;
}

export function checkCompatibility(items: BuildItemDTO[]): CompatibilityResult {
  const resources = aggregateResources(items);
  const issues: string[] = [];

  if (resources.consumedPowerW > 0) {
    if (resources.providedPowerW === 0) {
      issues.push(`${resources.consumedPowerW} W consumed but no PSU in the build`);
    } else if (resources.consumedPowerW > resources.providedPowerW) {
      issues.push(
        `Power over budget: ${resources.consumedPowerW} W consumed, ${resources.providedPowerW} W provided`,
      );
    }
  }

  if (resources.consumedRackU > 0) {
    if (resources.providedRackU === 0) {
      issues.push(`${resources.consumedRackU} U of rack equipment but no rack in the build`);
    } else if (resources.consumedRackU > resources.providedRackU) {
      issues.push(
        `Rack over capacity: ${resources.consumedRackU} U needed, ${resources.providedRackU} U available`,
      );
    }
  }

  if (resources.consumedDriveBays > resources.providedDriveBays) {
    if (resources.consumedDriveBays > 0) {
      issues.push(
        `Not enough drive bays: ${resources.consumedDriveBays} needed, ${resources.providedDriveBays} available`,
      );
    }
  }

  if (resources.consumedPcieSlots > resources.providedPcieSlots) {
    if (resources.consumedPcieSlots > 0) {
      issues.push(
        `Not enough PCIe slots: ${resources.consumedPcieSlots} needed, ${resources.providedPcieSlots} available`,
      );
    }
  }

  return { issues, resources };
}
