import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { getProduct } from "@/lib/services/catalog";
import { buildBuyUrl, RETAILER_LABELS } from "@/lib/affiliate";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import type { Retailer } from "@prisma/client";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return {};
  return {
    title: product.name,
    description: product.description ?? undefined,
  };
}

const CONDITION_LABELS = { NEW: "New", USED: "Used", REFURBISHED: "Refurbished" } as const;

const RETAILER_COLORS: Record<Retailer, string> = {
  AMAZON: "bg-orange-500 hover:bg-orange-600 text-white border-orange-500",
  NEWEGG: "bg-orange-400 hover:bg-orange-500 text-white border-orange-400",
  BESTBUY: "bg-blue-600 hover:bg-blue-700 text-white border-blue-600",
  EBAY: "bg-yellow-400 hover:bg-yellow-500 text-gray-900 border-yellow-400",
  MICROCENTER: "bg-red-600 hover:bg-red-700 text-white border-red-600",
  OTHER: "",
};


export default async function ProductDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();

  const hasResources =
    product.resources &&
    (Object.keys(product.resources.provides ?? {}).length > 0 ||
      Object.keys(product.resources.consumes ?? {}).length > 0);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-xs text-muted-foreground mb-6">
        <Link href="/catalog" className="hover:text-foreground transition-colors">
          Parts
        </Link>
        <span>/</span>
        <Link
          href={`/catalog?category=${product.categorySlug}`}
          className="hover:text-foreground transition-colors"
        >
          {product.categoryName}
        </Link>
        {product.subcategoryName && (
          <>
            <span>/</span>
            <Link
              href={`/catalog?category=${product.categorySlug}&subcategory=${product.subcategorySlug}`}
              className="hover:text-foreground transition-colors"
            >
              {product.subcategoryName}
            </Link>
          </>
        )}
        <span>/</span>
        <span className="text-foreground">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Left: name, description, specs */}
        <div className="md:col-span-2 space-y-6">
          <div>
            {product.manufacturer && (
              <p className="text-sm text-muted-foreground mb-1">{product.manufacturer}</p>
            )}
            <h1 className="text-2xl font-bold tracking-tight">{product.name}</h1>
            {product.description && (
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {product.description}
              </p>
            )}
          </div>

          {/* Specs */}
          {product.specs && Object.keys(product.specs).length > 0 && (
            <div>
              <h2 className="text-sm font-semibold mb-2">Specifications</h2>
              <div className="rounded-lg border border-border divide-y divide-border">
                {Object.entries(product.specs).map(([key, value]) => (
                  <div key={key} className="flex gap-4 px-3 py-2 text-sm">
                    <span className="w-36 shrink-0 text-muted-foreground capitalize">
                      {key.replace(/([A-Z])/g, " $1").trim()}
                    </span>
                    <span>{String(value)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Resources */}
          {hasResources && (
            <div>
              <h2 className="text-sm font-semibold mb-2">Resource usage</h2>
              <div className="rounded-lg border border-border px-3">
                {product.resources?.provides &&
                  Object.entries(product.resources.provides).map(([key, val]) => {
                    if (!val) return null;
                    const labels: Record<string, string> = {
                      powerW: "Provides power",
                      rackU: "Provides rack space",
                      driveBays: "Provides drive bays",
                      pcieSlots: "Provides PCIe slots",
                      netPorts: "Provides network ports",
                    };
                    const units: Record<string, string> = {
                      powerW: " W",
                      rackU: " U",
                      driveBays: "",
                      pcieSlots: "",
                      netPorts: "",
                    };
                    return (
                      <div
                        key={key}
                        className="flex justify-between py-1.5 text-sm border-b border-border last:border-0"
                      >
                        <span className="text-green-700">{labels[key] ?? key}</span>
                        <span className="font-medium">
                          {val}
                          {units[key] ?? ""}
                        </span>
                      </div>
                    );
                  })}
                {product.resources?.consumes &&
                  Object.entries(product.resources.consumes).map(([key, val]) => {
                    if (!val) return null;
                    const labels: Record<string, string> = {
                      powerW: "Consumes power",
                      rackU: "Consumes rack space",
                      driveBays: "Requires drive bays",
                      pcieSlots: "Requires PCIe slot",
                    };
                    const units: Record<string, string> = {
                      powerW: " W",
                      rackU: " U",
                      driveBays: "",
                      pcieSlots: "",
                    };
                    return (
                      <div
                        key={key}
                        className="flex justify-between py-1.5 text-sm border-b border-border last:border-0"
                      >
                        <span className="text-muted-foreground">{labels[key] ?? key}</span>
                        <span className="font-medium">
                          {val}
                          {units[key] ?? ""}
                        </span>
                      </div>
                    );
                  })}
              </div>
            </div>
          )}
        </div>

        {/* Right: price + buy buttons */}
        <div className="space-y-4">
          <div className="rounded-xl border border-border p-4 space-y-4">
            <h2 className="text-sm font-semibold">Where to buy</h2>
            {product.offers.length === 0 ? (
              <p className="text-sm text-muted-foreground">No offers listed.</p>
            ) : (
              <div className="space-y-2">
                {product.offers.map((offer) => (
                  <div key={offer.id} className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-lg font-bold">
                        {offer.price != null
                          ? new Intl.NumberFormat("en-US", {
                              style: "currency",
                              currency: offer.currency,
                            }).format(offer.price)
                          : "—"}
                      </span>
                      {offer.condition !== "NEW" && (
                        <Badge variant="outline" className="text-xs">
                          {CONDITION_LABELS[offer.condition]}
                        </Badge>
                      )}
                    </div>
                    <a
                      href={buildBuyUrl(offer.url, offer.retailer as Retailer)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={buttonVariants({
                        size: "sm",
                        variant: "outline",
                        className: `w-full ${RETAILER_COLORS[offer.retailer as Retailer] ?? ""}`,
                      })}
                    >
                      Buy on {RETAILER_LABELS[offer.retailer as Retailer]}
                    </a>
                  </div>
                ))}
              </div>
            )}
          </div>

          <Link
            href={`/catalog?category=${product.categorySlug}`}
            className={buttonVariants({ variant: "outline", size: "sm", className: "w-full" })}
          >
            ← More {product.categoryName}
          </Link>
        </div>
      </div>
    </div>
  );
}
