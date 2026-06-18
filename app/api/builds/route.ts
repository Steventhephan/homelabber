import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { createBuild } from "@/lib/services/builds";
import { createBuildBody } from "@/lib/schemas/builds";
import { checkRateLimit, getClientIp, rateLimitResponse } from "@/lib/ratelimit";

export async function POST(req: Request) {
  if (!checkRateLimit(getClientIp(req))) return rateLimitResponse();
  const [json, session] = await Promise.all([req.json().catch(() => ({})), auth()]);
  const parsed = createBuildBody.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const result = await createBuild(parsed.data, session?.user?.id ?? undefined);
  return NextResponse.json(result, { status: 201 });
}
