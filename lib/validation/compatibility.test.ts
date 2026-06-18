import { describe, it, expect } from "vitest";
import { aggregateResources, checkCompatibility } from "./compatibility";
import type { BuildItemDTO } from "@/lib/schemas/builds";

function item(overrides: Partial<BuildItemDTO> = {}): BuildItemDTO {
  return {
    id: "item-1",
    productId: "prod-1",
    productSlug: "test-product",
    productName: "Test Product",
    productManufacturer: null,
    categorySlug: "compute",
    categoryName: "Compute",
    subcategorySlug: null,
    subcategoryName: null,
    quantity: 1,
    offerId: null,
    offerPrice: null,
    offerCurrency: "USD",
    offerRetailer: null,
    offerCondition: null,
    offerUrl: null,
    note: null,
    sortOrder: 0,
    resources: null,
    ...overrides,
  };
}

// ── aggregateResources ────────────────────────────────────────────────────────

describe("aggregateResources", () => {
  it("returns all zeros for empty list", () => {
    const r = aggregateResources([]);
    expect(r).toEqual({
      consumedPowerW: 0,
      providedPowerW: 0,
      consumedRackU: 0,
      providedRackU: 0,
      consumedDriveBays: 0,
      providedDriveBays: 0,
      consumedPcieSlots: 0,
      providedPcieSlots: 0,
    });
  });

  it("skips items with null resources", () => {
    const r = aggregateResources([item({ resources: null })]);
    expect(r.consumedPowerW).toBe(0);
    expect(r.providedPowerW).toBe(0);
  });

  it("accumulates consumed power across items", () => {
    const r = aggregateResources([
      item({ id: "a", resources: { consumes: { powerW: 300 } } }),
      item({ id: "b", resources: { consumes: { powerW: 200 } } }),
    ]);
    expect(r.consumedPowerW).toBe(500);
    expect(r.providedPowerW).toBe(0);
  });

  it("accumulates provided power across items", () => {
    const r = aggregateResources([
      item({ id: "a", resources: { provides: { powerW: 1000 } } }),
      item({ id: "b", resources: { provides: { powerW: 500 } } }),
    ]);
    expect(r.providedPowerW).toBe(1500);
    expect(r.consumedPowerW).toBe(0);
  });

  it("multiplies by quantity", () => {
    const r = aggregateResources([
      item({ quantity: 3, resources: { consumes: { powerW: 100, rackU: 1 } } }),
    ]);
    expect(r.consumedPowerW).toBe(300);
    expect(r.consumedRackU).toBe(3);
  });

  it("handles mixed provides and consumes on same item", () => {
    // Server: consumes power+rackU, provides driveBays+pcieSlots
    const r = aggregateResources([
      item({
        resources: {
          consumes: { powerW: 300, rackU: 2 },
          provides: { driveBays: 8, pcieSlots: 7 },
        },
      }),
    ]);
    expect(r.consumedPowerW).toBe(300);
    expect(r.consumedRackU).toBe(2);
    expect(r.providedDriveBays).toBe(8);
    expect(r.providedPcieSlots).toBe(7);
  });

  it("accumulates all resource types together", () => {
    const items = [
      // Rack: provides rackU
      item({ id: "rack", resources: { provides: { rackU: 12 } } }),
      // PSU: provides power
      item({ id: "psu", resources: { provides: { powerW: 1000 } } }),
      // Server: consumes power + rackU, provides driveBays + pcieSlots
      item({
        id: "srv",
        quantity: 2,
        resources: {
          consumes: { powerW: 300, rackU: 2 },
          provides: { driveBays: 8, pcieSlots: 7 },
        },
      }),
      // Drive: consumes driveBays + powerW
      item({ id: "drv", quantity: 4, resources: { consumes: { driveBays: 1, powerW: 9 } } }),
    ];
    const r = aggregateResources(items);
    expect(r.providedRackU).toBe(12);
    expect(r.providedPowerW).toBe(1000);
    expect(r.consumedPowerW).toBe(300 * 2 + 9 * 4); // 636
    expect(r.consumedRackU).toBe(2 * 2); // 4
    expect(r.providedDriveBays).toBe(8 * 2); // 16
    expect(r.consumedDriveBays).toBe(4);
  });
});

// ── checkCompatibility ────────────────────────────────────────────────────────

describe("checkCompatibility", () => {
  it("returns no issues for empty build", () => {
    const { issues } = checkCompatibility([]);
    expect(issues).toHaveLength(0);
  });

  it("returns no issues when resources are within capacity", () => {
    const { issues } = checkCompatibility([
      item({ id: "psu", resources: { provides: { powerW: 1000 } } }),
      item({ id: "srv", resources: { consumes: { powerW: 300 } } }),
    ]);
    expect(issues).toHaveLength(0);
  });

  it("warns when power consumed but no PSU", () => {
    const { issues } = checkCompatibility([
      item({ resources: { consumes: { powerW: 300 } } }),
    ]);
    expect(issues).toHaveLength(1);
    expect(issues[0]).toMatch(/300 W.*no PSU/i);
  });

  it("warns when power over budget", () => {
    const { issues } = checkCompatibility([
      item({ id: "psu", resources: { provides: { powerW: 300 } } }),
      item({ id: "srv", resources: { consumes: { powerW: 500 } } }),
    ]);
    expect(issues).toHaveLength(1);
    expect(issues[0]).toMatch(/power over budget/i);
    expect(issues[0]).toMatch(/500 W/);
    expect(issues[0]).toMatch(/300 W/);
  });

  it("does not warn when power is exactly at budget", () => {
    const { issues } = checkCompatibility([
      item({ id: "psu", resources: { provides: { powerW: 500 } } }),
      item({ id: "srv", resources: { consumes: { powerW: 500 } } }),
    ]);
    expect(issues).toHaveLength(0);
  });

  it("warns when rack U consumed but no rack", () => {
    const { issues } = checkCompatibility([
      item({ resources: { consumes: { rackU: 2 } } }),
    ]);
    expect(issues).toHaveLength(1);
    expect(issues[0]).toMatch(/no rack/i);
  });

  it("warns when rack over capacity", () => {
    const { issues } = checkCompatibility([
      item({ id: "rack", resources: { provides: { rackU: 6 } } }),
      item({ id: "srv", quantity: 4, resources: { consumes: { rackU: 2 } } }),
    ]);
    expect(issues).toHaveLength(1);
    expect(issues[0]).toMatch(/rack over capacity/i);
    expect(issues[0]).toMatch(/8 U needed/i);
    expect(issues[0]).toMatch(/6 U available/i);
  });

  it("warns when not enough drive bays", () => {
    const { issues } = checkCompatibility([
      item({ id: "nas", resources: { provides: { driveBays: 4 } } }),
      item({ id: "hdd", quantity: 6, resources: { consumes: { driveBays: 1 } } }),
    ]);
    expect(issues).toHaveLength(1);
    expect(issues[0]).toMatch(/not enough drive bays/i);
    expect(issues[0]).toMatch(/6 needed/i);
    expect(issues[0]).toMatch(/4 available/i);
  });

  it("does not warn when drive bays fit exactly", () => {
    const { issues } = checkCompatibility([
      item({ id: "nas", resources: { provides: { driveBays: 4 } } }),
      item({ id: "hdd", quantity: 4, resources: { consumes: { driveBays: 1 } } }),
    ]);
    expect(issues).toHaveLength(0);
  });

  it("warns when not enough PCIe slots", () => {
    const { issues } = checkCompatibility([
      item({ id: "srv", resources: { provides: { pcieSlots: 2 } } }),
      item({ id: "nic", quantity: 3, resources: { consumes: { pcieSlots: 1 } } }),
    ]);
    expect(issues).toHaveLength(1);
    expect(issues[0]).toMatch(/not enough pcie slots/i);
  });

  it("does not warn about drive bays when nothing consumes them", () => {
    const { issues } = checkCompatibility([
      item({ resources: { provides: { driveBays: 8 } } }),
    ]);
    expect(issues).toHaveLength(0);
  });

  it("does not warn about power when nothing consumes it", () => {
    const { issues } = checkCompatibility([
      item({ resources: { provides: { powerW: 1000 } } }),
    ]);
    expect(issues).toHaveLength(0);
  });

  it("reports multiple issues simultaneously", () => {
    const { issues } = checkCompatibility([
      // Over power budget AND over rack capacity
      item({ id: "psu", resources: { provides: { powerW: 100 } } }),
      item({ id: "rack", resources: { provides: { rackU: 4 } } }),
      item({ id: "srv", quantity: 3, resources: { consumes: { powerW: 300, rackU: 2 } } }),
    ]);
    expect(issues.length).toBeGreaterThanOrEqual(2);
    expect(issues.some((i) => /power over budget/i.test(i))).toBe(true);
    expect(issues.some((i) => /rack over capacity/i.test(i))).toBe(true);
  });

  it("returns correct resource aggregate alongside issues", () => {
    const { resources } = checkCompatibility([
      item({ id: "psu", resources: { provides: { powerW: 1000 } } }),
      item({ id: "srv", quantity: 2, resources: { consumes: { powerW: 300, rackU: 2 } } }),
    ]);
    expect(resources.providedPowerW).toBe(1000);
    expect(resources.consumedPowerW).toBe(600);
    expect(resources.consumedRackU).toBe(4);
  });
});
