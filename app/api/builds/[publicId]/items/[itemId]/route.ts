import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { updateItem, deleteItem, BuildNotFoundError, BuildAuthError } from "@/lib/services/builds";
import { updateItemBody } from "@/lib/schemas/builds";

type Params = { params: Promise<{ publicId: string; itemId: string }> };

export async function PATCH(req: Request, { params }: Params) {
  const [{ publicId, itemId }, session] = await Promise.all([params, auth()]);
  const editToken = req.headers.get("x-edit-token");
  const json = await req.json().catch(() => ({}));
  const parsed = updateItemBody.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  try {
    const build = await updateItem(publicId, itemId, parsed.data, editToken, session?.user?.id);
    return NextResponse.json(build);
  } catch (e) {
    if (e instanceof BuildNotFoundError) return NextResponse.json({ error: "Not found" }, { status: 404 });
    if (e instanceof BuildAuthError) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    throw e;
  }
}

export async function DELETE(req: Request, { params }: Params) {
  const [{ publicId, itemId }, session] = await Promise.all([params, auth()]);
  const editToken = req.headers.get("x-edit-token");
  try {
    const build = await deleteItem(publicId, itemId, editToken, session?.user?.id);
    return NextResponse.json(build);
  } catch (e) {
    if (e instanceof BuildNotFoundError) return NextResponse.json({ error: "Not found" }, { status: 404 });
    if (e instanceof BuildAuthError) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    throw e;
  }
}
