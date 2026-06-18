import type { Retailer } from "@prisma/client";

// Phase 5: inject per-retailer affiliate tags from env when present.
// For now, return the URL unchanged. Env vars are defined in .env.example.
export function buildBuyUrl(url: string, retailer: Retailer): string {
  switch (retailer) {
    case "AMAZON": {
      const tag = process.env.AFFILIATE_AMAZON_TAG;
      if (!tag) return url;
      try {
        const u = new URL(url);
        u.searchParams.set("tag", tag);
        return u.toString();
      } catch {
        return url;
      }
    }
    case "EBAY": {
      const campid = process.env.AFFILIATE_EBAY_CAMPID;
      if (!campid) return url;
      try {
        const u = new URL(url);
        u.searchParams.set("campid", campid);
        return u.toString();
      } catch {
        return url;
      }
    }
    default:
      return url;
  }
}

export const RETAILER_LABELS: Record<Retailer, string> = {
  AMAZON: "Amazon",
  NEWEGG: "Newegg",
  BESTBUY: "Best Buy",
  EBAY: "eBay",
  MICROCENTER: "Micro Center",
  OTHER: "Buy",
};
