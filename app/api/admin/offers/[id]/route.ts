import { NextResponse } from "next/server";
import { assertAdmin, adminErrorResponse } from "@/lib/adminGuard";
import { adminUpdateOffer, adminDeleteOffer } from "@/lib/services/admin";
import { updateOfferBody } from "@/lib/schemas/admin";

export const runtime = "nodejs";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Ctx) {
  try {
    await assertAdmin();
    const { id } = await params;
    const body = updateOfferBody.safeParse(await req.json());
    if (!body.success) {
      return NextResponse.json({ error: body.error.flatten() }, { status: 422 });
    }
    const offer = await adminUpdateOffer(id, body.data);
    return NextResponse.json(offer);
  } catch (err) {
    return adminErrorResponse(err);
  }
}

export async function DELETE(_req: Request, { params }: Ctx) {
  try {
    await assertAdmin();
    const { id } = await params;
    await adminDeleteOffer(id);
    return new NextResponse(null, { status: 204 });
  } catch (err) {
    return adminErrorResponse(err);
  }
}
