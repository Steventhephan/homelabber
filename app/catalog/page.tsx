import { Suspense } from "react";
import type { Metadata } from "next";
import { getCategories, listProducts } from "@/lib/services/catalog";
import { productListParamsSchema } from "@/lib/schemas/catalog";
import { CatalogSidebar } from "@/components/CatalogSidebar";
import { CatalogSearch } from "@/components/CatalogSearch";
import { ProductCard } from "@/components/ProductCard";
import { Pagination } from "@/components/Pagination";

export const metadata: Metadata = { title: "Parts Catalog" };

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function CatalogPage({ searchParams }: PageProps) {
  const raw = await searchParams;
  // Flatten arrays to single values for our simple param schema
  const flat: Record<string, string> = {};
  for (const [k, v] of Object.entries(raw)) {
    if (typeof v === "string") flat[k] = v;
    else if (Array.isArray(v) && v[0]) flat[k] = v[0];
  }

  const parsed = productListParamsSchema.safeParse(flat);
  const params = parsed.success ? parsed.data : productListParamsSchema.parse({});

  const [categories, { products, total, totalPages, page }] = await Promise.all([
    getCategories(),
    listProducts(params),
  ]);

  function buildHref(p: number) {
    const qs = new URLSearchParams(flat);
    qs.set("page", String(p));
    return `/catalog?${qs.toString()}`;
  }

  const heading =
    params.q
      ? `Results for "${params.q}"`
      : params.subcategory
        ? (categories.find((c) => c.slug === params.category)?.subcategories.find((s) => s.slug === params.subcategory)?.name ?? "Parts")
        : params.category
          ? (categories.find((c) => c.slug === params.category)?.name ?? "Parts")
          : "All parts";

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex gap-8">
        <CatalogSidebar
          categories={categories}
          selectedCategory={params.category}
          selectedSubcategory={params.subcategory}
        />

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-4 mb-5">
            <div>
              <h1 className="text-xl font-semibold">{heading}</h1>
              <p className="text-sm text-muted-foreground mt-0.5">
                {total} {total === 1 ? "part" : "parts"}
              </p>
            </div>
            <Suspense>
              <CatalogSearch defaultValue={params.q} />
            </Suspense>
          </div>

          {products.length === 0 ? (
            <div className="rounded-xl border border-border py-16 text-center text-muted-foreground">
              No parts found.{" "}
              {(params.q || params.category) && (
                <a href="/catalog" className="underline hover:text-foreground">
                  Clear filters
                </a>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <div className="mt-8 flex justify-center">
              <Pagination page={page} totalPages={totalPages} buildHref={buildHref} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
