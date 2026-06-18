import { NextResponse } from "next/server";
import { copyBuild, BuildNotFoundError } from "@/lib/services/builds";

type Params = { params: Promise<{ publicId: string }> };

export async function POST(_req: Request, { params }: Params) {
  const { publicId } = await params;
  try {
    const result = await copyBuild(publicId);
    return NextResponse.json(result, { status: 201 });
  } catch (e) {
    if (e instanceof BuildNotFoundError) return NextResponse.json({ error: "Not found" }, { status: 404 });
    throw e;
  }
}
