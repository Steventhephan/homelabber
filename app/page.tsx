import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-24 text-center">
      <h1 className="text-4xl font-bold tracking-tight mb-4">Plan your perfect homelab</h1>
      <p className="text-lg text-muted-foreground mb-8 max-w-xl mx-auto">
        Browse a curated catalog of servers, storage, networking gear, and more. Build your
        shopping list, see the total cost, and jump straight to the retailer.
      </p>
      <div className="flex gap-3 justify-center">
        <Link href="/catalog" className={buttonVariants({ size: "lg" })}>
          Browse parts
        </Link>
        <Link href="/builds/new" className={buttonVariants({ variant: "outline", size: "lg" })}>
          Start a build
        </Link>
      </div>
    </div>
  );
}
