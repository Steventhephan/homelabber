import { z } from "zod";

// ---- Query params ----

export const productListParamsSchema = z.object({
  q: z.string().optional(),
  category: z.string().optional(),
  subcategory: z.string().optional(),
  condition: z.enum(["NEW", "USED", "REFURBISHED"]).optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export type ProductListParams = z.infer<typeof productListParamsSchema>;

// ---- Response shapes ----

export const offerSchema = z.object({
  id: z.string(),
  retailer: z.enum(["AMAZON", "NEWEGG", "BESTBUY", "EBAY", "MICROCENTER", "OTHER"]),
  url: z.string(),
  price: z.number().nullable(),
  currency: z.string(),
  condition: z.enum(["NEW", "USED", "REFURBISHED"]),
  isPrimary: z.boolean(),
});

export type OfferDTO = z.infer<typeof offerSchema>;

export const productSummarySchema = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  manufacturer: z.string().nullable(),
  description: z.string().nullable(),
  imageUrl: z.string().nullable(),
  categorySlug: z.string(),
  categoryName: z.string(),
  subcategorySlug: z.string().nullable(),
  subcategoryName: z.string().nullable(),
  primaryOffer: offerSchema.nullable(),
});

export type ProductSummaryDTO = z.infer<typeof productSummarySchema>;

export const productDetailSchema = productSummarySchema.extend({
  specs: z.record(z.string(), z.unknown()).nullable(),
  resources: z
    .object({
      provides: z
        .object({
          powerW: z.number().optional(),
          rackU: z.number().optional(),
          driveBays: z.number().optional(),
          pcieSlots: z.number().optional(),
          netPorts: z.number().optional(),
        })
        .optional(),
      consumes: z
        .object({
          powerW: z.number().optional(),
          rackU: z.number().optional(),
          driveBays: z.number().optional(),
          pcieSlots: z.number().optional(),
        })
        .optional(),
    })
    .nullable(),
  offers: z.array(offerSchema),
});

export type ProductDetailDTO = z.infer<typeof productDetailSchema>;

export const categoryTreeSchema = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  icon: z.string().nullable(),
  sortOrder: z.number(),
  subcategories: z.array(
    z.object({
      id: z.string(),
      slug: z.string(),
      name: z.string(),
      sortOrder: z.number(),
    }),
  ),
});

export type CategoryTreeDTO = z.infer<typeof categoryTreeSchema>;

export const productListResponseSchema = z.object({
  products: z.array(productSummarySchema),
  total: z.number(),
  page: z.number(),
  totalPages: z.number(),
});

export type ProductListResponse = z.infer<typeof productListResponseSchema>;
