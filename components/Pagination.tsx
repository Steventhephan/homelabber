import Link from "next/link";
import { cn } from "@/lib/utils";

type Props = {
  page: number;
  totalPages: number;
  buildHref: (page: number) => string;
};

export function Pagination({ page, totalPages, buildHref }: Props) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <nav className="flex items-center gap-1" aria-label="Pagination">
      <Link
        href={buildHref(page - 1)}
        aria-disabled={page <= 1}
        className={cn(
          "rounded-md px-3 py-1.5 text-sm border border-border hover:bg-muted transition-colors",
          page <= 1 && "pointer-events-none opacity-40",
        )}
      >
        ← Prev
      </Link>
      {pages.map((p) => (
        <Link
          key={p}
          href={buildHref(p)}
          className={cn(
            "rounded-md px-3 py-1.5 text-sm border border-border hover:bg-muted transition-colors",
            p === page && "bg-primary text-primary-foreground border-primary hover:bg-primary/80",
          )}
        >
          {p}
        </Link>
      ))}
      <Link
        href={buildHref(page + 1)}
        aria-disabled={page >= totalPages}
        className={cn(
          "rounded-md px-3 py-1.5 text-sm border border-border hover:bg-muted transition-colors",
          page >= totalPages && "pointer-events-none opacity-40",
        )}
      >
        Next →
      </Link>
    </nav>
  );
}
