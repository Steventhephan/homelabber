import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

export class AdminAuthError extends Error {
  constructor() {
    super("Forbidden");
    this.name = "AdminAuthError";
  }
}

export async function assertAdmin(): Promise<string> {
  const session = await auth();
  if (!session?.user?.id) throw new AdminAuthError();
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { role: true },
  });
  if (user?.role !== "ADMIN") throw new AdminAuthError();
  return session.user.id;
}

export function adminErrorResponse(err: unknown): NextResponse {
  if (err instanceof AdminAuthError) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  console.error(err);
  return NextResponse.json({ error: "Internal server error" }, { status: 500 });
}
