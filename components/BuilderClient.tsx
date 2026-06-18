"use client";

import { useCallback, useState } from "react";
import { buttonVariants } from "@/components/ui/button";
import { BuildItemRow } from "@/components/BuildItemRow";
import { PartPickerModal } from "@/components/PartPickerModal";
import { ResourcePanel } from "@/components/ResourcePanel";
import { useBuildToken } from "@/hooks/useBuildToken";
import type { BuildDetailDTO } from "@/lib/schemas/builds";

type Props = {
  initialBuild: BuildDetailDTO;
  publicId: string;
  userId: string | null;
};

export function BuilderClient({ initialBuild, publicId, userId }: Props) {
  const [build, setBuild] = useState<BuildDetailDTO>(initialBuild);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [isMutating, setIsMutating] = useState(false);
  const [titleEditing, setTitleEditing] = useState(false);
  const [titleDraft, setTitleDraft] = useState(build.title);
  const [copied, setCopied] = useState(false);
  const [claimed, setClaimed] = useState(false);
  const editToken = useBuildToken(publicId);
  const isOwner = editToken !== null || (userId !== null && build.ownerId === userId);
  // Can claim if: signed in, holding editToken, build not yet claimed by any user
  const canClaim = userId !== null && editToken !== null && build.ownerId === null && !claimed;

  const apiFetch = useCallback(
    async (path: string, method: string, body?: unknown) => {
      setIsMutating(true);
      try {
        const res = await fetch(path, {
          method,
          headers: {
            "Content-Type": "application/json",
            ...(editToken ? { "x-edit-token": editToken } : {}),
          },
          ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
        });
        if (!res.ok) throw new Error(`${method} ${path} → ${res.status}`);
        if (res.status !== 204) {
          const data = await res.json();
          setBuild(data);
        }
      } finally {
        setIsMutating(false);
      }
    },
    [editToken],
  );

  function handleAddItem(productId: string) {
    setPickerOpen(false);
    apiFetch(`/api/builds/${publicId}/items`, "POST", { productId });
  }

  function handleQuantityChange(itemId: string, quantity: number) {
    if (quantity < 1) {
      apiFetch(`/api/builds/${publicId}/items/${itemId}`, "DELETE");
    } else {
      apiFetch(`/api/builds/${publicId}/items/${itemId}`, "PATCH", { quantity });
    }
  }

  function handleRemoveItem(itemId: string) {
    apiFetch(`/api/builds/${publicId}/items/${itemId}`, "DELETE");
  }

  async function handleTitleBlur() {
    setTitleEditing(false);
    const trimmed = titleDraft.trim() || "Untitled build";
    setTitleDraft(trimmed);
    if (trimmed !== build.title) {
      await apiFetch(`/api/builds/${publicId}`, "PATCH", { title: trimmed });
    }
  }

  function handleShare() {
    navigator.clipboard.writeText(window.location.href).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  async function handleCopy() {
    const res = await fetch(`/api/builds/${publicId}/copy`, { method: "POST" });
    if (!res.ok) return;
    const data = await res.json();
    const { saveBuildToken } = await import("@/hooks/useBuildToken");
    saveBuildToken(data.publicId, data.editToken);
    window.location.href = `/builds/${data.publicId}`;
  }

  async function handleClaim() {
    if (!editToken) return;
    const res = await fetch("/api/me/builds/claim", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ publicId, editToken }),
    });
    if (res.ok) setClaimed(true);
  }

  // Group items by category
  const grouped = build.items.reduce<Record<string, typeof build.items>>((acc, item) => {
    const key = item.categoryName;
    if (!acc[key]) acc[key] = [];
    acc[key].push(item);
    return acc;
  }, {});

  const totalCostFmt =
    build.summary.totalCost != null
      ? new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
          build.summary.totalCost,
        )
      : null;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 mb-8">
        <div className="flex-1 min-w-0">
          {isOwner && titleEditing ? (
            <input
              autoFocus
              value={titleDraft}
              onChange={(e) => setTitleDraft(e.target.value)}
              onBlur={handleTitleBlur}
              onKeyDown={(e) => {
                if (e.key === "Enter") e.currentTarget.blur();
                if (e.key === "Escape") {
                  setTitleDraft(build.title);
                  setTitleEditing(false);
                }
              }}
              className="w-full text-2xl font-bold tracking-tight bg-transparent border-b-2 border-primary outline-none"
            />
          ) : (
            <h1
              className={`text-2xl font-bold tracking-tight ${isOwner ? "cursor-pointer hover:text-muted-foreground transition-colors" : ""}`}
              onClick={() => isOwner && setTitleEditing(true)}
              title={isOwner ? "Click to edit title" : undefined}
            >
              {build.title}
            </h1>
          )}
          {!isOwner && (
            <p className="text-xs text-muted-foreground mt-1">
              View-only ·{" "}
              {userId ? (
                <span>copy to edit</span>
              ) : (
                <>
                  <a href="/sign-in" className="underline hover:text-foreground">sign in</a> or copy to edit
                </>
              )}
            </p>
          )}
        </div>
        <div className="flex gap-2 shrink-0">
          <button
            onClick={handleShare}
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            {copied ? "Copied!" : "Share link"}
          </button>
          <button
            onClick={handleCopy}
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            Copy build
          </button>
        </div>
      </div>

      {/* Claim banner */}
      {canClaim && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 px-4 py-3 mb-6 flex items-center justify-between gap-4">
          <p className="text-sm">Save this build to your account to access it from anywhere.</p>
          <button
            onClick={handleClaim}
            className="shrink-0 text-sm font-medium text-amber-600 hover:text-amber-500 transition-colors"
          >
            Save to my account →
          </button>
        </div>
      )}
      {claimed && (
        <div className="rounded-xl border border-green-500/30 bg-green-500/5 px-4 py-3 mb-6">
          <p className="text-sm text-green-700 dark:text-green-400">
            Build saved to your account. View it in your{" "}
            <a href="/dashboard" className="underline">dashboard</a>.
          </p>
        </div>
      )}

      {/* Items */}
      {build.items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border py-16 text-center text-muted-foreground mb-6">
          {isOwner ? (
            <>
              <p className="mb-3">No parts yet.</p>
              <button
                onClick={() => setPickerOpen(true)}
                className={buttonVariants({ size: "sm" })}
              >
                + Add your first part
              </button>
            </>
          ) : (
            <p>This build has no parts.</p>
          )}
        </div>
      ) : (
        <div className="space-y-6 mb-6">
          {Object.entries(grouped).map(([categoryName, items]) => (
            <section key={categoryName}>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                {categoryName}
              </h2>
              <div className="rounded-xl border border-border px-4">
                {items.map((item) => (
                  <BuildItemRow
                    key={item.id}
                    item={item}
                    isOwner={isOwner}
                    onQuantityChange={(q) => handleQuantityChange(item.id, q)}
                    onRemove={() => handleRemoveItem(item.id)}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* Add part button (only when items exist) */}
      {isOwner && build.items.length > 0 && (
        <button
          onClick={() => setPickerOpen(true)}
          disabled={isMutating}
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          + Add part
        </button>
      )}

      {/* Resource panel */}
      {build.items.length > 0 && (
        <div className="mt-6">
          <ResourcePanel summary={build.summary} />
        </div>
      )}

      {/* Summary footer */}
      {build.items.length > 0 && (
        <div className="mt-8 pt-6 border-t border-border flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            {build.summary.totalQuantity}{" "}
            {build.summary.totalQuantity === 1 ? "item" : "items"} ·{" "}
            {build.summary.itemCount}{" "}
            {build.summary.itemCount === 1 ? "product" : "products"}
          </p>
          <p className="text-lg font-bold">
            {totalCostFmt ?? <span className="text-muted-foreground text-base">Price varies</span>}
          </p>
        </div>
      )}

      <PartPickerModal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onAdd={handleAddItem}
      />
    </div>
  );
}
