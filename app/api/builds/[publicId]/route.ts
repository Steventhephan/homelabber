import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import {
  getBuild,
  updateBuild,
  deleteBuild,
  BuildNotFoundError,
  BuildAuthError,
} from "@/lib/services/builds";
import { updateBuildBody } from "@/lib/schemas/builds";

type Params = { params: Promise<{ publicId: string }> };

export async function GET(_req: Request, { params }: Params) {
  const { publicId } = await params;
  const build = await getBuild(publicId);
  if (!build) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(build);
}

export async function PATCH(req: Request, { params }: Params) {
  const [{ publicId }, session] = await Promise.all([params, auth()]);
  const editToken = req.headers.get("x-edit-token");
  const json = await req.json().catch(() => ({}));
  const parsed = updateBuildBody.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  try {
    const build = await updateBuild(publicId, parsed.data, editToken, session?.user?.id);
    return NextResponse.json(build);
  } catch (e) {
    if (e instanceof BuildNotFoundError) return NextResponse.json({ error: "Not found" }, { status: 404 });
    if (e instanceof BuildAuthError) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    throw e;
  }
}

export async function DELETE(req: Request, { params }: Params) {
  const [{ publicId }, session] = await Promise.all([params, auth()]);
  const editToken = req.headers.get("x-edit-token");
  try {
    await deleteBuild(publicId, editToken, session?.user?.id);
    return new NextResponse(null, { status: 204 });
  } catch (e) {
    if (e instanceof BuildNotFoundError) return NextResponse.json({ error: "Not found" }, { status: 404 });
    if (e instanceof BuildAuthError) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    throw e;
  }
}
