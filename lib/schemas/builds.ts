import { z } from "zod";

// ── Resource ledger (mirrors product.resources JSON) ──────────────────────────

const resourceValuesSchema = z.object({
  powerW: z.number().int().nonnegative().optional(),
  rackU: z.number().int().nonnegative().optional(),
  driveBays: z.number().int().nonnegative().optional(),
  pcieSlots: z.number().int().nonnegative().optional(),
  netPorts: z.number().int().nonnegative().optional(),
});

export const resourceLedgerSchema = z.object({
  provides: resourceValuesSchema.optional(),
  consumes: resourceValuesSchema.optional(),
});

export type ResourceLedger = z.infer<typeof resourceLedgerSchema>;

export const resourceAggregateSchema = z.object({
  consumedPowerW: z.number(),
  providedPowerW: z.number(),
  consumedRackU: z.number(),
  providedRackU: z.number(),
  consumedDriveBays: z.number(),
  providedDriveBays: z.number(),
  consumedPcieSlots: z.number(),
  providedPcieSlots: z.number(),
});

export type ResourceAggregate = z.infer<typeof resourceAggregateSchema>;

// ── Request bodies ────────────────────────────────────────────────────────────

export const createBuildBody = z.object({
  title: z.string().min(1).max(200).optional(),
});

export const updateBuildBody = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(2000).nullable().optional(),
});

export const addItemBody = z.object({
  productId: z.string().min(1),
  quantity: z.number().int().min(1).max(99).default(1),
  offerId: z.string().optional(),
});

export const updateItemBody = z.object({
  quantity: z.number().int().min(1).max(99).optional(),
  offerId: z.string().nullable().optional(),
  note: z.string().max(500).nullable().optional(),
  sortOrder: z.number().int().optional(),
});

export type CreateBuildBody = z.infer<typeof createBuildBody>;
export type UpdateBuildBody = z.infer<typeof updateBuildBody>;
export type AddItemBody = z.infer<typeof addItemBody>;
export type UpdateItemBody = z.infer<typeof updateItemBody>;

export const buildItemDTOSchema = z.object({
  id: z.string(),
  productId: z.string(),
  productSlug: z.string(),
  productName: z.string(),
  productManufacturer: z.string().nullable(),
  categorySlug: z.string(),
  categoryName: z.string(),
  subcategorySlug: z.string().nullable(),
  subcategoryName: z.string().nullable(),
  quantity: z.number(),
  offerId: z.string().nullable(),
  offerPrice: z.number().nullable(),
  offerCurrency: z.string(),
  offerRetailer: z.string().nullable(),
  offerCondition: z.string().nullable(),
  offerUrl: z.string().nullable(),
  note: z.string().nullable(),
  sortOrder: z.number(),
  resources: resourceLedgerSchema.nullable(),
});

export type BuildItemDTO = z.infer<typeof buildItemDTOSchema>;

export const buildSummarySchema = z.object({
  itemCount: z.number(),
  totalQuantity: z.number(),
  totalCost: z.number().nullable(),
  issues: z.array(z.string()),
  resources: resourceAggregateSchema,
});

export type BuildSummary = z.infer<typeof buildSummarySchema>;

export const buildDetailDTOSchema = z.object({
  id: z.string(),
  publicId: z.string(),
  title: z.string(),
  description: z.string().nullable(),
  ownerId: z.string().nullable(),
  forkedFromId: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
  items: z.array(buildItemDTOSchema),
  summary: buildSummarySchema,
});

export type BuildDetailDTO = z.infer<typeof buildDetailDTOSchema>;

export const createBuildResponseSchema = buildDetailDTOSchema.extend({
  editToken: z.string(),
});

export type CreateBuildResponse = z.infer<typeof createBuildResponseSchema>;
