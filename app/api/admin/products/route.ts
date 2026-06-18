import { NextResponse } from "next/server";
import { assertAdmin, adminErrorResponse } from "@/lib/adminGuard";
import { adminListProducts, adminCreateProduct } from "@/lib/services/admin";
import { createProductBody } from "@/lib/schemas/admin";

export const runtime = "nodejs";

export async function GET() {
  try {
    await assertAdmin();
    const products = await adminListProducts();
    return NextResponse.json({ products });
  } catch (err) {
    return adminErrorResponse(err);
  }
}

export async function POST(req: Request) {
  try {
    await assertAdmin();
    const body = createProductBody.safeParse(await req.json());
    if (!body.success) {
      return NextResponse.json({ error: body.error.flatten() }, { status: 422 });
    }
    const product = await adminCreateProduct(body.data);
    return NextResponse.json(product, { status: 201 });
  } catch (err) {
    return adminErrorResponse(err);
  }
}
