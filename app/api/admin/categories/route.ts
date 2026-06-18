import { NextResponse } from "next/server";
import { assertAdmin, adminErrorResponse } from "@/lib/adminGuard";
import { adminCreateCategory } from "@/lib/services/admin";
import { createCategoryBody } from "@/lib/schemas/admin";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    await assertAdmin();
    const body = createCategoryBody.safeParse(await req.json());
    if (!body.success) {
      return NextResponse.json({ error: body.error.flatten() }, { status: 422 });
    }
    const category = await adminCreateCategory(body.data);
    return NextResponse.json(category, { status: 201 });
  } catch (err) {
    return adminErrorResponse(err);
  }
}
