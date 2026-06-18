import { z } from "zod";

export const createProductBody = z.object({
  slug: z.string().min(1).max(100),
  name: z.string().min(1).max(255),
  manufacturer: z.string().optional(),
  categoryId: z.string().min(1),
  subcategoryId: z.string().optional(),
  description: z.string().optional(),
  imageUrl: z.string().url().optional(),
  specs: z.record(z.string(), z.unknown()).optional(),
  resources: z
    .object({
      provides: z
        .object({
          powerW: z.number().int().nonnegative().optional(),
          rackU: z.number().int().nonnegative().optional(),
          driveBays: z.number().int().nonnegative().optional(),
          pcieSlots: z.number().int().nonnegative().optional(),
          netPorts: z.number().int().nonnegative().optional(),
        })
        .optional(),
      consumes: z
        .object({
          powerW: z.number().int().nonnegative().optional(),
          rackU: z.number().int().nonnegative().optional(),
          driveBays: z.number().int().nonnegative().optional(),
          pcieSlots: z.number().int().nonnegative().optional(),
        })
        .optional(),
    })
    .optional(),
  isActive: z.boolean().default(true),
});

export type CreateProductBody = z.infer<typeof createProductBody>;

export const updateProductBody = createProductBody.partial().omit({ slug: true });
export type UpdateProductBody = z.infer<typeof updateProductBody>;

export const createOfferBody = z.object({
  productId: z.string().min(1),
  retailer: z.enum(["AMAZON", "NEWEGG", "BESTBUY", "EBAY", "MICROCENTER", "OTHER"]),
  url: z.string().url(),
  price: z.number().positive().optional(),
  currency: z.string().length(3).default("USD"),
  condition: z.enum(["NEW", "USED", "REFURBISHED"]).default("NEW"),
  isPrimary: z.boolean().default(false),
});

export type CreateOfferBody = z.infer<typeof createOfferBody>;

export const updateOfferBody = createOfferBody.partial().omit({ productId: true });
export type UpdateOfferBody = z.infer<typeof updateOfferBody>;

export const createCategoryBody = z.object({
  slug: z.string().min(1).max(100),
  name: z.string().min(1).max(255),
  icon: z.string().optional(),
  sortOrder: z.number().int().default(0),
});

export type CreateCategoryBody = z.infer<typeof createCategoryBody>;

export const createSubcategoryBody = z.object({
  categoryId: z.string().min(1),
  slug: z.string().min(1).max(100),
  name: z.string().min(1).max(255),
  sortOrder: z.number().int().default(0),
});

export type CreateSubcategoryBody = z.infer<typeof createSubcategoryBody>;
