import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import type {
  CreateProductBody,
  UpdateProductBody,
  CreateOfferBody,
  UpdateOfferBody,
  CreateCategoryBody,
  CreateSubcategoryBody,
} from "@/lib/schemas/admin";

// ---- Products ----

export async function adminListProducts() {
  return prisma.product.findMany({
    orderBy: [{ category: { sortOrder: "asc" } }, { name: "asc" }],
    include: {
      category: true,
      subcategory: true,
      _count: { select: { offers: true, buildItems: true } },
    },
  });
}

export async function adminCreateProduct(data: CreateProductBody) {
  return prisma.product.create({
    data: {
      slug: data.slug,
      name: data.name,
      manufacturer: data.manufacturer ?? null,
      categoryId: data.categoryId,
      subcategoryId: data.subcategoryId ?? null,
      description: data.description ?? null,
      imageUrl: data.imageUrl ?? null,
      specs: (data.specs as Prisma.InputJsonValue) ?? Prisma.JsonNull,
      resources: (data.resources as Prisma.InputJsonValue) ?? Prisma.JsonNull,
      isActive: data.isActive,
    },
  });
}

export async function adminUpdateProduct(id: string, data: UpdateProductBody) {
  const patch: Prisma.ProductUpdateInput = {};
  if (data.name !== undefined) patch.name = data.name;
  if (data.manufacturer !== undefined) patch.manufacturer = data.manufacturer;
  if (data.categoryId !== undefined) patch.category = { connect: { id: data.categoryId } };
  if (data.subcategoryId !== undefined)
    patch.subcategory = data.subcategoryId ? { connect: { id: data.subcategoryId } } : { disconnect: true };
  if (data.description !== undefined) patch.description = data.description;
  if (data.imageUrl !== undefined) patch.imageUrl = data.imageUrl;
  if (data.specs !== undefined) patch.specs = (data.specs as Prisma.InputJsonValue) ?? Prisma.JsonNull;
  if (data.resources !== undefined) patch.resources = (data.resources as Prisma.InputJsonValue) ?? Prisma.JsonNull;
  if (data.isActive !== undefined) patch.isActive = data.isActive;
  return prisma.product.update({
    where: { id },
    data: patch,
  });
}

export async function adminDeleteProduct(id: string) {
  return prisma.product.delete({ where: { id } });
}

// ---- Offers ----

export async function adminCreateOffer(data: CreateOfferBody) {
  return prisma.offer.create({
    data: {
      productId: data.productId,
      retailer: data.retailer,
      url: data.url,
      price: data.price ?? null,
      currency: data.currency,
      condition: data.condition,
      isPrimary: data.isPrimary,
    },
  });
}

export async function adminUpdateOffer(id: string, data: UpdateOfferBody) {
  return prisma.offer.update({
    where: { id },
    data: {
      ...(data.retailer !== undefined && { retailer: data.retailer }),
      ...(data.url !== undefined && { url: data.url }),
      ...(data.price !== undefined && { price: data.price }),
      ...(data.currency !== undefined && { currency: data.currency }),
      ...(data.condition !== undefined && { condition: data.condition }),
      ...(data.isPrimary !== undefined && { isPrimary: data.isPrimary }),
    },
  });
}

export async function adminDeleteOffer(id: string) {
  return prisma.offer.delete({ where: { id } });
}

// ---- Categories ----

export async function adminCreateCategory(data: CreateCategoryBody) {
  return prisma.category.create({
    data: {
      slug: data.slug,
      name: data.name,
      icon: data.icon ?? null,
      sortOrder: data.sortOrder,
    },
  });
}

export async function adminCreateSubcategory(data: CreateSubcategoryBody) {
  return prisma.subcategory.create({
    data: {
      categoryId: data.categoryId,
      slug: data.slug,
      name: data.name,
      sortOrder: data.sortOrder,
    },
  });
}
