"use client";

import { useEffect, useRef, useState } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { cn } from "@/lib/utils";
import type { ProductSummaryDTO } from "@/lib/schemas/catalog";

type Props = {
  open: boolean;
  onClose: () => void;
  onAdd: (productId: string) => void;
};

export function PartPickerModal({ open, onClose, onAdd }: Props) {
  const [query, setQuery] = useState("");
  const [products, setProducts] = useState<ProductSummaryDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    setLoading(true);
    const qs = new URLSearchParams({ limit: "40" });
    if (query) qs.set("q", query);
    fetch(`/api/products?${qs}`, { signal: controller.signal })
      .then((r) => r.json())
      .then((data) => {
        setProducts(data.products ?? []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
    return () => controller.abort();
  }, [open, query]);

  function handleOpenChange(isOpen: boolean) {
    if (!isOpen) {
      setQuery("");
      onClose();
    }
  }

  return (
    <Dialog.Root open={open} onOpenChange={handleOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm" />
        <Dialog.Popup
          className={cn(
            "fixed left-1/2 top-1/2 z-50 -translate-x-1/2 -translate-y-1/2",
            "w-full max-w-2xl max-h-[80vh] flex flex-col",
            "bg-background rounded-xl shadow-xl border border-border",
          )}
        >
          <div className="flex items-center justify-between px-5 pt-5 pb-4 border-b border-border shrink-0">
            <Dialog.Title className="text-base font-semibold">Add a part</Dialog.Title>
            <Dialog.Close className="size-7 rounded flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors text-sm">
              ✕
            </Dialog.Close>
          </div>

          <div className="px-5 py-3 shrink-0">
            <input
              ref={inputRef}
              type="search"
              placeholder="Search by name or manufacturer…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              autoFocus
              className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring/50 focus:border-ring placeholder:text-muted-foreground"
            />
          </div>

          <div className="flex-1 overflow-y-auto px-5 pb-5 space-y-1.5">
            {loading && (
              <p className="text-sm text-muted-foreground text-center py-8">Loading…</p>
            )}
            {!loading && products.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-8">No parts found.</p>
            )}
            {!loading &&
              products.map((product) => {
                const price =
                  product.primaryOffer?.price != null
                    ? new Intl.NumberFormat("en-US", {
                        style: "currency",
                        currency: product.primaryOffer.currency,
                      }).format(product.primaryOffer.price)
                    : null;
                return (
                  <button
                    key={product.id}
                    onClick={() => onAdd(product.id)}
                    className="w-full flex items-center justify-between gap-3 rounded-lg border border-border px-3 py-2.5 text-left hover:bg-muted transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium leading-snug truncate">{product.name}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {product.categoryName}
                        {product.subcategoryName && ` · ${product.subcategoryName}`}
                        {product.manufacturer && ` · ${product.manufacturer}`}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      {price && <p className="text-sm font-semibold">{price}</p>}
                      <p className="text-xs text-primary font-medium mt-0.5">+ Add</p>
                    </div>
                  </button>
                );
              })}
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
