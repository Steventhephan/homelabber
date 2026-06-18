import Link from "next/link";
import { cn } from "@/lib/utils";
import type { CategoryTreeDTO } from "@/lib/schemas/catalog";

type Props = {
  categories: CategoryTreeDTO[];
  selectedCategory?: string;
  selectedSubcategory?: string;
};

export function CatalogSidebar({ categories, selectedCategory, selectedSubcategory }: Props) {
  return (
    <nav className="w-56 shrink-0 pr-6">
      <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        Categories
      </h2>
      <ul className="space-y-0.5">
        <li>
          <Link
            href="/catalog"
            className={cn(
              "block rounded-md px-2 py-1.5 text-sm transition-colors hover:bg-muted",
              !selectedCategory && "bg-muted font-medium",
            )}
          >
            All parts
          </Link>
        </li>
        {categories.map((cat) => (
          <li key={cat.slug}>
            <Link
              href={`/catalog?category=${cat.slug}`}
              className={cn(
                "block rounded-md px-2 py-1.5 text-sm transition-colors hover:bg-muted",
                selectedCategory === cat.slug && !selectedSubcategory && "bg-muted font-medium",
              )}
            >
              {cat.name}
            </Link>
            {selectedCategory === cat.slug && cat.subcategories.length > 0 && (
              <ul className="ml-3 mt-0.5 space-y-0.5 border-l border-border pl-3">
                {cat.subcategories.map((sub) => (
                  <li key={sub.slug}>
                    <Link
                      href={`/catalog?category=${cat.slug}&subcategory=${sub.slug}`}
                      className={cn(
                        "block rounded-md px-2 py-1 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
                        selectedSubcategory === sub.slug && "font-medium text-foreground",
                      )}
                    >
                      {sub.name}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
