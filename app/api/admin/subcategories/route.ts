import { NextResponse } from "next/server";
import { assertAdmin, adminErrorResponse } from "@/lib/adminGuard";
import { adminCreateSubcategory } from "@/lib/services/admin";
import { createSubcategoryBody } from "@/lib/schemas/admin";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    await assertAdmin();
    const body = createSubcategoryBody.safeParse(await req.json());
    if (!body.success) {
      return NextResponse.json({ error: body.error.flatten() }, { status: 422 });
    }
    const subcategory = await adminCreateSubcategory(body.data);
    return NextResponse.json(subcategory, { status: 201 });
  } catch (err) {
    return adminErrorResponse(err);
  }
}
