import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { addItem, BuildNotFoundError, BuildAuthError } from "@/lib/services/builds";
import { addItemBody } from "@/lib/schemas/builds";
import { checkRateLimit, getClientIp, rateLimitResponse } from "@/lib/ratelimit";

type Params = { params: Promise<{ publicId: string }> };

export async function POST(req: Request, { params }: Params) {
  if (!checkRateLimit(getClientIp(req))) return rateLimitResponse();
  const [{ publicId }, session] = await Promise.all([params, auth()]);
  const editToken = req.headers.get("x-edit-token");
  const json = await req.json().catch(() => ({}));
  const parsed = addItemBody.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  try {
    const build = await addItem(publicId, parsed.data, editToken, session?.user?.id);
    return NextResponse.json(build);
  } catch (e) {
    if (e instanceof BuildNotFoundError) return NextResponse.json({ error: "Not found" }, { status: 404 });
    if (e instanceof BuildAuthError) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    throw e;
  }
}
