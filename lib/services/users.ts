import { prisma } from "@/lib/db";
import { BuildAuthError, BuildNotFoundError } from "./builds";

export type BuildListItem = {
  id: string;
  publicId: string;
  title: string;
  itemCount: number;
  updatedAt: string;
  forkedFromId: string | null;
};

export async function getUserBuilds(userId: string): Promise<BuildListItem[]> {
  const builds = await prisma.build.findMany({
    where: { ownerId: userId },
    orderBy: { updatedAt: "desc" },
    include: { _count: { select: { items: true } } },
  });
  return builds.map((b) => ({
    id: b.id,
    publicId: b.publicId,
    title: b.title,
    itemCount: b._count.items,
    updatedAt: b.updatedAt.toISOString(),
    forkedFromId: b.forkedFromId ?? null,
  }));
}

export async function claimBuild(
  publicId: string,
  editToken: string,
  userId: string,
): Promise<void> {
  const build = await prisma.build.findUnique({ where: { publicId } });
  if (!build) throw new BuildNotFoundError();
  if (build.editToken !== editToken) throw new BuildAuthError();
  if (build.ownerId === userId) return;
  await prisma.build.update({ where: { publicId }, data: { ownerId: userId } });
}
