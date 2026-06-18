import { NextResponse } from "next/server";
import { assertAdmin, adminErrorResponse } from "@/lib/adminGuard";
import { adminUpdateProduct, adminDeleteProduct } from "@/lib/services/admin";
import { updateProductBody } from "@/lib/schemas/admin";

export const runtime = "nodejs";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Ctx) {
  try {
    await assertAdmin();
    const { id } = await params;
    const body = updateProductBody.safeParse(await req.json());
    if (!body.success) {
      return NextResponse.json({ error: body.error.flatten() }, { status: 422 });
    }
    const product = await adminUpdateProduct(id, body.data);
    return NextResponse.json(product);
  } catch (err) {
    return adminErrorResponse(err);
  }
}

export async function DELETE(_req: Request, { params }: Ctx) {
  try {
    await assertAdmin();
    const { id } = await params;
    await adminDeleteProduct(id);
    return new NextResponse(null, { status: 204 });
  } catch (err) {
    return adminErrorResponse(err);
  }
}
