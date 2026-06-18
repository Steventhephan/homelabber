import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { claimBuild } from "@/lib/services/users";
import { BuildAuthError, BuildNotFoundError } from "@/lib/services/builds";

const claimBody = z.object({
  publicId: z.string().min(1),
  editToken: z.string().min(1),
});

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const json = await req.json().catch(() => ({}));
  const parsed = claimBody.safeParse(json);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  try {
    await claimBuild(parsed.data.publicId, parsed.data.editToken, session.user.id);
    return NextResponse.json({ ok: true });
  } catch (e) {
    if (e instanceof BuildNotFoundError) return NextResponse.json({ error: "Not found" }, { status: 404 });
    if (e instanceof BuildAuthError) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    throw e;
  }
}
