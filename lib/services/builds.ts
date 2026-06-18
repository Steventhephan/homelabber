import { prisma } from "@/lib/db";
import type {
  BuildDetailDTO,
  BuildItemDTO,
  BuildSummary,
  CreateBuildBody,
  UpdateBuildBody,
  AddItemBody,
  UpdateItemBody,
} from "@/lib/schemas/builds";
import { resourceLedgerSchema } from "@/lib/schemas/builds";
import { checkCompatibility } from "@/lib/validation/compatibility";

export class BuildAuthError extends Error {
  constructor() {
    super("Unauthorized");
    this.name = "BuildAuthError";
  }
}

export class BuildNotFoundError extends Error {
  constructor() {
    super("Build not found");
    this.name = "BuildNotFoundError";
  }
}

function assertEditAuth(
  build: { editToken: string; ownerId: string | null },
  providedToken: string | null | undefined,
  userId?: string | null,
) {
  if (userId && build.ownerId === userId) return;
  if (providedToken && build.editToken === providedToken) return;
  throw new BuildAuthError();
}

export function computeSummary(items: BuildItemDTO[]): BuildSummary {
  let totalCost: number | null = 0;
  let totalQuantity = 0;
  for (const item of items) {
    totalQuantity += item.quantity;
    if (totalCost !== null && item.offerPrice !== null) {
      totalCost += item.offerPrice * item.quantity;
    } else {
      totalCost = null;
    }
  }
  const { issues, resources } = checkCompatibility(items);
  return { itemCount: items.length, totalQuantity, totalCost, issues, resources };
}

const ITEM_INCLUDE = {
  offer: true,
  product: {
    include: {
      category: true,
      subcategory: true,
      offers: { where: { isPrimary: true }, take: 1 },
    },
  },
} as const;

const BUILD_INCLUDE = {
  items: {
    include: ITEM_INCLUDE,
    orderBy: [{ sortOrder: "asc" as const }, { id: "asc" as const }],
  },
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function toItemDTO(item: any): BuildItemDTO {
  const displayOffer = item.offer ?? item.product.offers?.[0] ?? null;
  const resourcesParsed = resourceLedgerSchema.safeParse(item.product.resources);
  return {
    id: item.id,
    productId: item.productId,
    productSlug: item.product.slug,
    productName: item.product.name,
    productManufacturer: item.product.manufacturer ?? null,
    categorySlug: item.product.category.slug,
    categoryName: item.product.category.name,
    subcategorySlug: item.product.subcategory?.slug ?? null,
    subcategoryName: item.product.subcategory?.name ?? null,
    quantity: item.quantity,
    offerId: item.offerId ?? null,
    offerPrice: displayOffer?.price != null ? Number(displayOffer.price) : null,
    offerCurrency: displayOffer?.currency ?? "USD",
    offerRetailer: displayOffer?.retailer ?? null,
    offerCondition: displayOffer?.condition ?? null,
    offerUrl: displayOffer?.url ?? null,
    note: item.note ?? null,
    sortOrder: item.sortOrder,
    resources: resourcesParsed.success ? resourcesParsed.data : null,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function toBuildDTO(build: any): BuildDetailDTO {
  const items = build.items.map(toItemDTO);
  return {
    id: build.id,
    publicId: build.publicId,
    title: build.title,
    description: build.description ?? null,
    ownerId: build.ownerId ?? null,
    forkedFromId: build.forkedFromId ?? null,
    createdAt: build.createdAt.toISOString(),
    updatedAt: build.updatedAt.toISOString(),
    items,
    summary: computeSummary(items),
  };
}

export async function createBuild(data: CreateBuildBody = {}, ownerId?: string) {
  const build = await prisma.build.create({
    data: {
      title: data.title ?? "Untitled build",
      ownerId: ownerId ?? null,
    },
    include: BUILD_INCLUDE,
  });
  return { ...toBuildDTO(build), editToken: build.editToken };
}

export async function getBuild(publicId: string): Promise<BuildDetailDTO | null> {
  const build = await prisma.build.findUnique({
    where: { publicId },
    include: BUILD_INCLUDE,
  });
  return build ? toBuildDTO(build) : null;
}

export async function updateBuild(
  publicId: string,
  data: UpdateBuildBody,
  editToken: string | null | undefined,
  userId?: string | null,
) {
  const build = await prisma.build.findUnique({ where: { publicId } });
  if (!build) throw new BuildNotFoundError();
  assertEditAuth(build, editToken, userId);

  const updated = await prisma.build.update({
    where: { publicId },
    data: {
      ...(data.title !== undefined && { title: data.title }),
      ...(data.description !== undefined && { description: data.description }),
    },
    include: BUILD_INCLUDE,
  });
  return toBuildDTO(updated);
}

export async function deleteBuild(
  publicId: string,
  editToken: string | null | undefined,
  userId?: string | null,
) {
  const build = await prisma.build.findUnique({ where: { publicId } });
  if (!build) throw new BuildNotFoundError();
  assertEditAuth(build, editToken, userId);
  await prisma.build.delete({ where: { publicId } });
}

export async function addItem(
  publicId: string,
  data: AddItemBody,
  editToken: string | null | undefined,
  userId?: string | null,
) {
  const build = await prisma.build.findUnique({
    where: { publicId },
    include: { items: { select: { id: true, productId: true, quantity: true } } },
  });
  if (!build) throw new BuildNotFoundError();
  assertEditAuth(build, editToken, userId);

  const existing = build.items.find((i) => i.productId === data.productId);
  if (existing) {
    await prisma.buildItem.update({
      where: { id: existing.id },
      data: { quantity: existing.quantity + data.quantity },
    });
  } else {
    let offerId = data.offerId ?? null;
    if (!offerId) {
      const product = await prisma.product.findUnique({
        where: { id: data.productId },
        include: { offers: { where: { isPrimary: true }, take: 1 } },
      });
      offerId = product?.offers[0]?.id ?? null;
    }
    await prisma.buildItem.create({
      data: {
        buildId: build.id,
        productId: data.productId,
        offerId,
        quantity: data.quantity,
        sortOrder: build.items.length,
      },
    });
  }

  const updated = await prisma.build.findUnique({ where: { publicId }, include: BUILD_INCLUDE });
  return toBuildDTO(updated!);
}

export async function updateItem(
  publicId: string,
  itemId: string,
  data: UpdateItemBody,
  editToken: string | null | undefined,
  userId?: string | null,
) {
  const build = await prisma.build.findUnique({ where: { publicId } });
  if (!build) throw new BuildNotFoundError();
  assertEditAuth(build, editToken, userId);

  const item = await prisma.buildItem.findFirst({ where: { id: itemId, buildId: build.id } });
  if (!item) throw new BuildNotFoundError();

  await prisma.buildItem.update({
    where: { id: itemId },
    data: {
      ...(data.quantity !== undefined && { quantity: data.quantity }),
      ...(data.offerId !== undefined && { offerId: data.offerId }),
      ...(data.note !== undefined && { note: data.note }),
      ...(data.sortOrder !== undefined && { sortOrder: data.sortOrder }),
    },
  });

  const updated = await prisma.build.findUnique({ where: { publicId }, include: BUILD_INCLUDE });
  return toBuildDTO(updated!);
}

export async function deleteItem(
  publicId: string,
  itemId: string,
  editToken: string | null | undefined,
  userId?: string | null,
) {
  const build = await prisma.build.findUnique({ where: { publicId } });
  if (!build) throw new BuildNotFoundError();
  assertEditAuth(build, editToken, userId);

  const item = await prisma.buildItem.findFirst({ where: { id: itemId, buildId: build.id } });
  if (!item) throw new BuildNotFoundError();

  await prisma.buildItem.delete({ where: { id: itemId } });

  const updated = await prisma.build.findUnique({ where: { publicId }, include: BUILD_INCLUDE });
  return toBuildDTO(updated!);
}

export async function copyBuild(publicId: string) {
  const source = await prisma.build.findUnique({
    where: { publicId },
    include: { items: true },
  });
  if (!source) throw new BuildNotFoundError();

  const newBuild = await prisma.build.create({
    data: {
      title: `${source.title} (copy)`,
      description: source.description,
      forkedFromId: source.id,
      items: {
        create: source.items.map((item) => ({
          productId: item.productId,
          offerId: item.offerId,
          quantity: item.quantity,
          note: item.note,
          sortOrder: item.sortOrder,
        })),
      },
    },
    include: BUILD_INCLUDE,
  });
  return { ...toBuildDTO(newBuild), editToken: newBuild.editToken };
}
