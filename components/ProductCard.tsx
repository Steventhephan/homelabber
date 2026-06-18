import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { buildBuyUrl, RETAILER_LABELS } from "@/lib/affiliate";
import { cn } from "@/lib/utils";
import type { ProductSummaryDTO } from "@/lib/schemas/catalog";
import type { Retailer } from "@prisma/client";

const CONDITION_STYLES = {
  NEW: null, // no badge for new
  USED: "bg-amber-100 text-amber-800 border-amber-200",
  REFURBISHED: "bg-blue-100 text-blue-800 border-blue-200",
} as const;

function formatPrice(price: number | null, currency: string): string {
  if (price === null) return "Price varies";
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(price);
}

type Props = {
  product: ProductSummaryDTO;
};

export function ProductCard({ product }: Props) {
  const { primaryOffer } = product;
  const conditionStyle = primaryOffer ? CONDITION_STYLES[primaryOffer.condition] : null;

  return (
    <div className="flex flex-col rounded-xl border border-border bg-card p-4 gap-3 hover:shadow-sm transition-shadow">
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <Link
            href={`/catalog/${product.slug}`}
            className="text-sm font-semibold leading-snug hover:underline line-clamp-2"
          >
            {product.name}
          </Link>
          {product.manufacturer && (
            <p className="text-xs text-muted-foreground mt-0.5">{product.manufacturer}</p>
          )}
        </div>
        {conditionStyle && (
          <Badge className={cn("shrink-0 text-xs", conditionStyle)} variant="outline">
            {primaryOffer!.condition === "REFURBISHED" ? "Refurb" : "Used"}
          </Badge>
        )}
      </div>

      {/* Category breadcrumb */}
      <p className="text-xs text-muted-foreground">
        {product.categoryName}
        {product.subcategoryName && <> · {product.subcategoryName}</>}
      </p>

      {/* Description */}
      {product.description && (
        <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
          {product.description}
        </p>
      )}

      {/* Price + buy */}
      <div className="mt-auto flex items-center justify-between gap-2 pt-1">
        <span className="text-base font-semibold">
          {primaryOffer
            ? formatPrice(primaryOffer.price, primaryOffer.currency)
            : "—"}
        </span>
        <div className="flex gap-1.5">
          {primaryOffer && (
            <a
              href={buildBuyUrl(primaryOffer.url, primaryOffer.retailer as Retailer)}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonVariants({ size: "sm", variant: "default" })}
            >
              {RETAILER_LABELS[primaryOffer.retailer as Retailer]}
            </a>
          )}
          <Link href={`/catalog/${product.slug}`} className={buttonVariants({ size: "sm", variant: "outline" })}>
            Details
          </Link>
        </div>
      </div>
    </div>
  );
}
