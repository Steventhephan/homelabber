import { describe, it, expect, vi, beforeEach } from "vitest";
import { computeSummary, BuildAuthError, BuildNotFoundError } from "./builds";
import type { BuildItemDTO } from "@/lib/schemas/builds";

// computeSummary is a pure function — test it directly without Prisma.

function item(overrides: Partial<BuildItemDTO> = {}): BuildItemDTO {
  return {
    id: "item-1",
    productId: "prod-1",
    productSlug: "dell-r720",
    productName: "Dell R720",
    productManufacturer: "Dell",
    categorySlug: "compute",
    categoryName: "Compute",
    subcategorySlug: null,
    subcategoryName: null,
    quantity: 1,
    offerId: "offer-1",
    offerPrice: 299,
    offerCurrency: "USD",
    offerRetailer: "EBAY",
    offerCondition: "USED",
    offerUrl: "https://ebay.com/itm/123",
    note: null,
    sortOrder: 0,
    resources: null,
    ...overrides,
  };
}

describe("computeSummary", () => {
  it("returns zero cost for empty list", () => {
    const s = computeSummary([]);
    expect(s.itemCount).toBe(0);
    expect(s.totalQuantity).toBe(0);
    expect(s.totalCost).toBe(0);
    expect(s.issues).toEqual([]);
  });

  it("sums cost × quantity for single item", () => {
    const s = computeSummary([item({ quantity: 3, offerPrice: 100 })]);
    expect(s.totalCost).toBe(300);
    expect(s.totalQuantity).toBe(3);
    expect(s.itemCount).toBe(1);
  });

  it("sums across multiple items", () => {
    const s = computeSummary([
      item({ id: "a", quantity: 1, offerPrice: 299 }),
      item({ id: "b", quantity: 4, offerPrice: 100 }),
    ]);
    expect(s.totalCost).toBe(699);
    expect(s.totalQuantity).toBe(5);
    expect(s.itemCount).toBe(2);
  });

  it("returns null totalCost when any item has no price", () => {
    const s = computeSummary([
      item({ id: "a", offerPrice: 299 }),
      item({ id: "b", offerPrice: null }),
    ]);
    expect(s.totalCost).toBeNull();
    expect(s.totalQuantity).toBe(2);
  });

  it("handles all-null prices", () => {
    const s = computeSummary([item({ offerPrice: null })]);
    expect(s.totalCost).toBeNull();
  });

  it("propagates resource issues into summary", () => {
    const s = computeSummary([
      item({ resources: { consumes: { powerW: 300 } } }),
    ]);
    expect(s.issues).toHaveLength(1);
    expect(s.issues[0]).toMatch(/no PSU/i);
    expect(s.resources.consumedPowerW).toBe(300);
  });
});

// Auth error class smoke tests
describe("BuildAuthError", () => {
  it("is an Error subclass with correct name", () => {
    const e = new BuildAuthError();
    expect(e).toBeInstanceOf(Error);
    expect(e.name).toBe("BuildAuthError");
    expect(e.message).toBe("Unauthorized");
  });
});

describe("BuildNotFoundError", () => {
  it("is an Error subclass with correct name", () => {
    const e = new BuildNotFoundError();
    expect(e).toBeInstanceOf(Error);
    expect(e.name).toBe("BuildNotFoundError");
  });
});

// Test assertEditAuth behavior indirectly — the service throws BuildAuthError
// when the token doesn't match. We mock Prisma for these integration-style tests.

vi.mock("@/lib/db", () => ({
  prisma: {
    build: {
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
    buildItem: {
      findFirst: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
    product: {
      findUnique: vi.fn(),
    },
  },
}));

import { prisma } from "@/lib/db";
import { updateBuild, deleteBuild } from "./builds";

const mockBuild = {
  id: "build-1",
  publicId: "pub-abc",
  editToken: "secret-token",
  ownerId: null,
  title: "My build",
  description: null,
  isPublic: false,
  forkedFromId: null,
  createdAt: new Date(),
  updatedAt: new Date(),
  items: [],
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe("updateBuild auth", () => {
  it("throws BuildAuthError with wrong token", async () => {
    vi.mocked(prisma.build.findUnique).mockResolvedValue(mockBuild as any);
    await expect(updateBuild("pub-abc", { title: "New" }, "wrong-token")).rejects.toThrow(
      BuildAuthError,
    );
  });

  it("throws BuildNotFoundError when build missing", async () => {
    vi.mocked(prisma.build.findUnique).mockResolvedValue(null);
    await expect(updateBuild("pub-abc", { title: "New" }, "secret-token")).rejects.toThrow(
      BuildNotFoundError,
    );
  });

  it("succeeds with correct token", async () => {
    vi.mocked(prisma.build.findUnique).mockResolvedValue(mockBuild as any);
    vi.mocked(prisma.build.update).mockResolvedValue({ ...mockBuild, title: "New", items: [] } as any);
    const result = await updateBuild("pub-abc", { title: "New" }, "secret-token");
    expect(result.title).toBe("New");
  });
});

describe("deleteBuild auth", () => {
  it("throws BuildAuthError with wrong token", async () => {
    vi.mocked(prisma.build.findUnique).mockResolvedValue(mockBuild as any);
    await expect(deleteBuild("pub-abc", "bad-token")).rejects.toThrow(BuildAuthError);
  });

  it("deletes with correct token", async () => {
    vi.mocked(prisma.build.findUnique).mockResolvedValue(mockBuild as any);
    vi.mocked(prisma.build.delete).mockResolvedValue(mockBuild as any);
    await expect(deleteBuild("pub-abc", "secret-token")).resolves.toBeUndefined();
    expect(prisma.build.delete).toHaveBeenCalledWith({ where: { publicId: "pub-abc" } });
  });
});
