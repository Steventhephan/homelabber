import { redirect } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { adminListProducts } from "@/lib/services/admin";
import { getCategories } from "@/lib/services/catalog";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = { title: "Admin — Catalog" };

export default async function AdminPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/sign-in");

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { role: true },
  });
  if (user?.role !== "ADMIN") redirect("/");

  const [products, categories] = await Promise.all([adminListProducts(), getCategories()]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold">Catalog admin</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {products.length} products · {categories.length} categories
          </p>
        </div>
        <Link href="/" className={buttonVariants({ variant: "outline", size: "sm" })}>
          ← Home
        </Link>
      </div>

      {/* Category summary */}
      <section className="mb-8">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-3">
          Categories
        </h2>
        <div className="rounded-xl border border-border divide-y divide-border">
          {categories.map((cat) => (
            <div key={cat.id} className="flex items-center justify-between px-4 py-2.5">
              <div className="flex items-center gap-3">
                {cat.icon && <span className="text-lg">{cat.icon}</span>}
                <span className="font-medium text-sm">{cat.name}</span>
                <span className="text-xs text-muted-foreground font-mono">{cat.slug}</span>
              </div>
              <span className="text-xs text-muted-foreground">
                {cat.subcategories.length} subcategories
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Products table */}
      <section>
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-3">
          Products
        </h2>
        <div className="rounded-xl border border-border divide-y divide-border">
          {products.map((p) => (
            <div key={p.id} className="flex items-center justify-between px-4 py-3 gap-4">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-medium text-sm truncate">{p.name}</span>
                  {!p.isActive && (
                    <Badge variant="outline" className="text-xs shrink-0">
                      Inactive
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {p.category.name}
                  {p.subcategory && ` › ${p.subcategory.name}`}
                  {p.manufacturer && ` · ${p.manufacturer}`}
                  <span className="font-mono ml-1">{p.slug}</span>
                </p>
              </div>
              <div className="shrink-0 flex items-center gap-3 text-xs text-muted-foreground">
                <span>{p._count.offers} {p._count.offers === 1 ? "offer" : "offers"}</span>
                <Link
                  href={`/catalog/${p.slug}`}
                  className="underline hover:text-foreground"
                  target="_blank"
                >
                  View
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      <p className="text-xs text-muted-foreground mt-8">
        Use <code className="font-mono bg-muted px-1 rounded">npm run db:studio</code> or the API
        endpoints at <code className="font-mono bg-muted px-1 rounded">/api/admin/</code> to
        create, update, or delete catalog entries.
      </p>
    </div>
  );
}
