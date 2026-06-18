import { prisma } from "@/lib/db";
import type { ProductListParams, ProductDetailDTO, ProductSummaryDTO, CategoryTreeDTO, ProductListResponse } from "@/lib/schemas/catalog";
import type { Offer } from "@prisma/client";

// ---- helpers ----

function toPrice(offer: Offer): number | null {
  if (offer.price === null) return null;
  // Prisma Decimal → number for JSON serialization
  return Number(offer.price);
}

function toOfferDTO(offer: Offer) {
  return {
    id: offer.id,
    retailer: offer.retailer,
    url: offer.url,
    price: toPrice(offer),
    currency: offer.currency,
    condition: offer.condition,
    isPrimary: offer.isPrimary,
  };
}

// ---- exports ----

export async function getCategories(): Promise<CategoryTreeDTO[]> {
  const categories = await prisma.category.findMany({
    orderBy: { sortOrder: "asc" },
    include: {
      subcategories: { orderBy: { sortOrder: "asc" } },
    },
  });
  return categories;
}

export async function listProducts(params: ProductListParams): Promise<ProductListResponse> {
  const { q, category, subcategory, condition, page, limit } = params;
  const skip = (page - 1) * limit;

  const where = {
    isActive: true,
    ...(category && { category: { slug: category } }),
    ...(subcategory && { subcategory: { slug: subcategory } }),
    ...(condition && { offers: { some: { condition } } }),
    ...(q && {
      OR: [
        { name: { contains: q, mode: "insensitive" as const } },
        { manufacturer: { contains: q, mode: "insensitive" as const } },
        { description: { contains: q, mode: "insensitive" as const } },
      ],
    }),
  };

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      skip,
      take: limit,
      orderBy: [{ category: { sortOrder: "asc" } }, { name: "asc" }],
      include: {
        category: true,
        subcategory: true,
        offers: { orderBy: [{ isPrimary: "desc" }, { price: "asc" }] },
      },
    }),
    prisma.product.count({ where }),
  ]);

  const summaries: ProductSummaryDTO[] = products.map((p) => ({
    id: p.id,
    slug: p.slug,
    name: p.name,
    manufacturer: p.manufacturer,
    description: p.description,
    imageUrl: p.imageUrl,
    categorySlug: p.category.slug,
    categoryName: p.category.name,
    subcategorySlug: p.subcategory?.slug ?? null,
    subcategoryName: p.subcategory?.name ?? null,
    primaryOffer: p.offers.find((o) => o.isPrimary) ? toOfferDTO(p.offers.find((o) => o.isPrimary)!) : (p.offers[0] ? toOfferDTO(p.offers[0]) : null),
  }));

  return {
    products: summaries,
    total,
    page,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export async function getProduct(slug: string): Promise<ProductDetailDTO | null> {
  const product = await prisma.product.findUnique({
    where: { slug, isActive: true },
    include: {
      category: true,
      subcategory: true,
      offers: { orderBy: [{ isPrimary: "desc" }, { price: "asc" }] },
    },
  });

  if (!product) return null;

  const primaryOffer = product.offers.find((o) => o.isPrimary) ?? product.offers[0] ?? null;

  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    manufacturer: product.manufacturer,
    description: product.description,
    imageUrl: product.imageUrl,
    categorySlug: product.category.slug,
    categoryName: product.category.name,
    subcategorySlug: product.subcategory?.slug ?? null,
    subcategoryName: product.subcategory?.name ?? null,
    specs: product.specs as Record<string, unknown> | null,
    resources: product.resources as ProductDetailDTO["resources"],
    primaryOffer: primaryOffer ? toOfferDTO(primaryOffer) : null,
    offers: product.offers.map(toOfferDTO),
  };
}
