"use client";

import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function BuildError({ reset }: { reset: () => void }) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 text-center">
      <h1 className="text-xl font-bold mb-2">Something went wrong</h1>
      <p className="text-sm text-muted-foreground mb-6">
        This build failed to load. Try refreshing or go back to the catalog.
      </p>
      <div className="flex gap-3 justify-center">
        <button onClick={reset} className={buttonVariants({ variant: "outline", size: "sm" })}>
          Try again
        </button>
        <Link href="/catalog" className={buttonVariants({ size: "sm" })}>
          Browse parts
        </Link>
      </div>
    </div>
  );
}
