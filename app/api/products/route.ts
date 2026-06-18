import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { productListParamsSchema } from "@/lib/schemas/catalog";
import { listProducts } from "@/lib/services/catalog";

export async function GET(req: NextRequest) {
  const raw = Object.fromEntries(req.nextUrl.searchParams.entries());

  const parsed = productListParamsSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const result = await listProducts(parsed.data);
  return NextResponse.json(result);
}
