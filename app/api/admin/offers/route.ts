import { NextResponse } from "next/server";
import { assertAdmin, adminErrorResponse } from "@/lib/adminGuard";
import { adminCreateOffer } from "@/lib/services/admin";
import { createOfferBody } from "@/lib/schemas/admin";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    await assertAdmin();
    const body = createOfferBody.safeParse(await req.json());
    if (!body.success) {
      return NextResponse.json({ error: body.error.flatten() }, { status: 422 });
    }
    const offer = await adminCreateOffer(body.data);
    return NextResponse.json(offer, { status: 201 });
  } catch (err) {
    return adminErrorResponse(err);
  }
}
