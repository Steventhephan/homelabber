"use client";

import Link from "next/link";
import { RETAILER_LABELS } from "@/lib/affiliate";
import type { BuildItemDTO } from "@/lib/schemas/builds";
import type { Retailer } from "@prisma/client";

type Props = {
  item: BuildItemDTO;
  isOwner: boolean;
  onQuantityChange: (quantity: number) => void;
  onRemove: () => void;
};

export function BuildItemRow({ item, isOwner, onQuantityChange, onRemove }: Props) {
  const retailerLabel = item.offerRetailer
    ? (RETAILER_LABELS[item.offerRetailer as Retailer] ?? item.offerRetailer)
    : null;

  const linePrice =
    item.offerPrice != null
      ? new Intl.NumberFormat("en-US", { style: "currency", currency: item.offerCurrency }).format(
          item.offerPrice * item.quantity,
        )
      : null;

  const unitPrice =
    item.offerPrice != null
      ? new Intl.NumberFormat("en-US", { style: "currency", currency: item.offerCurrency }).format(
          item.offerPrice,
        )
      : null;

  return (
    <div className="flex items-center gap-3 py-3 border-b border-border last:border-0">
      <div className="flex-1 min-w-0">
        <Link
          href={`/catalog/${item.productSlug}`}
          className="text-sm font-medium hover:underline leading-tight"
        >
          {item.productName}
        </Link>
        {item.productManufacturer && (
          <p className="text-xs text-muted-foreground">{item.productManufacturer}</p>
        )}
        {retailerLabel && unitPrice && (
          <p className="text-xs text-muted-foreground mt-0.5">
            {unitPrice} · {retailerLabel}
          </p>
        )}
        {item.resources?.consumes?.powerW != null && (
          <p className="text-xs text-muted-foreground mt-0.5">
            {item.resources.consumes.powerW} W
          </p>
        )}
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {linePrice && (
          <span className="text-sm font-semibold w-20 text-right">{linePrice}</span>
        )}

        {isOwner ? (
          <div className="flex items-center gap-1">
            <button
              onClick={() => onQuantityChange(item.quantity - 1)}
              className="size-6 rounded border border-border text-xs hover:bg-muted flex items-center justify-center leading-none"
              aria-label="Decrease quantity"
            >
              −
            </button>
            <span className="w-6 text-center text-sm">{item.quantity}</span>
            <button
              onClick={() => onQuantityChange(item.quantity + 1)}
              className="size-6 rounded border border-border text-xs hover:bg-muted flex items-center justify-center leading-none"
              aria-label="Increase quantity"
            >
              +
            </button>
          </div>
        ) : (
          <span className="text-sm text-muted-foreground w-16 text-center">×{item.quantity}</span>
        )}

        {isOwner && (
          <button
            onClick={onRemove}
            className="size-6 rounded text-muted-foreground hover:text-destructive hover:bg-destructive/10 flex items-center justify-center text-xs transition-colors"
            aria-label={`Remove ${item.productName}`}
          >
            ✕
          </button>
        )}
      </div>
    </div>
  );
}
